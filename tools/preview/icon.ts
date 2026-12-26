/** Iconos de la web y de la app Android, recortados del plano de noche. Uso: npm run icons */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { W, draw } from '../../src/ui/map/draw.ts';
import { SITES } from '../../src/engine/data.ts';

const { rgba } = draw({ slot: 3, season: 'summer', buildings: { tower: { level: 3, works: false } }, sites: { tower: SITES.findIndex((p) => p.for === 'tower') }, plots: [], people: {}, graves: 0 });
/** Recorte cuadrado de `side` píxeles del plano con centro en la torre, reescalado a `size` promediando. */
function shot(side: number, size: number, round = false): Buffer {
  const out = new PNG({ width: size, height: size }), x0 = 381 - side / 2, y0 = 86 - side / 2, big = 16;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const c = [0, 0, 0], n = Math.max(1, Math.ceil(big / Math.max(1, size / side))); let k = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const sx = Math.floor(x0 + ((x + (i + 0.5) / n) * side) / size), sy = Math.max(0, Math.floor(y0 + ((y + (j + 0.5) / n) * side) / size)), p = (sy * W + sx) * 4;
      c[0]! += rgba[p]!; c[1]! += rgba[p + 1]!; c[2]! += rgba[p + 2]!; k++;
    }
    const o = (y * size + x) * 4;
    c.forEach((v, i) => { out.data[o + i] = v / k; });
    out.data[o + 3] = round && Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2) > size / 2 ? 0 : 255;
  }
  return PNG.sync.write(out);
}
mkdirSync('public', { recursive: true });
for (const [name, side, size] of [['icon-192', 144, 192], ['icon-512', 144, 512], ['icon-maskable-512', 170, 512], ['apple-touch-icon', 144, 180]] as const) writeFileSync(`public/${name}.png`, shot(side, size));
const res = 'android/app/src/main/res';
if (existsSync(res)) for (const [d, f] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]] as const) {
  writeFileSync(`${res}/mipmap-${d}/ic_launcher.png`, shot(144, 48 * f)); writeFileSync(`${res}/mipmap-${d}/ic_launcher_round.png`, shot(144, 48 * f, true)); writeFileSync(`${res}/mipmap-${d}/ic_launcher_foreground.png`, shot(176, 108 * f));
}
