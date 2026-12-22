"""Redessine les 18 bandes, les caractères du PDF et les aperçus du site."""
from engine import *
import traversee as sky, nord, cote, fete, reveillon, foret
from concurrent.futures import ThreadPoolExecutor
import json
import subprocess

DIR = ASSETS
DIR.mkdir(exist_ok=True,parents=True)
ROWS=[sky.peaks,sky.village,sky.lake]
for a in [nord,cote,fete,reveillon,foret]:ROWS.extend([a.sky,a.day,a.night])
album=['Les Alpes','Grand Nord','Côte boréale','Ville en fête','Le réveillon','Les animaux']
images=[
  ['Biplan','Observatoire','Télécabine','Skieur','Village enneigé','Train à vapeur','Chat et pelote','Voiture de Noël','Chat dans un cadeau'],
  ['Montgolfière','Traîneau du Père Noël','Dirigeable','Bonhomme de neige','Igloo','Luge et cadeaux','Renard','Ours polaires','Lièvre et étoile'],
  ['Phare','Voilier','Port de pêche','Baleine','Remorqueur','Macareux','Manchots','Narval','Phoque'],
  ['Grande roue','Carrousel','Chalet aux bretzels','Boîte aux lettres','Vélo du livreur','Tramway','Sapin illuminé','Saint-Bernard','Hibou au réverbère'],
  ['Chalet dans la neige','Boule à neige','Chat à la fenêtre','Maison en pain d’épices','Chocolat chaud','Bûche de Noël','Casse-noisette','Cheval à bascule','Ours en peluche'],
  ['Rouge-gorge','Renne','Écureuil','Chat roux endormi','Chat blanc et guirlande','Chatons dans un panier','Hérisson','Panda roux','Loup et pleine lune']
]
groups=[
  [6,8,38,48,49,50],
  [6,8,15,16,17,21,23,24,25,26,34,35,38,45,46,47,48,49,50,51,52,53],
  [0,2,3,5,7,9,10,11,14,19,22,31,32],
  [1,4,13,18,20,27,28,29,30,35,36,37],
  [10,12,14,29,33,37,39,40,41,42,43,44]
]
# Lettering width at 90 x 60 mm, accounting for long and descending glyphs.
widths=[
[386,395,380,224,397,399,283,416,271],
[396,375,385,400,371,384,338,425,406],
[394,397,372,395,406,341,345,430,292],
[380,385,348,374,408,357,390,360,337],
[359,358,358,367,332,391,345,396,300],
[352,391,364,366,339,319,317,367,280]]

def dump(obj):return json.dumps(obj,ensure_ascii=False,separators=(',',':'))
def saveart():
    g=Press(DIR/'illustrations.pdf',(2970,2100),title='La Grande Traversée | Matrices')
    g.start()
    trim(g)
    specs={}
    for font in ['F','O']:
        ft=pm.getFont(font)
        table={}
        for code in sorted(ft.face.charToGlyph):
            if code<32 or code>65535:continue
            ch=chr(code)
            subset,bb=ft.splitString(ch,g.c._doc)[0]
            key=ft.getSubsetInternalName(subset,g.c._doc)[1:]
            table[ch]=[key,bb.hex(),round(width(ch,font,1),6)]
        specs[font]=table
    g.end()
    for i,func in enumerate(ROWS):
        g.start((2700,600))
        with g.rectclip(0,0,2700,600):
            func(g)
            with g.tr(0,-(i%3)*600):
                g.texture(0,0,2700,1800,opacity=.208,band=i%3)
        g.end()
    g.close()
    return specs
def thumb(i):
    path=DIR/f'row{i:02d}'
    args=['pdftoppm','-singlefile','-scale-to-x','2160','-scale-to-y','480','-f',str(i+2),'-l',str(i+2),'-jpeg','-jpegopt','quality=91,optimize=y',str(DIR/'illustrations.pdf'),str(path)]
    r=subprocess.run(args,capture_output=True,check=True)
    err=[x for x in r.stderr.splitlines() if not b'No display font' in x]
    if err:print(err[:4])
def thumbs():
    with ThreadPoolExecutor(max_workers=3) as pool:list(pool.map(thumb,range(18)))
    print('JPEG',sum(f.stat().st_size for f in DIR.glob('row*.jpg')),flush=True)


def build():
    assert len(ROWS) == 18
    assert len(album) == len(images) == len(widths) == 6
    assert all(len(row) == 9 for row in images + widths)
    fonts = saveart()
    thumbs()
    book = dict(fonts=fonts, albums=album, images=sum(images,[]), groups=groups,
                widths=sum(widths,[]), png=[f'assets/row{i:02d}.jpg' for i in range(len(ROWS))])
    data = '// Fichier produit par illustrations/generate.py\nconst book = '+dump(book)+';\n'
    (DIR/'catalogue.js').write_text(data,encoding='utf-8',newline='\n')


if __name__ == '__main__':
    build()
