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
    assert.match(name, /^assets\/illustrations\.pdf\?v=\d+$/);
    return { ok: true, arrayBuffer: async () => toBuffer(data(name.split('?')[0])) };
  }
});
const toBuffer = vm.runInContext('bytes => Uint8Array.from(bytes).buffer', sandbox);
for (const file of ['assets/catalogue.js', 'assets/vendor/pdf-lib.min.js', 'collections.js', 'impression.js']) {
  vm.runInContext(script(file), sandbox, { filename: file });
}
const lib = sandbox.PDFLib;
const book = vm.runInContext('book', sandbox);
const makePDF = sandbox.makePlanPDF;

test('Les 12 panoramas couvrent 108 illustrations, 36 bandes et 4 thèmes', () => {
  assert.equal(book.albums.length, 12);
  assert.equal(book.images.length, 108);
  assert.equal(new Set(book.images).size, book.images.length);
  assert.equal(book.widths.length, book.images.length);
  assert.equal(book.png.length, book.albums.length*3);
  assert.equal(book.palettes.length, book.png.length);
  assert.equal(book.groups.length, book.labels.length);
  assert.equal(book.groups[0].length, 9);
  for (const id of book.groups.flat()) assert.ok(book.images[id]);
  for (const file of book.png) assert.equal(data(file).readUInt16BE(), 0xffd8);
  for (const row of book.palettes) for (const ink of row) assert.match(ink,/^[0-9A-F]{6}$/i);
  assert.deepEqual([...book.albums.slice(0,6)], ['Les Alpes','Grand Nord','Côte boréale','Ville en fête','Le réveillon','Les animaux']);
  for (const [theme, n] of [['Hiver',54],['Twin Peaks',18],['Cinéma',27],['Kikalmo',9]]) {
    const ids=book.groups[book.labels.indexOf(theme)];
    assert.equal(ids.length,n);
    assert.ok(ids.every(s=>book.themes[Math.floor(s/9)]===theme));
  }
});

test('Le tirage respecte le thème, les pattes, les résultats uniques et les épingles',()=>{
  const {chooseScene,assignRows,assignPanorama}=sandbox;
  const pool=vm.runInContext('scenePool',sandbox);
  for(const name of ['','Hiver','Twin Peaks','Cinéma','Kikalmo']){
    const ids=pool(name),counts=book.images.map(()=>0);
    for(let i=0;i<ids.length;i++){
      const n=chooseScene(ids,counts,false,-1,null,false);
      assert.ok(ids.includes(n));assert.equal(counts[n],1);
    }
    for(const n of ids){
      const other=chooseScene(ids,counts,true,n,null,true);
      assert.ok(ids.includes(other)&&other!==n);
      if(['','Hiver','Kikalmo'].includes(name))assert.ok(book.groups[0].includes(other));
    }
    const cards=Array.from({length:9},(_,i)=>({scene:0,pin:i===4}));
    assignRows(cards,name,true,()=>false);
    assert.ok(cards.every((t,i)=>i===4?t.pin&&t.scene===0:ids.includes(t.scene)&&t.scene%9===i));
    assignPanorama(cards,11,false);
    assert.ok(cards.every((t,i)=>t.scene===99+i&&!t.pin));
    assert.equal(chooseScene([99],counts,true,99,null,true),99);
    assert.equal(chooseScene([],counts,true,99,null,true),99);
  }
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

test('Le PDF de la collection fait douze pages A4 paysage, à taille réelle', async () => {
  const bytes = await makePDF(book.images.map((_,scene) => ({scene, name: 'Émilie'})), 'Joyeux Noël', false);
  const pdf = await lib.PDFDocument.load(bytes);
  assert.equal(pdf.getPageCount(), book.albums.length);
  for (const page of pdf.getPages()) {
    assert.ok(Math.abs(page.getWidth()*25.4/72-297) < .001);
    assert.ok(Math.abs(page.getHeight()*25.4/72-210) < .001);
  }
  const prefs = pdf.catalog.getOrCreateViewerPreferences();
  assert.equal(prefs.getPrintScaling(), lib.PrintScaling.None);
  assert.equal(prefs.getDuplex(), lib.Duplex.Simplex);
});

test('Un tirage non contigu avec pointillés et sans formule occupe les seules pages utiles', async () => {
  const cards = Array.from({length: 10}, (_,i) => ({ name: 'Zoé', scene: 107-i*11 }));
  const pdf = await lib.PDFDocument.load(await makePDF(cards, '', true));
  assert.equal(pdf.getPageCount(), 2);
});

const scope = 'https://egalland.github.io/etiquette/';
function worker() {
  const listeners = {};
  const sw = vm.createContext({
    URL, Request,
    self: { registration: { scope }, addEventListener(k,f) { listeners[k]=f; }, skipWaiting() {}, clients: { claim() {} } },
    caches: {
      match: async (url, opts) => ({ url, release: opts.cacheName }),
      open: async () => ({ addAll: async items => { sw.precached = items.map(r=>r.url); } }),
    }
  });
  vm.runInContext(script('sw.js'), sw);
  return { listeners, sw, ...vm.runInContext('({urls, revision, release, entry})', sw) };
}

test('Les scripts, les styles et le PDF changent d’adresse ensemble à chaque édition', async () => {
  const {urls, revision, listeners, sw} = worker();
  let installation;
  listeners.install({ waitUntil(task) { installation = task; } });
  await installation;
  assert.deepEqual([...sw.precached], [...urls]);
  for (const url of urls) {
    assert.ok(url.startsWith(scope));
    assert.ok(data(url.slice(scope.length).split('?')[0]).length > 0);
  }
  const paths = [...script('index.html').matchAll(/(?:src|href)="([^":#]+)"/g)].map(m=>m[1]);
  const pdf = script('impression.js').match(/fetch\('([^']+)'\)/)[1];
  for (const file of [...book.png, ...paths, pdf]) assert.ok(urls.includes(scope + file), file);
  for (const file of ['atelier.js','atelier.css','collections.js','impression.js','assets/catalogue.js','assets/illustrations.pdf']) {
    assert.ok([...paths,pdf].includes(file+'?v='+revision), file);
    assert.ok(!urls.includes(scope+file), 'L’ancienne adresse ne doit pas intercepter '+file);
  }
});

test('Les liens de thème s’ouvrent hors ligne sans intercepter les autres pages', async () => {
  const {listeners, release, entry} = worker();
  const cached = async (url, mode='navigate') => {
    let result;
    listeners.fetch({
      request: { url, mode, method:'GET', headers:new Headers() },
      respondWith(task) { result=task; }
    });
    return result;
  };
  for (const end of ['', '#twin-peaks','?source=test#cinema','index.html#kikalmo']) {
    assert.deepEqual(await cached(scope+end), {url:entry, release});
  }
  assert.equal(await cached(scope+'atelier.js','no-cors'), undefined);
  assert.equal(await cached(scope+'autre.html'), undefined);
  assert.equal(await cached('https://egalland.github.io/'), undefined);
  assert.equal(await cached('https://example.org/etiquette/'), undefined);
});
