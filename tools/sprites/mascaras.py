"""Crea assets/sprites/mascaras/<figura>.png: zona * 8 + nivel de luz de cada pixel recoloreable.

Zonas: 1 tela, 2 remiendo, 3 pelo, 4 piel. 0 = no se toca. Nivel 0 = mas oscuro.
Uso: python3 tools/sprites/mascaras.py
"""
import os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from PIL import Image
import cejas11, caras13

C = {k: v[:3] for k, v in cejas11.m7.C.items()}
C.update({h: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) for h in '2f2438 23223d 3a3858 45639a 2b3a66 6488bd a3bcdc'.split()})
TODO = (0, 0, 79, 79)
PARDO = 'B B1 B2 D D1 D2 O'
PIEL = 'S S1 S2 q'
# figura: tela (colores, zonas dentro, zonas fuera), pelo (zonas dentro, fuera), piel (zonas dentro, fuera)
F = {
    'nervioso': (('B1 B2 O B D D1 D2 E1', [TODO], [(30, 30, 47, 46), (36, 52, 46, 68), (0, 75, 79, 79)]), ([(32, 31, 35, 35)], []), ([TODO], [])),
    'despistado': (('45639a 2b3a66 6488bd a3bcdc', [TODO], []), ([(33, 28, 50, 40)], []), ([TODO], [])),
    'entusiasta': (('V V1 V2 V3', [TODO], []), ([(35, 27, 50, 31), (30, 29, 35, 44)], []), ([TODO], [])),
    'curiosa': (('T T1 T2 t2', [TODO], []), ([(33, 22, 52, 46)], [(41, 39, 50, 46)]), ([TODO], [])),
    'aburrido': (('R R1 R2', [TODO], []), ([(33, 30, 50, 36), (30, 35, 34, 44)], []), ([TODO], [])),
    'novato': (('G2 G3 3a3858 A A1 A2 a2 23223d', [TODO], [(53, 57, 79, 79)]), ([(29, 41, 37, 47)], []), ([(18, 43, 62, 60)], [])),
    'estudiante': (('V V1 V2 V3', [(16, 37, 44, 79), (44, 57, 54, 79)], []), ([(20, 40, 37, 47)], []), ([(16, 44, 38, 60)], [])),
    'explosivo': (('B B1 B2 D D1 D2 O S3', [(20, 10, 60, 34), (22, 51, 60, 72)], []), ([], []), ([(20, 35, 50, 60)], [])),
    'escoba': (('R R1 R2', [TODO], [(50, 45, 57, 50)]), ([(48, 30, 65, 52)], [(50, 45, 57, 50)]), ([(48, 36, 60, 60)], [])),
    'elemental': (('F F1 N S3 R2', [TODO], [(0, 0, 22, 38), (59, 20, 79, 46), (32, 34, 47, 40)]), ([(24, 32, 55, 46)], []), ([(14, 30, 66, 52)], [])),
    'botanica': (('V V1 V2 V3', [(32, 0, 79, 37), (38, 38, 79, 79)], []), ([(39, 28, 59, 50)], [(45, 43, 54, 46)]), ([(33, 28, 60, 60)], [])),
    'ilusionista': (('a2 A A1 A2 23223d 3a3858', [TODO], []), ([(24, 36, 58, 60)], []), ([(24, 32, 70, 52)], [])),
    'escribano': (('T T1 T2 t2', [TODO], []), ([], []), ([(33, 25, 52, 48)], [])),
    'tiempo': (('M M1 M2 m2 2f2438 23223d 3a3858', [TODO], []), ([], []), ([(14, 25, 57, 62)], [])),
    'cristal': (('T T1 T2 t2', [(18, 0, 79, 79)], []), ([], []), ([(13, 28, 50, 62)], [])),
    'dormilon': (('2f2438 23223d G3 m2 3a3858', [(20, 14, 79, 79)], []), ([], []), ([(10, 28, 60, 62)], [])),
    'chiflado': (('F F1 ala S3 R2', [(18, 8, 58, 79)], [(29, 28, 50, 44), (0, 62, 22, 74)]), ([], []), ([(10, 28, 64, 60)], [])),
}
NIVELES = {1: 5, 3: 4, 4: 3}
lum = lambda c: .3 * c[0] + .59 * c[1] + .11 * c[2]


def dentro(p, zonas):
    return any(a <= p[0] <= c and b <= p[1] <= d for a, b, c, d in zonas)


def mascara(im, f):
    (ct, ti, to), (pi, po), (si, so) = f
    px, zona = im.load(), {}
    tela, pelo, piel = ({C[k] for k in s.split()} for s in (ct, PARDO, PIEL))
    parche = {v for k, v in C.items() if k in 'pA pV pV2 pO pR pT pM'.split()} - tela
    for x in range(80):
        for y in range(80):
            c, p = px[x, y][:3], (x, y)
            if not px[x, y][3]:
                continue
            if c in piel and dentro(p, si) and not dentro(p, so):
                zona[p] = 4
            elif c in pelo and dentro(p, pi) and not dentro(p, po):
                zona[p] = 3
            elif c in tela and dentro(p, ti) and not dentro(p, to):
                zona[p] = 1
            elif c in parche:
                zona[p] = 2
    m = Image.new('L', (80, 80))
    for z in (1, 2, 3, 4):
        q = [p for p in zona if zona[p] == z]
        if not q:
            continue
        ls = [lum(px[p]) for p in q]
        lo, hi, n = min(ls), max(ls), NIVELES.get(z, 1)
        for p, l in zip(q, ls):
            m.putpixel(p, z * 8 + (min(n - 1, int((l - lo) / max(hi - lo, 1) * n)) if n > 1 else 0))
    return m


if __name__ == '__main__':
    S = os.path.join(AQUI, '..', '..', 'assets', 'sprites')
    os.makedirs(f'{S}/mascaras', exist_ok=True)
    for n, f in F.items():
        g = 'reclutas' if n in caras13.CARAS else 'magos'
        mascara(Image.open(f'{S}/{g}/{n}.png').convert('RGBA'), f).save(f'{S}/mascaras/{n}.png')
