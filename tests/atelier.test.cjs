// Exécuter avec node --test depuis la racine du dépôt. Aucune requête réseau.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '../docs');
const data = file => fs.readFileSync(path.join(root, file));
const script = file => data(file).toString('utf8');
const sandbox = vm.createContext({
  setTimeout, clearTimeout,
  document: { createElement: () => ({ getContext: () => ({}) }) },
  fetch: async name => {
    assert.equal(name, 'assets/illustrations.pdf');
    return { ok: true, arrayBuffer: async () => toBuffer(data(name)) };
  }
});
const toBuffer = vm.runInContext('bytes => Uint8Array.from(bytes).buffer', sandbox);
for (const file of ['assets/catalogue.js', 'assets/vendor/pdf-lib.min.js', 'impression.js']) {
  vm.runInContext(script(file), sandbox, { filename: file });
}
const lib = sandbox.PDFLib;
const book = vm.runInContext('book', sandbox);
const makePDF = sandbox.makePlanPDF;

test('Les six panoramas couvrent les 54 illustrations et les 18 bandes', () => {
  assert.equal(book.albums.length, 6);
  assert.equal(book.images.length, 54);
  assert.equal(new Set(book.images).size, 54);
  assert.equal(book.widths.length, 54);
  assert.equal(book.png.length, 18);
  assert.equal(book.groups[0].length, 6);
  for (const id of book.groups.flat()) assert.ok(book.images[id]);
  for (const file of book.png) assert.equal(data(file).readUInt16BE(), 0xffd8);
});

test('Les prénoms accentués et composés tiennent dans les zones de texte', () => {
  for (let i=0; i<book.images.length; i++) {
    for (const name of ['Camille', 'Inès', 'Zoé', 'Anne-Charlotte', 'François-Xavier', 'Émilie', 'Maël']) {
      const layout = sandbox.labelLayout(i, name, 'Joyeux Noël');
      const lines = layout.lines.filter(line => line.face === 'F');
      assert.ok(lines.length === 1 || lines.length === 2);
      assert.equal(lines.map(line => line.s).join(''), name);
      assert.ok(lines.every(line => line.width <= book.widths[i]));
      assert.ok(layout.lines.every(line => line.vector));
    }
  }
});

test('Le PDF de la collection fait six pages A4 paysage, à taille réelle', async () => {
  const bytes = await makePDF(book.images.map((_,scene) => ({scene, name: 'Émilie'})), 'Joyeux Noël', false);
  const pdf = await lib.PDFDocument.load(bytes);
  assert.equal(pdf.getPageCount(), 6);
  for (const page of pdf.getPages()) {
    assert.ok(Math.abs(page.getWidth()*25.4/72-297) < .001);
    assert.ok(Math.abs(page.getHeight()*25.4/72-210) < .001);
  }
  const prefs = pdf.catalog.getOrCreateViewerPreferences();
  assert.equal(prefs.getPrintScaling(), lib.PrintScaling.None);
  assert.equal(prefs.getDuplex(), lib.Duplex.Simplex);
});

test('Un tirage non contigu avec pointillés et sans formule occupe les seules pages utiles', async () => {
  const cards = Array.from({length: 10}, (_,i) => ({ name: 'Zoé', scene: 53-i*5 }));
  const pdf = await lib.PDFDocument.load(await makePDF(cards, '', true));
  assert.equal(pdf.getPageCount(), 2);
});

test('Le mode hors ligne reste limité aux fichiers de l’atelier', () => {
  const scope = 'https://egalland.github.io/etiquette/';
  const sw = vm.createContext({ URL, self: { registration: { scope }, addEventListener() {} } });
  vm.runInContext(script('sw.js'), sw);
  const urls = vm.runInContext('urls', sw);
  for (const url of urls) {
    assert.ok(url.startsWith(scope));
    assert.ok(data(url.slice(scope.length)).length > 0);
  }
  const paths = [...script('index.html').matchAll(/(?:src|href)="((?:assets\/|atelier\.|impression\.)[^"]+)"/g)];
  for (const file of [...book.png, ...paths.map(match => match[1])]) {
    assert.ok(urls.includes(scope + file), file);
  }
});
