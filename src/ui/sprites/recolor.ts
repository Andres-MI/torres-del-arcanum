import type { Appearance } from '../../shared/types.ts';
import catalog from '../../../data/appearance.json' with { type: 'json' };

type Ramp = readonly string[];
const rgb = (hex: string): [number, number, number] => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];

/** Remiendo: un tono parecido al de la tela, pero nunca igual. */
const patchColor = (cloth: Ramp): [number, number, number] => {
  const a = rgb(cloth[2]!), b = rgb(cloth[3]!);
  const mix = a.map((v, i) => v * 0.45 + b[i]! * 0.55);
  const grey = (mix[0]! + mix[1]! + mix[2]!) / 3;
  return mix.map((v) => Math.round(v * 0.75 + (grey + 14) * 0.25)) as [number, number, number];
};

/**
 * Pinta una figura con los colores de un mago.
 * `sprite` es RGBA; `mask` lleva un byte por píxel: zona * 8 + nivel de luz (tools/sprites/mascaras.py).
 */
export function recolor(sprite: Uint8ClampedArray | Uint8Array, mask: ArrayLike<number>, look: Appearance): Uint8ClampedArray {
  const cloth = (catalog.cloth as Record<string, Ramp>)[look.cloth]!;
  const zones: ReadonlyArray<ReadonlyArray<[number, number, number]>> = [
    [],
    cloth.map(rgb),
    [patchColor(cloth)],
    (catalog.hair as Record<string, Ramp>)[look.hair]!.map(rgb),
    (catalog.skin as Record<string, Ramp>)[look.skin]!.map(rgb),
  ];
  const out = new Uint8ClampedArray(sprite);
  for (let i = 0; i < mask.length; i++) {
    const m = mask[i]!;
    const color = zones[m >> 3]?.[m & 7];
    if (color) out.set(color, i * 4);
  }
  return out;
}
