/** Pergamino de los menús: una loseta que se repite y un borde roto para las hojas. Uso: npm run parchment */
import { mkdirSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const hash = (x: number, y: number, k: number): number => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(k, 2147483647 ^ 0x5bd1e995)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const mod = (a: number, n: number) => ((a % n) + n) % n;
/** Ruido suave que casa por los bordes: `cells` celdas en `size` píxeles. */
function cloud(x: number, y: number, size: number, cells: number, k: number): number {
  const u = (x / size) * cells, v = (y / size) * cells, i = Math.floor(u), j = Math.floor(v), s = (t: number) => t * t * (3 - 2 * t), a = s(u - i), b = s(v - j);
  const at = (p: number, q: number) => hash(mod(p, cells), mod(q, cells), k);
  return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
}
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i]! - v) * t);
const TONES = [[0xc9, 0xb0, 0x7c], [0xd8, 0xc2, 0x92], [0xe1, 0xce, 0xa1], [0xe7, 0xd7, 0xae], [0xec, 0xdf, 0xba], [0xf1, 0xe6, 0xc6]];
/** Tono del pergamino en un punto: manchas anchas, vetas de la piel y alguna mota. */
function skin(x: number, y: number, size: number): number[] {
  const v = 0.5 * cloud(x, y, size, 3, 1) + 0.3 * cloud(x, y, size, 8, 2) + 0.2 * cloud(x, y * 3, size, 24, 3);
  // Tramado entre tonos vecinos, como en el plano.
  const t = 2.1 + (v - 0.5) * 3.4 + ((x + y) % 2 ? 0.22 : -0.22) + (hash(x, y, 4) - 0.5) * 0.7;
  const speck = hash(x, y, 9);
  return TONES[speck > 0.9985 ? 0 : speck > 0.994 ? 1 : Math.max(1, Math.min(5, Math.round(t + 0.9)))]!;
}
function save(name: string, w: number, h: number, at: (x: number, y: number) => number[] | null): void {
  const out = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = at(x, y), o = (y * w + x) * 4; if (c) { out.data.set(c.map(Math.round), o); out.data[o + 3] = 255; } }
  writeFileSync(`src/ui/paper/${name}.png`, PNG.sync.write(out));
}
mkdirSync('src/ui/paper', { recursive: true });
const SIZE = 128, SIDE = 80, EDGE = 10;
save('skin', SIZE, SIZE, (x, y) => skin(x, y, SIZE));
/** Cuánto se come el roto en cada punto del borde; vale 0 en las esquinas de cada tramo para que las piezas casen. */
const bite = (t: number, k: number): number => { const mid = SIDE - 2 * EDGE, u = t - EDGE; if (u < 0 || u >= mid) return 1.5 + hash(t, k, 5) * 1.2; const n = Math.sin((u / mid) * Math.PI); return 1.5 + (cloud(u, k, mid, 7, 6 + k) * 4.2 + hash(u, k, 7) * 1.1) * Math.min(1, n * 3); };
save('edge', SIDE, SIDE, (x, y) => {
  const r = SIDE - 1, d = Math.min(x - bite(y, 1), r - x - bite(y, 2), y - bite(x, 3), r - y - bite(x, 4));
  if (d < 0) return null;
  if (d < 1) return [0x4a, 0x30, 0x22];
  const c = skin(x, y, SIDE);
  return d < 2.2 ? mix(c, [0x7a, 0x4e, 0x2a], 0.62) : d < 4 ? mix(c, [0x8f, 0x62, 0x34], (x + y) % 2 ? 0.42 : 0.28) : d < 6.5 ? mix(c, [0xa0, 0x74, 0x40], (x + y) % 2 ? 0.2 : 0.08) : c;
});
