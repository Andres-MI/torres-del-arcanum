"""Genera los 17 sprites de 80x80 y la vista previa a partir de assets/sprites/bases.

Uso: python3 tools/sprites/generar.py [carpeta_de_salida]
Necesita Pillow, numpy y scipy. Cada modulo aplica retoques sobre el anterior:
mano7 -> mano8 -> ojos9 -> caras10 -> cejas11 (magos) y reclutas12 -> caras13 (reclutas).
convertir, base7, grid y base12 sirven para sacar bases nuevas de una lamina.
"""
import os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from PIL import Image
import mano8 as m8
from mano8 import N, grumos, CARA, EDIT
from cejas11 import OJ
from caras13 import crear, CARAS

SPRITES = os.path.join(AQUI, '..', '..', 'assets', 'sprites')


def mago(n):
    s = N(grumos(Image.open(f'{SPRITES}/bases/{n}.png').convert('RGBA'), CARA[n]))
    if n != 'tiempo':
        getattr(m8, n)(s)
    if n in OJ:
        OJ[n](s)
    s.contorno()
    return s.im


def main(salida):
    grupos = {'reclutas': {n: crear(SPRITES, n) for n in CARAS}, 'magos': {n: mago(n) for n in EDIT}}
    for g, d in grupos.items():
        os.makedirs(f'{salida}/{g}', exist_ok=True)
        for n, im in d.items():
            im.save(f'{salida}/{g}/{n}.png')
    k, todos = 4, [*grupos['reclutas'].values(), None, *grupos['magos'].values()]
    hoja = Image.new('RGBA', (6 * 80 * k, 3 * 82 * k), (111, 138, 94, 255))
    for i, im in enumerate(todos):
        if im:
            hoja.alpha_composite(im.resize((80 * k,) * 2, 0), (i % 6 * 80 * k, i // 6 * 82 * k))
    hoja.save(f'{salida}/vista_previa.png')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else SPRITES)
