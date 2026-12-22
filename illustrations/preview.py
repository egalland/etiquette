"""Vignette du dépôt et des liens partagés, dessinée à partir des mêmes scènes."""
import subprocess
from tempfile import TemporaryDirectory
from generate import ROWS, widths
from engine import *
from traversee import SNOW, GOLD, RED, INK

PAPER = 'F7F2E6'
W, H = 3200, 1680


def example(g, x, y, angle, idx, name):
    light = idx % 9 in (3, 4, 5)
    ink = INK if light else SNOW
    with g.tr(x, y, 1, angle), g.tr(-450, -300):
        for j in range(32):
            t = (j+1)/32
            r = (1-t)*35
            g.box(10-r, 19-r, 900+2*r, 600+2*r, mix(PAPER, '302513', .17*t*t), r=r)
        g.box(2, 5, 900, 600, 'BAAF96')
        g.box(1, 3, 900, 600, 'FFFDF8')
        with g.rectclip(0, 0, 900, 600):
            with g.tr(-900*(idx % 3), 0):
                ROWS[idx//3](g)
            g.texture(0, 0, 900, 600, opacity=.208)
            g.aster(75, 73, 18, RED if light else GOLD, 8, 5.3, 1)
            g.text(108, 83, 'JOYEUX NOËL', 'O', 30, ink, 6.35)
            g.text(54, 187, name, 'F', 111 if len(name)>4 else 120, ink, -2.6,
                   mw=widths[idx//9][idx % 9])


def preview():
    with TemporaryDirectory() as tmp:
        f = Path(tmp) / 'apercu.pdf'
        g = Press(f, (W,H), title='La Grande Traversée')
        g.start()
        g.box(0, 0, W, H, PAPER)
        g.aster(W/2, 165, 67, RED, 8, 24, 1)
        g.text(W/2, 543, 'La Grande Traversée', 'F', 267, INK, -10, al='c', mw=2700)
        g.text(W/2, 704, 'ÉTIQUETTES DE NOËL   ·   54 ILLUSTRATIONS', 'O', 58, INK, 10, al='c')
        example(g, 594, 1186, -4, 9, 'Camille')
        example(g, 1600, 1184, 2, 40, 'Zoé')
        example(g, 2606, 1175, -2, 8, 'Pixel')
        g.end()
        g.close()
        subprocess.run(['pdftoppm', '-singlefile', '-scale-to-x', '1200', '-scale-to-y', '630',
                        '-jpeg', '-jpegopt', 'quality=95,optimize=y', str(f), str(ASSETS/'apercu')],
                       capture_output=True, check=True)


if __name__ == '__main__':
    preview()
