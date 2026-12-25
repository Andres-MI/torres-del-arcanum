/** Hoja de prueba: cada figura en su versión original y con varias combinaciones de colores. Uso: npm run preview:colors [salida.png] */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { recolor } from '../../src/ui/sprites/recolor.ts';
import catalog from '../../data/appearance.json' with { type: 'json' };

const dir = new URL('../../assets/sprites/', import.meta.url);
const read = (p: string) => PNG.sync.read(readFileSync(new URL(p, dir)));
const looks = [null, ['granate', 'rubio', 'rosada'], ['ocre', 'negro', 'tostada'], ['azul', 'pelirrojo', 'clara'], ['violeta', 'negro', 'morena'], ['oliva', 'castano', 'clara'], ['noche', 'cano', 'rosada'], ['teja', 'castano', 'tostada']] as const;
const names = Object.keys(catalog.figures);
const k = 2, S = 80 * k, sheet = new PNG({ width: names.length * S, height: looks.length * S });
for (let i = 0; i < sheet.data.length; i += 4) sheet.data.set([111, 138, 94, 255], i);
names.forEach((figure, col) => {
  const file = `reclutas/${figure}.png`;
  const sprite = read(existsSync(new URL(file, dir)) ? file : `magos/${figure}.png`);
  const raw = read(`mascaras/${figure}.png`).data;
  const mask = Array.from({ length: 6400 }, (_, i) => raw[i * 4]!);
  looks.forEach((l, row) => {
    const px = l ? recolor(sprite.data, mask, { figure, cloth: l[0], hair: l[1], skin: l[2] }) : sprite.data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const s = ((y / k | 0) * 80 + (x / k | 0)) * 4;
      if (px[s + 3]) sheet.data.set(px.subarray(s, s + 4), ((row * S + y) * sheet.width + col * S + x) * 4);
    }
  });
});
writeFileSync(process.argv[2] ?? 'colores.png', PNG.sync.write(sheet));
