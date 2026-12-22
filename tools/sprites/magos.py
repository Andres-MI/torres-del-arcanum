"""Genera 2 sprites originales de magos 32x32 (pixel art) y una vista previa ampliada."""
from PIL import Image
import os, sys

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
C = 16  # columna central (las mitades van de C-w a C+w-1)

def hx(h):
    h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4)) + (255,)

OUTLINE = hx('1b1424')

class Canvas:
    def __init__(s): s.px = {}
    def put(s, x, y, col):
        if 0 <= x < 32 and 0 <= y < 32: s.px[(x, y)] = col
    def span(s, y, w, pal, off=0):
        """Fila simétrica de semiancho w con luz a la izquierda y sombra a la derecha."""
        hi, mid, sh = pal
        for x in range(C - w + off, C + w + off):
            rel = x - (C - w + off)
            col = hi if rel < 2 else sh if rel >= 2 * w - 2 else mid
            s.put(x, y, col)
    def rect(s, x0, y0, x1, y1, col):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): s.put(x, y, col)
    def image(s):
        im = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
        for (x, y), c in s.px.items(): im.putpixel((x, y), c)
        # contorno automático de 1 px
        out = im.copy()
        for y in range(32):
            for x in range(32):
                if im.getpixel((x, y))[3] == 0:
                    for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
                        nx, ny = x+dx, y+dy
                        if 0 <= nx < 32 and 0 <= ny < 32 and im.getpixel((nx, ny))[3] and im.getpixel((nx, ny)) != OUTLINE:
                            out.putpixel((x, y), OUTLINE); break
        return out

SKIN = (hx('f0c39c'), hx('e0a882'), hx('b9805d'))

def face(cv, y0, rows=5, w=4, beard=False):
    for i in range(rows): cv.span(y0 + i, w, SKIN)
    cv.put(C - 2, y0 + 2, OUTLINE); cv.put(C + 1, y0 + 2, OUTLINE)       # ojos
    cv.put(C - 3, y0 + 1, SKIN[2]); cv.put(C + 2, y0 + 1, SKIN[2])       # cejas suaves
    if not beard: cv.put(C - 1, y0 + 4, SKIN[2]); cv.put(C, y0 + 4, SKIN[2])  # boca

# ---------- 1. Archimago: túnica azul noche, sombrero, barba blanca, báculo con orbe ----------
def archimago():
    cv = Canvas()
    ROBE = (hx('4f63c9'), hx('2f3f99'), hx('1d2766'))
    GOLD = hx('e2b443'); GOLD2 = hx('a9791f')
    BEARD = (hx('ffffff'), hx('e6e1d8'), hx('b0aaa0'))
    # sombrero puntiagudo (punta ligeramente inclinada)
    tip = [(1,1,1),(2,1,1),(3,2,1),(4,2,0),(5,3,0),(6,3,0),(7,4,0),(8,5,0),(9,5,0)]
    for y, w, off in tip: cv.span(y, w, ROBE, off)
    cv.put(C, 6, GOLD); cv.put(C-1, 7, GOLD2)                              # estrella
    cv.rect(C-6, 10, C+5, 10, GOLD2)                                       # cinta
    cv.span(11, 8, ROBE)                                                   # ala
    face(cv, 12, beard=True)
    # túnica con mangas anchas
    for i, y in enumerate(range(17, 30)): cv.span(y, min(6 + i // 3, 9), ROBE)
    for y in range(18, 24): cv.rect(C-9, y, C-7, y, ROBE[0]); cv.rect(C+6, y, C+8, y, ROBE[2])
    cv.rect(C-9, 24, C-8, 24, SKIN[1]); cv.rect(C+7, 24, C+8, 24, SKIN[1])  # manos
    cv.rect(C-1, 23, C, 29, GOLD); cv.rect(C-9, 29, C+8, 29, GOLD2)         # banda y bajo
    # barba
    for y, w in zip(range(15, 23), (4,5,5,4,4,3,2,1)): cv.span(y, w, BEARD)
    cv.put(C-1, 15, SKIN[2]); cv.put(C, 15, SKIN[2])                        # bigote/boca
    cv.rect(C-5, 30, C-2, 30, hx('3a2a2a')); cv.rect(C+1, 30, C+4, 30, hx('3a2a2a'))  # pies
    # báculo y orbe
    WOOD, WOOD2 = hx('8a5a2e'), hx('5a3618')
    for y in range(7, 31): cv.put(C+10, y, WOOD if y % 4 else WOOD2)
    for (dx, dy) in ((0,-1),(-1,0),(0,0),(1,0),(0,1),(-1,-1),(1,-1),(-1,1),(1,1)):
        cv.put(C+10+dx, 4+dy, hx('2fa8d0'))
    cv.put(C+10, 4, hx('bff4ff')); cv.put(C+9, 3, hx('ffffff'))
    cv.rect(C+9, 24, C+10, 24, SKIN[1])
    return cv.image()

# ---------- 2. Mago joven: túnica verde con capucha, sostiene un grimorio abierto ----------
def mago():
    cv = Canvas()
    ROBE = (hx('5fa86a'), hx('3c7a4a'), hx('24502f'))
    TRIM = hx('c9b37a')
    # capucha
    for y, w in zip(range(6, 12), (3, 5, 6, 6, 7, 7)): cv.span(y, w, ROBE)
    for y in range(12, 18): cv.span(y, 7, ROBE)
    # cara dentro de la capucha + flequillo
    face(cv, 11, rows=5, w=4)
    cv.rect(C-4, 10, C+3, 10, hx('5a3a22')); cv.put(C-4, 11, hx('5a3a22')); cv.put(C+3, 11, hx('5a3a22'))
    # túnica
    for i, y in enumerate(range(17, 30)): cv.span(y, min(6 + i // 3, 9), ROBE)
    cv.rect(C-9, 29, C+8, 29, TRIM)
    cv.rect(C-1, 17, C, 19, TRIM)                                           # broche
    # mangas y manos sujetando el libro
    for y in range(19, 23): cv.rect(C-8, y, C-6, y, ROBE[0]); cv.rect(C+5, y, C+7, y, ROBE[2])
    # grimorio abierto
    COVER = hx('8c2b2b')
    cv.rect(C-6, 21, C+5, 26, COVER)
    cv.rect(C-5, 21, C-1, 25, hx('f2e8cf')); cv.rect(C, 21, C+4, 25, hx('e3d6b5'))
    for y in (22, 24):
        for x in (C-4, C-2, C+1, C+3): cv.put(x, y, hx('9c8a6a'))
        cv.put(C-3, y, hx('b8a684')); cv.put(C+2, y, hx('b8a684'))
    cv.put(C+2, 21, hx('7fe3ff')); cv.put(C+3, 20, hx('bff4ff')); cv.put(C+1, 19, hx('7fe3ff'))  # chispas
    cv.rect(C-7, 23, C-6, 24, SKIN[1]); cv.rect(C+5, 23, C+6, 24, SKIN[1])
    cv.rect(C-5, 30, C-2, 30, hx('3a2a2a')); cv.rect(C+1, 30, C+4, 30, hx('3a2a2a'))
    return cv.image()

sprites = {'archimago': archimago(), 'mago': mago()}
for n, im in sprites.items(): im.save(os.path.join(OUT, f'{n}_32.png'))

# vista previa ampliada x10 sobre fondo de piedra
S = 10
prev = Image.new('RGBA', (32 * S * 2 + 30, 32 * S + 20), hx('3b3540'))
for i, im in enumerate(sprites.values()):
    prev.alpha_composite(im.resize((32 * S, 32 * S), Image.NEAREST), (10 + i * (32 * S + 10), 10))
prev.save(os.path.join(OUT, 'vista_previa.png'))
print('ok')
