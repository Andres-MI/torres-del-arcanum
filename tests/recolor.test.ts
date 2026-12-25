import { readFileSync, readdirSync } from 'node:fs';
import { PNG } from 'pngjs';
import { describe, expect, it } from 'vitest';
import { recolor } from '../src/ui/sprites/recolor.ts';
import catalog from '../data/appearance.json' with { type: 'json' };

const dir = new URL('../assets/sprites/', import.meta.url);
const png = (p: string) => PNG.sync.read(readFileSync(new URL(p, dir)));
const files = ['reclutas', 'magos'].flatMap((g) => readdirSync(new URL(g, dir)).map((f) => `${g}/${f}`));

describe('Colores de las figuras', () => {
  it('cada figura del catálogo tiene dibujo y máscara', () => {
    expect(files.map((f) => f.split('/')[1]!.replace('.png', '')).sort()).toEqual(Object.keys(catalog.figures).sort());
  });
  it.each(files)('%s: solo cambia tela, remiendo, pelo y piel', (f) => {
    const s = png(f), raw = png(`mascaras/${f.split('/')[1]}`).data, mask = Array.from({ length: 6400 }, (_, i) => raw[i * 4]!);
    const out = recolor(s.data, mask, { figure: '', cloth: 'ocre', hair: 'negro', skin: 'morena' });
    let changed = 0;
    for (let i = 0; i < 6400; i++) {
      expect(out[i * 4 + 3]).toBe(s.data[i * 4 + 3]);
      const same = [0, 1, 2].every((c) => out[i * 4 + c] === s.data[i * 4 + c]);
      if (!mask[i]) expect(same).toBe(true); else if (!same) changed++;
    }
    expect(changed).toBeGreaterThan(200);
  });
});
