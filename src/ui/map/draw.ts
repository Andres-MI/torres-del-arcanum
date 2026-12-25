/** Plano del enclave: una isla que flota sobre las nubes. Función pura: el mismo estado da siempre el mismo dibujo. */
import { H, LAMP, OX, OY, W, mix, mul, noise, patch, planks, project, rubble, scene, stone, thatch, tiles, type Tex } from './iso.ts';
export { H, W, project };

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type View = {
  slot: number; season: Season;
  buildings: Record<string, { level: number; works: boolean }>;
  plots: string[]; graves: number;
  /** Colores de túnica (oscuro, medio, claro) y piel de quienes están en cada lugar. */
  people: Record<string, { cloth: string[]; skin: string }[]>;
};
/** Todo lo que se puede tocar. El índice + 1 es su número en la capa de lugares. */
export const PLACES = ['tower', 'library', 'dormitory', 'laboratory', 'infirmary', 'workshop', 'hearth', 'meditationHall', 'refectory', 'kitchen', 'warehouse', 'mill', 'granary', 'stoneGarden', 'cellar', 'pens', 'mausoleum', 'runeForge', 'observatory', 'summoningCircle', 'necroTower', 'garden', 'forest', 'river', 'mine', 'yard'] as const;
export type Place = (typeof PLACES)[number];
type Lot = { x: number; y: number; w: number; d: number; h: number };
const S = 240, PLAZA = [126, 122, 27] as const;
/** Solar de cada edificio y altura aproximada (para colocar su rótulo). */
export const LOTS: Record<string, Lot> = {
  tower: { x: 18, y: 18, w: 42, d: 42, h: 50 }, library: { x: 82, y: 16, w: 46, d: 30, h: 32 }, laboratory: { x: 146, y: 14, w: 30, d: 30, h: 30 }, runeForge: { x: 194, y: 16, w: 32, d: 26, h: 20 },
  dormitory: { x: 16, y: 82, w: 28, d: 48, h: 30 }, infirmary: { x: 16, y: 148, w: 26, d: 32, h: 26 }, hearth: { x: 16, y: 200, w: 24, d: 24, h: 22 },
  meditationHall: { x: 76, y: 66, w: 34, d: 34, h: 26 }, refectory: { x: 62, y: 118, w: 26, d: 36, h: 20 }, kitchen: { x: 60, y: 170, w: 28, d: 24, h: 18 }, granary: { x: 62, y: 206, w: 24, d: 24, h: 18 },
  warehouse: { x: 142, y: 60, w: 38, d: 26, h: 20 }, workshop: { x: 198, y: 62, w: 28, d: 28, h: 24 }, stoneGarden: { x: 172, y: 128, w: 40, d: 34, h: 0 },
  cellar: { x: 112, y: 172, w: 28, d: 22, h: 8 }, mausoleum: { x: 172, y: 184, w: 28, d: 24, h: 20 },
  pens: { x: 172, y: 268, w: 56, d: 38, h: 0 }, mill: { x: 254, y: 176, w: 22, d: 22, h: 30 },
  necroTower: { x: -72, y: 146, w: 28, d: 28, h: 40 }, observatory: { x: 114, y: -88, w: 30, d: 30, h: 24 }, summoningCircle: { x: 344, y: 188, w: 52, d: 52, h: 0 },
};
/** Dónde se colocan las personas de cada lugar y, en los que no son edificios, su rótulo. */
export const SPOTS: Record<Place, [number, number]> = {
  ...(Object.fromEntries(Object.entries(LOTS).map(([id, l]) => [id, [l.x + 6, l.y + l.d + 7]])) as Record<Place, [number, number]>),
  pens: [184, 284], stoneGarden: [180, 150], garden: [70, 344], forest: [-40, 88], river: [288, 66], mine: [206, -18], yard: [112, 158], summoningCircle: [378, 206], observatory: [120, -48], tower: [28, 72], necroTower: [-48, 182],
};

const STONE = 0xa79fb8, WOOD = 0x9a7248, MOSS = 0x64804a, STRAW = 0xc09a4e, DARK = 0x57506a;
const PATHS = [[126, 122, 300, 110, 7], [126, 122, 128, 54, 5], [70, 54, 230, 54, 5], [70, 54, 52, 70, 5], [52, 66, 52, 236, 5], [126, 122, 100, 162, 5], [52, 162, 160, 166, 5], [160, 166, 160, 122, 5], [186, 54, 188, 112, 4], [100, 164, 100, 232, 5], [160, 166, 160, 234, 4], [300, 110, 402, 102, 7], [262, 112, 262, 210, 4], [262, 206, 206, 256, 5], [206, 258, 110, 278, 5], [246, 108, 236, -8, 4], [236, -8, 150, -40, 4], [340, 108, 362, 196, 4], [-30, 206, 110, 282, 5], [-50, 184, -30, 206, 4]] as const;
const away = (x: number, y: number, [a, b, c, d]: readonly number[]): number => { const p = c! - a!, q = d! - b!, t = Math.max(0, Math.min(1, ((x - a!) * p + (y - b!) * q) / (p * p + q * q))); const e = x - a! - p * t, f = y - b! - q * t; return Math.sqrt(e * e + f * f); };

/** El terreno solo depende de la estación: se calcula una vez. */
const GROUND = new Map<Season, { color: Uint32Array; places: Uint8Array; depth: Float32Array }>();

/** Borde de la isla en cada columna de la pantalla: arriba, abajo y grosor de la roca. */
const EDGE = Array.from({ length: W }, (_, sx) => {
  const q = Math.abs(sx - 340) / 337; if (q >= 1) return [0, 0, 0] as const;
  const h = 200 * (1 - q ** 3.2) ** (1 / 3.2);
  return [237 - h + (patch(sx, 3, 17) - 0.5) * 12, 237 + h + (patch(sx, 9, 13) - 0.5) * 12, (1 - q * q) * (24 + patch(sx, 1, 26) * 34) + patch(sx, 5, 5) * 9] as const;
});
/** ¿Hay suelo ahí, con cierto margen hasta el precipicio? */
const onLand = (x: number, y: number, m = 0): boolean => { const [sx, sy] = project(x, y), e = EDGE[Math.floor(sx)], l = EDGE[Math.floor(sx - m)], r = EDGE[Math.floor(sx + m)]; return !!e && !!l && !!r && e[1] > 0 && sy > Math.max(e[0], l[0], r[0]) + m / 2 && sy < Math.min(e[1], l[1] || 0, r[1] || 0) - m / 2; };

export function draw(v: View): { rgba: Uint8ClampedArray<ArrayBuffer>; places: Uint8Array } {
  const snow = v.season === 'winter', g = scene(snow), { put, walls, cover, tube, cone, ball, box, post, floor, ring } = g;
  const at = (p: Place) => { g.pen.id = PLACES.indexOf(p) + 1; }, busy = (p: string) => (v.people[p]?.length ?? 0) > 0, dusk = v.slot !== 1;
  const LEAVES = { spring: [0xe08fbc, 0xb288dc, 0x6cc49a], summer: [0x2f9584, 0x7a62bd, 0x4ea368], autumn: [0xdf7d38, 0xc7486c, 0xe0b440], winter: [0x8d8aa8, 0x7f8fae, 0x9a88a8] }[v.season], leaf = (k: number) => LEAVES[Math.floor(k * 2.999)]!, LEAF = LEAVES[2]!, FIR = { spring: 0x2b7070, summer: 0x265f6c, autumn: 0x3a5870, winter: 0x456a80 }[v.season];
  const [G1, G2, G3] = { spring: [0x5f9f7c, 0x7cb586, 0x478a78], summer: [0x4a9080, 0x68a883, 0x3a7a78], autumn: [0x8d7f72, 0xa8906a, 0x75688a], winter: [0xd3d8ea, 0xe6e9f4, 0xb6bfdc] }[v.season] as [number, number, number];
  const CAPS = [0xc8455a, 0x7d5cc4, 0xd98a3a, 0x3f9db0];
  /** Seta gigante; con `door` es una casa. */
  const mush = (x: number, y: number, h: number, r: number, c: number, door = false, on = false) => {
    tube(x, y, r * 0.42, 0, h + 1, (u, z) => { const len = r * 0.42 * Math.PI, q = Math.abs(u - len * 0.5), w = Math.abs(u - len * 0.12); if (door && q < 4 && z < 11 - (q > 2 ? 2 : 0)) return q > 2.6 ? 0x8a6a4c : 0x5b3a52; if (door && z > 12 && z % 11 < 6 && z % 11 > 1 && (q < 2.5 || w < 2.5)) return on ? [LAMP, LAMP] : 0x3f4a68; return mul(0xe9dfca, u % 4 === 0 ? 0.9 : 1); });
    g.lathe(x, y, Math.round(r * 2.4), (k) => [r * Math.cos(k * 1.57) ** 0.8, h - 2 + Math.sin(k * 1.57) * r * 0.8], (t, k) => (k < 0.05 ? (dusk ? [0xffe0b0, 0xc88a60] : mul(c, 0.6)) : (t + Math.floor(k * 4) * 31) % 62 < 17 * (1 - k * 0.3) && (k * 4) % 1 > 0.25 && (k * 4) % 1 < 0.75 ? 0xf6ecd8 : mul(c, 0.8 + k * 0.4)));
  };
  /** Arco de luna: un aro de piedra de pie, con un velo de luz dentro. */
  const moongate = (x: number, y: number, r: number, veil: number, full: number) => { for (let a = -r - 4; a <= r + 4; a += 0.5) for (let z = 0; z <= r * 2 + 6; z++) { const e = Math.hypot(a, z - r - 1); if (e > r && e < r + 4.5) for (let t = 0; t < 4; t++) put(x + t, y + a, z, g.white(mul(stone(0xa79fb8)(Math.floor(a + 60), z), t === 3 ? 0.8 : 1.1), a, z, 0.6)); else if (e < r && noise(Math.atan2(z - r, a) * 6 + e * 0.6, e / 2) < full) put(x + 1, y + a, z, veil, veil); } };

  // --- Suelo ---
  const wave = (y: number) => 302 + Math.sin(y / 26) * 7 + Math.sin(y / 9) * 1.5;
  const cached = GROUND.get(v.season);
  if (cached) { g.color.set(cached.color); g.places.set(cached.places); g.depth.set(cached.depth); g.flat.fill(2); }
  else for (let sy = 0; sy < H; sy++) for (let sx = 0; sx < W; sx++) {
    const a = sx - OX, b = 2 * (sy - OY), x = (a + b) / 2, y = (b - a) / 2, [top, low, thick] = EDGE[sx]!, n = noise(sx, sy), m = noise(sx / 2, sy), i = sy * W + sx, big = patch(x, y, 26), mid = patch(x + 90, y, 9);
    if (sy < top || sy >= low) {
      // Nubes por escalones, roca colgante con vetas de cristal y la cascada del río.
      const f = patch(sx, sy * 2.2, 62) * 0.55 + patch(sx + 50, sy * 2.4, 25) * 0.32 + patch(sx, sy * 2, 9) * 0.13 + (sy / H - 0.5) * 0.16, under = low > 0 && sy >= low ? sy - low : -1, by = 2 * (low - OY), ex = (a + by) / 2, fall = ex - wave((by - a) / 2);
      let q = [0x7f8fc0, 0x93a3cd, 0xaab6da, 0xc6cde6, 0xe2e4f0][Math.min(4, Math.max(0, Math.floor((f - 0.3) * 11)))]!, own = 0;
      if (under >= 0 && fall > 1 && fall < 25 && sx < 420 && under < thick + 34) { const s2 = patch(sx * 2.4, sy / 5, 4); if (under < thick + 34 * noise(sx, 4)) { q = under < 2 || s2 > 0.62 ? 0xd8f2f4 : s2 > 0.4 ? 0x86c8dc : 0x5aa3c6; own = PLACES.indexOf('river') + 1; } }
      else if (under >= 0 && under < thick) { q = under < 4 + m * 3 ? mul(G3, 0.8) : mul(mix(0x8a7aa0, 0x4d4470, Math.min(1, under / 55)), 0.72 + 0.4 * patch(sx, sy / 2.6, 5) + (noise(sx / 3, sy / 7) > 0.8 ? 0.16 : 0)); const v0 = Math.floor(sx / 11), v1 = Math.floor(sy / 14), da = Math.abs((sx % 11) - 5), db = Math.abs((sy % 14) - 7); if (under > 9 && noise(v0, v1) > 0.93 && da * 2.4 + db < 7) q = da < 1 ? 0xe4faff : sx % 11 < 5 ? 0x9ae4f8 : 0x5ab4d8; }
      g.color[i] = q; g.places[i] = own; g.depth[i] = -1e6; g.flat[i] = 3; continue;
    }
    let c = mix(mix(G1, G2, Math.min(1, Math.max(0, big * 1.6 - 0.4))), G3, mid > 0.62 ? 0.55 : 0), p = 0;
    if (m > 0.93) c = mul(c, 1.13); else if (m < 0.1) c = mul(c, 0.86);
    if (!snow && n > 0.9978) c = [0xe8dfc0, 0xd9a0c0, 0xe8c84a, 0xa9b6e8][Math.floor(noise(sx, 5) * 4)]!;
    const inside = x >= 0 && y >= 0 && x < S && y < S;
    let near = 99; for (const q of PATHS) near = Math.min(near, away(x, y, q) - q[4] + (patch(x, y, 5) - 0.5) * 4);
    const slab = Math.floor(noise(Math.floor((x + (Math.floor(y / 6) % 2) * 4) / 8), Math.floor(y / 6)) * 9), joint = y - Math.floor(y / 6) * 6 < 1 || (x + (Math.floor(y / 6) % 2) * 4) - Math.floor((x + (Math.floor(y / 6) % 2) * 4) / 8) * 8 < 1;
    // Losas sueltas entre la hierba, no camino de tierra.
    if (near < 1 && !joint && slab > 0) c = mul(snow ? 0xc4c4da : 0xb4abc4, 0.82 + slab * 0.035 + (m > 0.9 ? 0.08 : 0)); else if (near < 1) c = mul(c, 0.8);
    const r = Math.hypot(x - PLAZA[0], y - PLAZA[1]);
    if (r < PLAZA[2] + mid * 3) { const k = Math.floor(r / 5), t = Math.floor(((Math.atan2(y - PLAZA[1], x - PLAZA[0]) + Math.PI) * (k + 0.5) * 5) / 6); c = r % 5 < 0.9 || noise(t, k) < 0.06 ? 0x7d7598 : mul(k === 4 ? 0x8fb8c4 : snow ? 0xcacade : 0xbdb4cc, 0.86 + 0.24 * noise(t * 3, k * 7)); }
    const e = x - wave(y);
    if (e > -5 && e < 31) { c = mul(0x8d7f8a, 0.85 + 0.3 * m); if (e > -1 && e < 27) c = mul(0x5a5670, 0.9 + 0.2 * m); }
    if (e > 1.5 && e < 24.5) { const f = patch(x * 3, y / 2.2, 5); c = e < 3.5 || f > 0.76 ? 0x9fd0d2 : mix(0x4aa0b8, 0x35789f, Math.min(1, Math.abs(e - 13) < 7 ? 0.8 : 0.2) * (0.6 + f * 0.5)); p = PLACES.indexOf('river') + 1; }
    if (inside) p = PLACES.indexOf('yard') + 1;
    else if (x < -6 && y > 8 && y < 236) p = PLACES.indexOf('forest') + 1;
    else if (y < -6 && x > 156 && x < 290) p = PLACES.indexOf('mine') + 1;
    g.color[i] = c; g.places[i] = p; g.depth[i] = x + y - 0.6; g.flat[i] = 2;
  }

  if (!cached) GROUND.set(v.season, { color: g.color.slice(), places: g.places.slice(), depth: g.depth.slice() });

  // --- Edificios: cada uno con su forma ---
  /** Tejado a dos aguas; `turn` pone la cumbrera a lo largo de y. */
  const gable = (l: Lot, h: number, k: number, turn = false) => { const m = turn ? l.x + l.w / 2 : l.y + l.d / 2, half = (turn ? l.w : l.d) / 2; return (x: number, y: number) => h + (half - Math.abs((turn ? x : y) - m)) * k; };

  const brick2 = (u: number, z: number) => mul(z % 3 === 0 ? 0x8a5a6a : 0xb07a80, 0.92 + 0.12 * noise(u / 3, z / 3));
  type Make = (l: Lot, n: number, on: boolean) => void;
  const MAKE: Record<string, Make> = {
    tower: (l, n, on) => {
      const cx = l.x + 21, cy = l.y + 19, low = 22 + n * 2, up = low + 15, top = up + 24 + n * 2, S1 = stone(0xb3a9c4), win = (u: number, z: number, z0: number): boolean => { const q = Math.abs((u % 19) - 9), f = (z - z0) % 16; return q < 3 && f > 4 && f < 13 - (q > 1 ? 1 : 0); };
      // La parte de arriba no toca la de abajo. Nadie recuerda haberlo decidido.
      g.lathe(cx, cy, low * 2, (k) => [17 - k * 4 + (k > 0.9 ? 2 : 0), k * low], (t, _, z) => { const u = Math.floor(t * 0.27), q = Math.abs(t - 90); return q < 17 && z < 15 - (q > 11 ? 2 : 0) ? (q > 13 ? 0x7d6a94 : 0x54345a) : z > 15 && z < low - 3 && win(u, z, 12) ? (on ? [LAMP, LAMP] : 0x3d4670) : S1(u, z); }); ring(cx, cy, 0, low, 90, () => 0);
      for (let r = 0; r < 15; r += 0.5) ring(cx, cy, r, low, 2, (x, y, _, z) => put(x, y, z, 0x8f86a4, 0, 0.3));
      g.crystal(cx + 9, cy + 9, 17, 4.5, 0x6fd0f0, 0x7fe0ff, low + 9);
      for (let k = 0; k < 7; k++) ball(cx + Math.cos(k * 0.9) * 17, cy + Math.sin(k * 0.9) * 17, low + 5 + noise(k, 4) * 8, 1.6 + noise(k, 5) * 1.6, 0x9a90ae, 0.3);
      g.lathe(cx, cy, 80, (k) => (k < 0.3 ? [3 + k * 36, up + k * 24] : [13.5 + (k > 0.9 ? 2.5 : 0), up + 7 + ((k - 0.3) / 0.7) * (top - up - 7)]), (t, k, z) => { const u = Math.floor(t * 0.235); return k < 0.3 ? mul(0x857a9c, 0.8 + 0.4 * noise(u / 2, z / 2)) : z < top - 4 && win(u, z, up + 8) ? (on ? [LAMP, LAMP] : 0x3d4670) : S1(u, z); }, 0, false);
      g.lathe(cx, cy, 90, (k) => [17.5 * (1 - k) ** 1.2, top + k * 34], (t, k) => tiles(0x4a62a8)(Math.floor(t * 0.28), Math.floor(k * 40)), 5);
      const [mx, my] = project(cx + 5, cy - 5, top + 39); for (let a = -5; a < 6; a++) for (let z = -5; z < 6; z++) if (a * a + z * z < 30 && (a - 2.5) ** 2 + (z + 1.5) ** 2 > 16) g.dot(Math.floor(mx) + a, Math.floor(my) + z, cx + cy + 40, 0xf0c04a, dusk ? 0xf0c04a : 0, 1);
      const side = [[l.x + l.w, l.y + l.d - 2], [l.x + l.w + 2, l.y + 4], [l.x, l.y + l.d]] as const;
      for (let k = 0; k < Math.min(3, n - 1); k++) { const [x, y] = side[k]!, h = 20 + n * 3 - k * 3; tube(x, y, 5, 0, h, (u, z) => (z > 9 && z % 12 > 6 && u % 9 < 2 ? (on ? [LAMP, LAMP] : 0x3d4670) : S1(u, z))); g.lathe(x, y, 40, (q) => [8 * (1 - q) ** 1.2, h + q * 19], (t, q) => tiles(0x8a5cb0)(Math.floor(t / 7), Math.floor(q * 20)), 3); }
    },
    library: (l, n, on) => {
      // El tejado es un libro abierto boca abajo. La pared, sus estanterías.
      const h = 20 + n * 4, SPINES = [0x9a3f4a, 0x3f5f9a, 0x4f8a6a, 0xc08a3a, 0x7a4f94, 0xd8c8a4], mid = l.y + l.d / 2, f = (_: number, y: number) => h + 19 - Math.abs(y - mid) * 0.95 + Math.sin(Math.min(1, Math.abs(y - mid) / 18) * Math.PI) * 3;
      walls(l.x, l.y, l.w, l.d, 0, (x, y) => Math.max(h, f(x, y) - 3), (u, z, s) => { const len = s ? l.d : l.w, a = Math.abs(u - len / 2); if (!s && z < 15 - (a > 3 ? 2 : 0) && a < 6) return a > 4 ? 0xd2b05a : 0x4f2f4a; if (on && z > 5 && z < h - 3 && (z % 13) > 3 && Math.abs((u % 15) - 7) < 2) return [LAMP, LAMP]; const row = Math.floor(z / 11), b = Math.floor(u / 3), tall = 7 + noise(b, row) * 3; return z % 11 < 1 ? 0x6b4a34 : z % 11 > tall ? 0x2c2036 : mul(SPINES[Math.floor(noise(b, row + 9) * 6)]!, (u % 3 === 0 ? 0.78 : 1) * (z % 11 === 3 ? 1.35 : 1)); });
      cover(l.x - 3, l.y - 4, l.w + 6, l.d + 8, (x, y) => f(x, y) - 3, (u, k) => ((u + k) % 2 ? 0xf0e6cc : 0xd8caa8), 4, false);
      cover(l.x - 5, l.y - 6, l.w + 10, l.d + 12, f, (u, k) => { const a = Math.abs(u - l.x - l.w / 2), z = k / 1.3 - h; return a > 23 && a < 25 ? 0xe0b84e : Math.abs(a * 0.7) + Math.abs(z - 9) < 5 && Math.abs(a * 0.7) + Math.abs(z - 9) > 3 ? 0xe0b84e : z > 17 ? 0x5a3478 : mul(0x7f4a9c, 0.94 + 0.12 * noise(u, k)); }, 2);
      for (let k = 0; k < 2 + n; k++) { const x = l.x + 4 + ((k * 17) % 44), y = mid + (k % 2 ? 8 : -6), z = h + 30 + ((k * 7) % 12); for (let a = -4; a <= 4; a++) for (let b = 0; b < 3; b++) put(x + a / 2, y - a / 2, z + b + Math.abs(a) * 0.7, b ? 0xf4ecd4 : SPINES[k % 5]!, 0, 20); }
      for (let k = 0; k < 5; k++) box(l.x + 34 + (k % 2), l.y + l.d + 8, 7, 5, k * 2, 2, () => SPINES[k]!);
    },
    dormitory: (l, n, on) => {
      mush(l.x + 12, l.y + 10, 20 + n * 3, 15, CAPS[1]!, true, on); mush(l.x + 16, l.y + 36, 14 + n * 3, 14, CAPS[0]!, true, on); mush(l.x + 30, l.y + 22, 9 + n * 2, 9, CAPS[2]!, true, on); if (n > 2) mush(l.x + 2, l.y + 24, 28 + n * 2, 11, CAPS[3]!, true, on);
      const y = l.y + l.d + 6; for (let a = 0; a < 24; a++) { put(l.x + 3 + a, y, 11 - Math.sin((a / 24) * Math.PI) * 2, 0xe8e0cb, 0, 1); const k = Math.floor(a / 6); if (a % 6 > 0 && a % 6 < 5) for (let z = 0; z < 5 + (k % 2) * 2; z++) put(l.x + 3 + a, y, 9 - z, [0xe8e4d8, 0x9a4a5a, 0x5a7aa8, 0xd8c890][k]!, 0, 1); } post(l.x + 2, y, 0, 12, 0x6b4d60); post(l.x + 27, y, 0, 12, 0x6b4d60);
    },
    laboratory: (l, n, on) => {
      const cx = l.x + 13, cy = l.y + 14, r = 15 + Math.min(4, n), zc = 9 + r, [sx, sy] = project(cx, cy, zc), X = Math.floor(sx), Y = Math.floor(sy), lit = on || dusk;
      tube(cx, cy, 14, 0, 10, (u, z) => (Math.abs(u - 22) < 4 && z < 10 ? 0x54345a : stone(0xa79fb8)(u, z)));
      // Un matraz del tamaño de una casa. El líquido llega más arriba con cada nivel.
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const q = (a * a + b * b) / (r * r); if (q > 1) continue; const wet = b > 3 - n * 2 + Math.sin(a / 3), rim = q > 0.86, shine = (a + r * 0.45) ** 2 + (b + r * 0.45) ** 2 < 9, bubble = wet && noise(a + 40, b + 40) > 0.94; g.dot(X + a, Y + b, cx + cy + Math.sqrt(1 - q) * r, shine ? 0xffffff : rim ? 0xb8e4e8 : wet ? (bubble ? 0xe0ffd0 : mul(0x5fd890, 1.12 - (b + r) / (r * 5) - (a > r * 0.4 ? 0.14 : 0))) : mix(0xa8d4dc, 0xdff4f4, a < 0 ? 0.5 : 0.15), wet && !rim && lit ? 0x6fe8a0 : 0); }
      tube(cx, cy, 4.5, zc + r - 3, zc + r + 11, (u) => (u < 5 ? 0xe4f6f6 : 0xa8d4dc)); ring(cx, cy, 6, zc + r + 11, 4, (x, y, _, z) => { put(x, y, z, 0xdff4f4, 0, 1); put(x, y, z - 1, 0x8fb8c4, 0, 1); }); g.puff(cx, cy, zc + r + 14, 0xa8f0c0, on ? 15 : 7, 0.7);
      for (let k = 0; k < Math.min(3, n + 1); k++) { const x = l.x + 31, y = l.y + 6 + k * 11, c = [0xe06a9a, 0xe0a83a, 0x6a8ae8][k]!; ball(x, y, 4, 4, c, 0.1); tube(x, y, 1.5, 7, 12, () => 0xcfe8ea); }
    },
    infirmary: (l, n, on) => {
      const cx = l.x + 13, cy = l.y + 16, h = 7 + n * 2; tube(cx, cy, 16, 0, h, (u, z) => (Math.abs(u - 25) < 5 && z < h ? 0x54345a : stone(0xc8c0cc)(u, z)));
      // Invernadero: las plantas curan y los pacientes hacen compañía a las plantas.
      g.lathe(cx, cy, 60, (k) => [17 * Math.cos(k * 1.57), h + Math.sin(k * 1.57) * 21], (t, k) => (t % 36 < 4 || Math.abs((k * 4) % 1) < 0.09 ? 0xf0ead8 : on ? [mix(0xa8f0c8, LAMP, 0.35), 0x9ae8b8] : patch(t, k * 60, 9) > 0.55 ? 0x4f9a62 : mix(0x8fd0c4, 0xd0f0ea, k * 0.8)));
      ball(cx, cy, h + 22, 2.5, 0xe0b84e); for (let a = -4; a <= 4; a++) for (let z = -4; z <= 4; z++) if (Math.abs(a) < 2 || Math.abs(z) < 2) put(cx + 9 + a / 2, cy + 14 - a / 2, h + 5 + z, 0xc23a4a, 0, 8);
      for (let k = 0; k < 9; k++) g.bush(cx + Math.cos(k * 0.5 - 0.9) * 21, cy + Math.sin(k * 0.5 - 0.9) * 21, 2.6, 0x5f9f58, [0xe08ad0, 0xf0d860, 0xf6f0f0][k % 3]);
    },
    hearth: (l, n) => {
      const cx = l.x + 12, cy = l.y + 12, h = 24 + n * 4; g.lathe(cx, cy, 24, (k) => [8 + k * 6, k * 10], (t, _, z) => rubble(0x9088a4)(Math.floor(t / 5), z)); for (let r = 0; r < 13; r += 0.5) ring(cx, cy, r, 9, 3, (x, y, _, z) => put(x, y, z, 0xffb040, 0xff9a40, 0.3));
      const [fx, fy] = project(cx, cy, 9); for (let z = 0; z < h; z++) { const q = z / h, w = 9 * Math.sin(Math.min(1, q * 1.5 + 0.35) * 1.9) * (1 - q ** 1.6) + noise(z / 3, 2) * 2, s2 = Math.sin(z / 5) * 3 * q; for (let a = -w; a <= w; a++) { const e = Math.abs(a) / w + q * 0.75; g.dot(Math.floor(fx + a + s2), Math.floor(fy - z), cx + cy + 4, e < 0.5 ? 0xfff6c0 : e < 0.85 ? 0xffc84a : e < 1.15 ? 0xf5813a : 0xc04aa0, 0xff9a48, 1); } }
      for (let k = 0; k < 10; k++) g.rock(cx + Math.cos(k * 0.63) * 17, cy + Math.sin(k * 0.63) * 17, 2.6, 0x8a829c); for (let k = 0; k < 6; k++) ball(l.x + 34, l.y + 2 + (k % 3) * 4 + (k > 2 ? 2 : 0), 2 + (k > 2 ? 3 : 0), 2, 0x9a7060, 0.3);
    },
    meditationHall: (l, n, on) => {
      const cx = l.x + 17, cy = l.y + 17, P = [0xb87ad0, 0xd894d8, 0xf0b4dc]; for (let r = 0; r < 23; r += 0.5) ring(cx, cy, r, 1, 1.5, (x, y, t, z) => put(x, y, z, r > 21 ? 0xcfc6dc : noise(t / 14, r / 2) > 0.85 ? 0xbfe8ea : 0x5aaac0, 0, 0.1));
      // Flor de loto: se abre por capas; quien medita se sienta dentro.
      const petal = (t0: number, len: number, w: number, rise: number, r0: number, c: number) => { for (let k = 0; k <= 1; k += 0.02) for (let q = -1; q <= 1; q += 0.09) { const wide = w * Math.sin(Math.min(1, k * 0.9 + 0.1) * Math.PI) ** 0.7, r = r0 + len * Math.sin(k * 1.45), z = 3 + rise * k ** 1.4 + Math.abs(q) * 2, u = Math.cos(t0), e = Math.sin(t0); put(cx + u * r - e * q * wide, cy + e * r + u * q * wide, z, mul(mix(c, 0xfff2f6, k * k * 0.75), (Math.abs(q) > 0.86 ? 0.74 : Math.abs(q) < 0.08 ? 0.88 : 1) * (0.86 + 0.16 * (e - u))), 0, 0.4); } };
      for (let k = 0; k < 9; k++) petal((k / 9) * 6.283, 15, 7, 13 + n, 6, P[0]!); for (let k = 0; k < 8; k++) petal((k / 8) * 6.283 + 0.4, 10, 6.5, 22 + n * 2, 4, P[1]!); for (let k = 0; k < 6; k++) petal((k / 6) * 6.283 + 0.1, 5, 5, 29 + n * 3, 2, P[2]!);
      for (let k = 0; k < 26; k++) put(cx + Math.sin(k * 2.1) * 6, cy + Math.cos(k * 1.7) * 6, 30 + n * 3 + ((k * 7) % 15), 0xffe49a, on || dusk ? 0xffe49a : 0, 12);
      for (const [x, y] of [[l.x - 6, l.y + l.d + 8], [l.x + l.w + 8, l.y + l.d + 2]] as const) g.lantern(x, y, dusk, 8);
    },
    refectory: (l, n, on) => {
      // Casa bajo una colina, con puerta redonda y el comedor también fuera.
      const h = 15 + n * 2, f = (x: number, y: number) => { const a = (x - l.x - l.w / 2) / (l.w / 2 + 3), b = (y - l.y - l.d / 2) / (l.d / 2 + 6); return 5 + h * Math.sqrt(Math.max(0, 1 - a * a)) * Math.sqrt(Math.max(0, 1 - b * b * 0.55)); };
      walls(l.x, l.y, l.w, l.d, 0, f, (u, z, s) => { const c = s ? 18 : 13, e = Math.hypot(u - c, z - 7), w = s && Math.min(Math.hypot(u - 6, z - 9), Math.hypot(u - 30, z - 9)); if (e < 7) return e > 5.4 ? 0xe0b84e : u % 3 === 0 ? 0x3a6a58 : 0x4c8a70; if (w && w < 4) return w > 2.8 ? 0x8a6a4c : on ? [LAMP, LAMP] : 0x3f4a68; return rubble(0xb8aebc)(u, z); });
      cover(l.x - 2, l.y - 2, l.w + 4, l.d + 4, f, (u, k) => (noise(u, k) > 0.94 && !snow ? [0xf0d860, 0xe88ac0, 0xf4f0f0][(u + k) % 3 >>> 0]! : mul(mix(G1, 0x4f8a4a, 0.5), 0.86 + 0.26 * noise(u, k))), 3); tube(l.x + 7, l.y + 9, 2.5, h, h + 16, brick2); if (on) g.puff(l.x + 7, l.y + 9, h + 18);
      for (let k = 0; k < 2; k++) { const x = l.x + 31, y = l.y + 4 + k * 17; mush(x + 1, y - 3, 3, 3, CAPS[k]!); box(x + 1, y + 1, 4, 9, 0, 3, planks(0x7a5836)); box(x, y, 6, 11, 4, 1, planks(0xa87c4c)); for (let q = 0; q < 3; q++) { put(x + 2, y + 2 + q * 3, 6, 0xe8dcc0, 0, 2); put(x + 3, y + 2 + q * 3, 6, 0xc8783c, 0, 2); } }
    },
    kitchen: (l, n) => {
      const cx = l.x + 13, cy = l.y + 12, R = 13 + Math.min(3, n), z0 = 6; for (let k = 0; k < 3; k++) post(cx + [-9, 9, 6][k]!, cy + [8, 5, -8][k]!, 0, 9, 0x35304a);
      for (let k = 0; k < 40; k++) put(cx + (noise(k, 1) - 0.5) * 18, cy + (noise(k, 2) - 0.5) * 18, noise(k, 3) * 8, k % 3 ? 0xff9a3c : 0xffe08a, 0xff8a3a, 6);
      // Caldero con ventana. La sopa manda en la casa.
      g.lathe(cx, cy, 56, (k) => [R * Math.sin(0.5 + k * 1.95) + (k > 0.93 ? 1.5 : 0), z0 + k * (R + 11)], (t, k, z) => { const q = Math.abs(t - 90) / 5, w = Math.hypot((t - 25) / 5, z - z0 - 12); return q < 4 && z < z0 + 12 && z > z0 + 1 ? 0x7a4a5c : w < 3.4 ? [LAMP, LAMP] : k > 0.93 ? 0x6a6484 : mul(0x4a4562, 0.86 + 0.2 * noise(t / 9, z / 4)); }, 0, false);
      const top = z0 + R + 10; for (let r = 0; r < R - 1.5; r += 0.5) ring(cx, cy, r, top, 2, (x, y, t, z) => { const q = noise(t / 16, r / 2); put(x, y, z, q > 0.86 ? 0xf6ffc0 : q > 0.5 ? 0x9ad84a : 0x7cc044, dusk ? 0x8ad048 : 0, 0.4); }); for (let k = 0; k < 24; k++) put(cx + 5 + k * 0.25, cy - 5 - k * 0.25, top + k * 0.9, 0xb0804a, 0, 6); g.puff(cx, cy, top + 6, 0xd8ecc8, 13, 0.6);
      for (let k = 0; k < 3; k++) g.barrel(l.x + l.w + 5, l.y + 4 + k * 6); for (let k = 0; k < 5; k++) ball(l.x + 1 + k * 3, l.y + l.d + 5, 1.5, 2, [0xd87a3a, 0xc8a83a, 0x8aa84a, 0xb84a5a, 0x8a5ab0][k]!, 0.2);
    },
    granary: (l, n, on) => {
      const cx = l.x + 12, cy = l.y + 12, R = 14 + Math.min(3, n), h = 20 + n * 2; g.lathe(cx, cy, 70, (k) => [R * Math.sin(0.55 + k * 2.55) ** 0.8, k * h], (t, _, z) => { const q = Math.abs(t - 90) / 4.6; if (q < 4.5 && z < 11 - (q > 2.5 ? 2 : 0)) return q > 3 ? 0x8a4a24 : 0x54345a; const w = Math.abs(Math.abs(t - 90) - 52) / 4.6; if (w < 2.2 && z > 9 && z < 15) return on || dusk ? [LAMP, LAMP] : 0x5a3448; const rib = Math.abs(((t + 12) % 24) - 12) / 12; return mul(0xe08436, 0.7 + 0.42 * Math.sqrt(rib) + 0.06 * noise(t, z)); });
      for (let z = 0; z < 9; z++) ball(cx + z * 0.35, cy - z * 0.35, h - 1 + z, 2.6 - z * 0.12, 0x5f8a42, 0.2); for (let k = 0; k < 3; k++) g.bush(cx + [16, 12, -4][k]!, cy + [4, 12, 18][k]!, 3, 0x4f8f4f, 0xf0c040);
    },
    warehouse: (l, n, on) => {
      const cx = l.x + 17, cy = l.y + 13, R = 18, h = 17 + n * 4, bark = (t: number, z: number) => mul(0x8a6660, 0.7 + 0.42 * patch(t * 0.6, z / 4, 3)); g.lathe(cx, cy, h * 2, (k) => [R + 5 * (1 - k) ** 4, k * h], (t, _, z) => { const q = Math.abs(t - 90) / 3.2; if (q < 7 && z < 14 - (q > 5 ? 2 : 0)) return q > 5.6 ? 0xc8a070 : Math.floor(q) % 3 === 0 ? 0x4a2f44 : 0x64405a; const w = Math.abs(t - 22) / 3.2; if (w < 3 && z > 8 && z < 15) return on ? [LAMP, LAMP] : 0x3f4a68; return bark(t, z); });
      // Un tocón vaciado; los anillos dicen la edad y no conviene preguntar.
      for (let r = 0; r <= R; r += 0.5) ring(cx, cy, r, h, 1.4, (x, y, _, z) => put(x, y, z, g.white(r > R - 1.5 ? 0x7a5650 : Math.floor(r + patch(x, y, 9) * 3) % 4 === 0 ? 0xb08a62 : 0xd8b484, x, y), 0, 0.3)); post(cx + 6, cy - 6, h, h + 12, 0x7a5650); ball(cx + 6, cy - 6, h + 14, 6, leaf(0.4), 0.8, 0.9, true); 
      for (const [x, y, z] of [[l.x + 42, l.y + 6, 0], [l.x + 42, l.y + 13, 0], [l.x + 42, l.y + 9, 5], [l.x + 3, l.y + 35, 0], [l.x + 9, l.y + 36, 0]] as const) g.crate(x, y, z); g.barrel(l.x + 32, l.y + 34);
    },
    workshop: (l, n, on) => {
      // Un sombrero de mago enorme y con remiendos. El dueño no ha vuelto.
      const cx = l.x + 14, cy = l.y + 14, h = 40 + n * 4; for (let r = 11; r < 22; r += 0.5) ring(cx, cy, r, 0, 1.3, (x, y, t) => put(x, y, 4 + Math.sin(t / 28) * 2 + (r - 11) * 0.12, mul(g.white(0x4a5cb0, x, y, 0.5), r > 20.5 ? 0.7 : 0.94), 0, 0.2));
      g.lathe(cx, cy, 110, (k) => [14 * (1 - k) ** 0.85, 4 + k * h], (t, k, z) => { const q = Math.abs(t - 90) / 4.2; if (q < 4 && z < 17 - (q > 2 ? 2 : 0)) return q > 2.8 ? 0xe0b84e : 0x3a2650; if (z > 4 && z < 9) return 0xe0b84e; const w = Math.abs(t - 25) / 4.2; if (w < 3 && z > 13 && z < 20) return on ? [LAMP, LAMP] : 0x2c2c58; if (Math.abs(t - 70) < 22 && k > 0.42 && k < 0.6) return (Math.floor(t / 4) + Math.floor(z)) % 3 ? 0xc06a80 : 0xe0a0a8; return mul(noise(Math.floor(t / 13), Math.floor(z / 5)) > 0.93 ? 0xf0d880 : 0x5468c0, 0.92 + 0.12 * noise(t, z)); }, 12, true);
      for (let k = 0; k < 2; k++) { const x = l.x + 2 + k * 12, y = l.y + l.d + 12; post(x, y, 0, 11, 0x6b4d60); post(x + 8, y, 0, 11, 0x6b4d60); for (let a = 1; a < 8; a++) for (let z = 3; z < 10; z++) put(x + a, y, z, mul(0xe6d8b0, z % 3 ? 1 : 0.92), 0, 1); }
    },
    stoneGarden: (l, n) => {
      floor(l.x, l.y, l.w, l.d, (x, y) => { for (const [a, b] of [[12, 12], [28, 22]] as const) { const r = Math.hypot(x - l.x - a, y - l.y - b); if (r < 12) return mul(snow ? 0xdfe3ee : 0xd8cfe0, Math.floor(r) % 3 === 0 ? 0.84 : 1); } return mul(snow ? 0xdfe3ee : 0xd8cfe0, y % 3 === 0 ? 0.88 : 1); });
      // Las piedras flotan. Rastrillar debajo es parte del oficio.
      for (const [x, y, r, z] of [[12, 12, 6, 9], [28, 22, 5, 14], [31, 7, 3.5, 6], [20, 28, 3, 19], [6, 26, 3, 12]].slice(0, 2 + n) as [number, number, number, number][]) { ball(l.x + x, l.y + y, z + r, r, 0x8f88a4, 0.4, 0.8, true); ball(l.x + x, l.y + y, z + r * 0.4, r * 0.55, 0x6c6486, 0.4, 1.2); ball(l.x + x, l.y + y, z + r * 1.5, r * 0.6, LEAF, 0.6, 0.5, true); }
      g.oak(l.x + 7, l.y + 30, 6, leaf(0.1)); g.lantern(l.x + 36, l.y + 30, dusk, 6);
    },
    cellar: (l, n) => {
      const f = (x: number, y: number) => 4 + n * 2 + Math.sqrt(Math.max(0, 1 - ((x - l.x - l.w / 2) / (l.w / 2 + 3)) ** 2)) * 11 * (y < l.y ? 0.6 : 1); walls(l.x, l.y, l.w, l.d, 0, f, (u, z, s) => { const a = Math.abs(u - 14); return !s && a < 7 && z < 11 - (a > 4 ? 2 : 0) ? (a > 5 || z > 9 ? 0x8c8271 : u % 3 === 0 ? 0x3f2a18 : 0x5e3f26) : rubble(0xa39c88)(u, z); });
      cover(l.x - 2, l.y - 2, l.w + 4, l.d + 2, f, (u, k) => mul(noise(u, k) > 0.94 && !snow ? 0xe8d860 : MOSS, 0.85 + 0.3 * noise(u, k)), 2); for (let k = 0; k < 4; k++) g.barrel(l.x + l.w + 4 + (k % 2) * 5, l.y + 4 + k * 4);
    },
    mausoleum: (l, n) => {
      const h = 14 + n * 2; box(l.x - 3, l.y - 3, l.w + 6, l.d + 7, 0, 3, stone(0xb2ae9f)); const b = { ...l, d: l.d - 4 };
      walls(l.x, l.y, l.w, b.d, 3, (x, y) => Math.max(h, gable(b, h, 0.7)(x, y)), (u, z, s) => (!s && Math.abs(u - 14) < 5 && z < 13 ? 0x23202a : stone(0xb8b4a6)(u, z))); for (let k = 0; k < 4; k++) tube(l.x + 2 + k * 8, l.y + l.d, 1.6, 3, h, () => 0xcfcab9);
      cover(l.x - 2, l.y - 2, l.w + 4, l.d + 4, gable(l, h, 0.7), tiles(0x6d7683, 0.25)); ball(l.x + 14, l.y + l.d, h + 9, 2.5, 0xb8b4c6); for (let z = 0; z < 8; z++) for (let a = -2; a <= 2; a++) if (Math.abs(a) < 2.6 - z / 3.4) put(l.x + 14 + a / 2, l.y + l.d - a / 2 + 1, 5 + z, z < 3 ? 0xf0e0ff : 0xa878f0, 0xa070f0, 4);
      const total = Math.min(12, 3 + v.graves); for (let k = 0; k < total; k++) { const x = l.x + 34 + (k % 3) * 8, y = l.y - 4 + Math.floor(k / 3) * 9; for (let a = 0; a < 4; a++) for (let z = 0; z < 6; z++) if (z < 5 || (a > 0 && a < 3)) put(x + a, y, z, mul(0xa9a89c, a === 3 ? 0.75 : z === 3 && a === 1 ? 0.7 : 1), 0, 1); if (k % 2) g.bush(x + 2, y + 2, 1.6, 0x5f7f42, 0xe0d8f0); }
      g.pine(l.x - 6, l.y + 4, 9, 0x35594a); g.pine(l.x + 32, l.y - 10, 9, 0x35594a);
    },
    pens: (l, n) => {
      floor(l.x, l.y, l.w, l.d, (x, y) => mul(0xa3834f, 0.86 + 0.26 * patch(x, y, 5))); g.fence(l.x, l.y, l.x + l.w, l.y); g.fence(l.x, l.y, l.x, l.y + l.d);
      const b = { x: l.x + 3, y: l.y + 3, w: 16 + n * 4, d: 14, h: 0 }; walls(b.x, b.y, b.w, b.d, 0, 12, (u, z, s) => (!s && z < 9 && u % 11 > 2 ? 0x35271a : planks(WOOD)(u, z))); cover(b.x - 2, b.y - 2, b.w + 4, b.d + 5, (_, y) => 18 - (y - b.y) * 0.4, thatch(STRAW, 0.3));
      for (let k = 0; k < 6; k++) { const x = l.x + 26 + ((k * 13) % 27), y = l.y + 15 + ((k * 11) % 19), bird = k % 2; if (bird) { ball(x, y, 2, 2, [0xd8623a, 0xe8e0d0][k % 3 ? 0 : 1]!, 0.3); put(x + 2, y, 5, 0xd83a2a, 0, 4); put(x + 3, y, 4, 0xe8b03a, 0, 4); } else { ball(x, y, 4, 3.6, 0xdcd8c4, 0.5, 0.75); ball(x + 3, y - 1, 6.5, 1.7, 0x8f8a78); post(x - 1, y + 1, 0, 3, 0x5a5044); post(x + 2, y, 0, 3, 0x5a5044); ball(x - 1, y, 6, 1.8, 0x7a9a4a, 0.6); } }
      cone(l.x + 47, l.y + 8, 6, 0, 11, thatch(0xd8b050), 0.7); box(l.x + 28, l.y + 31, 12, 4, 0, 3, planks(0x8a6440)); g.fence(l.x + l.w, l.y, l.x + l.w, l.y + l.d); g.fence(l.x, l.y + l.d, l.x + l.w, l.y + l.d);
    },
    mill: (l, n, on) => {
      const cx = l.x + 11, cy = l.y + 11, h = 32 + n * 4; for (let z = 0; z < h; z += 1) ring(cx, cy, 11 - z * 0.09, z, 3, (x, y, t) => { if (x - cx + y - cy < -1) return; const u = Math.floor(t * 0.19), door = Math.abs(t - 90) < 24 && z < 12, win = Math.abs(t - 40) < 12 && z % 14 > 6 && z % 14 < 12; put(x, y, z, win && on ? LAMP : mul(door ? 0x51351f : win ? 0x3a4654 : stone(0xcfc4a6)(u, z), 0.86 + 0.17 * (Math.sin((t * Math.PI) / 180) - Math.cos((t * Math.PI) / 180))), win && on ? LAMP : 0); });
      g.lathe(cx, cy, 50, (k) => [14 * (1 - k) ** 1.15, h + k * 24], (t, k) => (Math.floor(t / 24 + k * 5) % 2 ? 0xc8506a : 0xf0dcc8), 5); const hz = h - 3, y = cy + 13; for (let q = 0; q < 4; q++) for (let k = 2; k < 24; k++) for (let j = 0; j < 6; j++) { const t = 0.5 + (q * Math.PI) / 2, X = Math.cos(t) * k - Math.sin(t) * j, z = Math.sin(t) * k + Math.cos(t) * j; if (j === 0 || k > 6) put(cx + X, y, hz + z, j === 0 || k % 5 === 0 ? 0x6b4d60 : [0xf0c860, 0x7fc8c0, 0xd884b8, 0x8a90e0][q]!, 0, 40); } ball(cx, y + 42, hz + 21, 2, 0x6b4d30);
      for (let k = 0; k < 3; k++) ball(cx + 14 + k * 3, cy + 4 - k * 4, 2.4, 3, 0xe0d2a8, 0.15);
    },
    runeForge: (l, n, on) => {
      const cx = l.x + 14, cy = l.y + 12, h = 22 + n * 4, hot = on || dusk; g.lathe(cx, cy, 90, (k) => [6 + 12 * (1 - k) ** 1.5, k * h], (t, k, z) => { const q = Math.abs(t - 30) / 4; if (q < 6 && z < 13 - (q > 4 ? 2 : 0)) return q > 4.8 ? 0x8a829c : hot ? [z < 5 ? 0xffe08a : z < 9 ? 0xff9a3c : 0xc8401e, 0xff8a3a] : 0x3a2230; const vein = Math.abs(((t + Math.sin(z / 4) * 9) % 70) - 35) < 2.2 + k * 3 && k > 0.3; return vein ? (hot ? [0xffa040, 0xff8030] : 0xb8503a) : mul(0x6c5f7c, 0.76 + 0.4 * patch(t / 3, z, 4)); });
      for (let r = 0; r < 6; r += 0.5) ring(cx, cy, r, h - 1, 6, (x, y, _, z) => put(x, y, z, 0xffd060, 0xff9a40, 0.4)); g.puff(cx, cy, h + 4, on ? 0xffb080 : 0xb8a8b8, 12, 0.6);
      for (let k = 0; k <= Math.min(3, n); k++) { const x = l.x + 3 + k * 8, y = l.y + l.d + 8; box(x, y, 4, 2, 0, 10 + (k % 2) * 3, stone(0x77709a)); g.glyph(x + 1, y + 3, 3, [['#.#', '.#.', '#.#'], ['##.', '#.#', '#..'], ['.#.', '###', '.#.'], ['#..', '##.', '#.#']][k]!, 0x9fecff, 0x58c8f0); }
      box(l.x + l.w + 8, l.y + 12, 3, 4, 0, 4, () => 0x6b4d60); box(l.x + l.w + 7, l.y + 10, 4, 8, 4, 3, () => 0x5a5e7a);
    },
    observatory: (l, n, on) => {
      const cx = l.x + 15, cy = l.y + 15, h = 22 + n * 5; box(l.x - 4, l.y - 4, 38, 38, 0, 5, rubble(0x9a9484));
      tube(cx, cy, 13, 5, h + 5, (u, z) => { const q = u % 13, f = (z - 9) % 13; return z > 9 && q < 5 && f > 0 && f < 9 - (q === 0 || q === 4 ? 1 : 0) && z < h ? (on ? [0xbfd0ff, 0x9ab8ff] : 0x3a4654) : stone(0xbab4a4)(u, z); }); tube(cx, cy, 15, h + 3, h + 7, () => 0xc4a35a);
      cone(cx, cy, 14, h + 6, 15, (u, k) => mul(u % 7 === 0 ? 0x34507e : 0x466a9c, 0.92 + 0.14 * noise(u, k)), 0.5);
      for (let k = 0; k < 26; k++) for (let a = -2.5; a <= 2.5; a += 0.5) for (const e of [0, 1, 2]) put(cx - 2 + k * 0.62 + a * 0.5, cy + 6 - k * 0.5 - a * 0.5, h + 15 + k * 0.7 + e - a * 0.6, k > 23 ? 0xe8d08a : k % 8 === 0 ? 0x8a6a2c : mul(0xc8a04a, 1 - (a + 2.5) * 0.07), 0, 30);
      for (let k = 0; k < n * 3; k++) { const t = (k * 360) / (n * 3); put(cx + Math.cos(t) * 14, cy + Math.sin(t) * 14, h + 8, 0xfff0b0, dusk ? 0xfff0b0 : 0, 3); }
      for (let k = 0; k < 4; k++) box(l.x + 10 - k, l.y + 34 + k * 2, 10 + k * 2, 2, 0, 5 - k, stone(0xa8a290));
    },
    summoningCircle: (l, n, on) => {
      const cx = l.x + 26, cy = l.y + 26, hue = on ? 0xd890ff : 0x9a6ad0;
      for (let r = 0; r < 24; r += 0.5) ring(cx, cy, r, 0, 1.4, (x, y, t) => { const line = Math.abs(r - 21) < 0.8 || Math.abs(r - 13) < 0.8, star = r < 21 && Math.abs(((t * 5) / 360 + r / 21) % 1) < 0.05; put(x, y, 0, line || star ? hue : mul(snow ? 0xb8b8bc : 0x8f8b7c, 0.86 + 0.24 * patch(x, y, 4)), (line || star) && (on || dusk) ? hue : 0, 0.2); });
      for (let k = 0; k < 7; k++) { const t = (k / 7) * Math.PI * 2 + 0.3, x = cx + Math.cos(t) * 23, y = cy + Math.sin(t) * 23, h = 15 + noise(k, 2) * 8 + n * 2; walls(x - 3, y - 2, 6, 4, 0, (a, b) => h - noise(a, b + k) * 2, (u, z) => (z > 5 && z < h - 5 && (u === 2 || (z % 4 === 0 && u > 1 && u < 5)) ? [hue, dusk || on ? hue : 0] : mul(0x86867c, 0.84 + 0.3 * patch(u + k * 9, z, 3)))); cover(x - 3, y - 2, 6, 4, () => h - 1, () => (snow ? 0xeaf0f2 : 0x7a8a58), 0, false); }
      if (on) { for (let k = 0; k < 40; k++) { const q = k / 40; put(cx + Math.sin(k) * 7 * (1 - q), cy, 4 + q * 34, k % 3 ? hue : 0xffffff, hue, 9); } g.puff(cx, cy, 8, 0xc890ff, 10, 0.7); }
      for (let a = 0; a < 4; a++) g.lantern(cx + [-10, 10, 10, -10][a]!, cy + [-10, -10, 10, 10][a]!, dusk || on, 3);
    },
    necroTower: (l, n, on) => {
      const cx = l.x + 14, cy = l.y + 14, h = 46 + n * 7, ghost = 0x9dff8a;
      for (let k = 0; k < 9; k++) g.rock(cx + Math.cos(k * 0.7) * 15, cy + Math.sin(k * 0.7) * 15, 3 + (k % 3), 0x6a6474);
      for (let z = 0; z < h; z++) { const lean = Math.sin(z / 17) * 2.2, r = 11 - z * 0.06 + (z > h - 9 ? 3 : 0); ring(cx + lean, cy - lean, r, z, 3.4, (x, y, t) => { if (x - cx - lean + y - cy + lean < -1) return; const u = Math.floor(t * 0.19), door = Math.abs(t - 90) < 22 && z < 14, w = Math.abs(((t + z * 2.2) % 70) - 35), win = z > 17 && z % 15 > 5 && z % 15 < 13 && w < (z % 15 > 10 ? 4 : 8); const lit = win && (on || dusk); put(x, y, z, lit ? ghost : mul(door ? 0x2a1c22 : win ? 0x2c3a34 : stone(DARK)(u, z), 0.84 + 0.2 * (Math.sin((t * Math.PI) / 180) - Math.cos((t * Math.PI) / 180))), lit ? ghost : 0); }); }
      cone(cx, cy, 14, h, 32, tiles(0x3f3550), 1.35, -6); for (const [a, b] of [[-11, 6], [0, 13], [10, 7]] as const) cone(cx + a, cy + b, 2.5, h - 3, 13, () => 0x4a4058, 1.2);
      for (let z = 0; z < 7; z++) for (let a = 0; a < 7; a++) { const s2 = ['.###...', '#####..', '#o#o#..', '#####..', '.###...', '.#.#...', '.......'][z]![a]!; if (s2 !== '.') put(cx - 3 + a, cy + 13, 24 - z, s2 === 'o' ? 0x22181e : 0xe6e0cc, 0, 4); }
      for (let k = 0; k < Math.min(8, 3 + n); k++) { const x = l.x - 10 + (k % 4) * 10, y = l.y + 40 + Math.floor(k / 4) * 10; for (let a = 0; a < 4; a++) for (let z = 0; z < 6; z++) if (z < 5 || a % 3) put(x + a, y, z + (a * (k % 3 - 1)) / 4, 0x7d7a84, 0, 1); }
      for (const [x, y] of [[l.x - 14, l.y + 26], [l.x + 36, l.y + 32]] as const) { for (let z = 0; z < 22; z++) { put(x + Math.sin(z / 5) * 1.5, y, z, 0x3f3436, 0, 1); put(x + 1 + Math.sin(z / 5) * 1.5, y, z, 0x2f2628, 0, 1); if (z > 9) for (const q of [-1, 1]) if ((z + (q > 0 ? 4 : 0)) % 8 < 1) for (let a = 0; a < 7; a++) put(x + a * q, y, z + a * 0.8, 0x3f3436, 0, 1); } }
      if (on) { g.puff(cx + 8, cy + 12, 6, 0x9dff8a, 12, 0.6); g.puff(cx - 12, cy + 10, 2, 0x9dff8a, 9, 0.5); }
    },
  };

  // --- Guarda: piedras hincadas unidas por un hilo de luz, en lugar de muralla ---
  g.pen.id = 0; const WARD = 0x7ff0dc;
  for (let a = 0; a <= S; a += 0.5) for (const [x, y] of [[a, 0], [0, a], [a, S], [S, a]] as const) { if (x === S && Math.abs(y - 110) < 13) continue; const w = Math.sin(a / 5) * 1.5; put(x + (x === a ? 0 : w), y + (x === a ? w : 0), 1, dusk ? WARD : 0xa8dccc, dusk ? WARD : 0, 0.1); if (noise(a * 2, x + y) > 0.93) put(x, y, 4 + noise(a, 7) * 14, WARD, dusk ? WARD : 0, 1); }
  for (let a = 24; a < S; a += 24) for (const [x, y, k] of [[a, 0, 0], [0, a, 1], [a, S, 2], [S, a, 3]] as const) { if (x === S && Math.abs(y - 110) < 18) continue; const h = 13 + noise(a, k) * 9, f = (p: number, q: number) => h - (p - x + 4) * 0.4 - noise(p, q + a) * 1.5; walls(x - 3, y - 3, 6, 5, 0, f, (u, z) => (u > 1 && u < 5 && z > 4 && z < h - 5 && (u === 3 || z % 4 === k) ? [WARD, dusk ? WARD : 0] : mul(mix(0x8f88a6, 0x5f8a70, patch(u + a, z + k * 9, 6) > 0.62 && !snow ? 0.55 : 0), 0.84 + 0.3 * patch(u + a, z, 3)))); cover(x - 3, y - 3, 6, 5, f, () => (snow ? 0xeaf0f8 : 0x7aa884), 0, false); }
  for (const [x, y, c] of [[0, 0, 0x8a7ae0], [S, 0, 0x58b8d8], [0, S, 0x58c8a8], [S, S, 0xd07ac8]] as const) { g.crystal(x, y, 46, 6, c, dusk ? c : 0); g.crystal(x + 9, y + 1, 24, 4, mul(c, 0.92), dusk ? c : 0); g.crystal(x - 3, y + 10, 18, 3.4, mul(c, 1.06), dusk ? c : 0); g.rock(x + 4, y + 9, 3.6, 0x8a829c); }
  moongate(S, 110, 14, 0xa8f8ea, 0.12);

  // --- Edificios, solares y obras ---
  for (const [id, l] of Object.entries(LOTS)) {
    const b = v.buildings[id] ?? { level: 0, works: false }; at(id as Place);
    if (b.level) MAKE[id]!(l, b.level, busy(id));
    else if (['observatory', 'necroTower', 'runeForge', 'summoningCircle'].includes(id)) {
      // Los avanzados empiezan como ruinas: dejan claro que ahí hubo algo.
      const c = id === 'necroTower' ? DARK : 0x948ca6; floor(l.x, l.y, l.w, l.d, (x, y) => mul(mix(snow ? 0xc0c4c4 : 0x8a8560, 0x7d7868, patch(x, y, 6)), 0.9 + 0.2 * noise(x, y)));
      const f = (x: number, y: number) => 3 + patch(x * 1.4, y * 1.4 + 7, 8) * 17; for (const [x, y, w, d] of [[l.x, l.y, l.w, 3], [l.x, l.y, 3, l.d], [l.x + l.w - 3, l.y, 3, l.d * 0.55], [l.x, l.y + l.d - 3, l.w * 0.45, 3]] as const) { walls(x, y, w, d, 0, f, rubble(c)); cover(x, y, w, d, f, (u, k) => mul(mix(c, MOSS, 0.4), 0.9 + 0.2 * noise(u, k)), 0); }
      for (let k = 0; k < 6; k++) g.rock(l.x + 6 + noise(k, l.x) * (l.w - 8), l.y + 8 + noise(l.y, k) * (l.d - 8), 2 + noise(k, 9) * 2, c); g.bush(l.x + l.w - 5, l.y + l.d - 6, 4, MOSS);
    } else {
      floor(l.x, l.y, l.w, l.d, (x, y) => mul(mix(snow ? 0xc8c4ba : 0x9f8656, snow ? 0xdfe3e4 : G1, patch(x, y, 7) > 0.55 ? 0.5 : 0), 0.88 + 0.2 * noise(x, y))); g.fence(l.x, l.y, l.x + l.w, l.y, 5, 0xb89a68); g.fence(l.x, l.y, l.x, l.y + l.d, 5, 0xa88a58);
      if (!b.works) { const x = l.x + l.w / 2, y = l.y + l.d / 2 + 2; post(x, y, 0, 9, 0x6b4d30); for (let a = -6; a < 7; a++) for (let z = 8; z < 15; z++) put(x + a, y + 1, z, Math.abs(a) === 6 || z === 8 || z === 14 ? 0x8a6440 : (z === 11 || z === 12) && Math.abs(a) < 4 && a % 2 ? 0x6b5133 : 0xd6bd88, 0, 2); g.rock(l.x + l.w - 5, l.y + 6, 3); g.rock(l.x + 5, l.y + l.d - 5, 2.4); g.bush(l.x + l.w - 7, l.y + l.d - 5, 2.6, G3); }
      g.fence(l.x + l.w, l.y, l.x + l.w, l.y + l.d, 5, 0xa88a58); g.fence(l.x, l.y + l.d, l.x + l.w, l.y + l.d, 5, 0xb89a68);
    }
    if (b.works) {
      const top = b.level ? 34 + b.level * 5 : 22, c = 0xc99a56; if (!b.level) { walls(l.x + 4, l.y + 4, l.w - 8, l.d - 8, 0, (x, y) => 5 + noise(x / 5, y / 5) * 9, stone(STONE)); }
      for (let a = 0; a <= l.w + 6; a += 9) post(l.x - 3 + a, l.y + l.d + 5, 0, top, c); for (let a = 0; a <= l.d + 6; a += 9) post(l.x + l.w + 5, l.y - 3 + a, 0, top, c);
      for (let z = 10; z < top; z += 11) for (let e = 0; e < 3; e++) { for (let a = 0; a <= l.w + 7; a++) put(l.x - 3 + a, l.y + l.d + 3 + e, z, a % 6 ? 0xdcb272 : 0xb08a50, 0, 2); for (let a = 0; a <= l.d + 7; a++) put(l.x + l.w + 3 + e, l.y - 3 + a, z, a % 6 ? 0xb98a49 : 0x94703c, 0, 2); }
      for (let k = 0; k < 4; k++) g.crate(l.x + l.w + 11, l.y + 2 + k * 7, 0, 4);
    }
  }

  // --- Plaza y detalles del recinto ---
  at('yard'); const [px, py] = PLAZA; tube(px, py, 13, 0, 5, stone(0xc0b8a2)); ring(px, py, 13, 5, 1, (x, y, _, z) => put(x, y, z, 0xd2cab4, 0, 0.5)); for (let r = 0; r < 12; r += 0.5) ring(px, py, r, 4, 2, (x, y, t, z) => put(x, y, z, noise(t / 9, r) > 0.82 ? 0xbfe6e6 : 0x4f97ad, 0, 0.5));
  tube(px, py, 3, 4, 13, stone(0xc8c0aa)); for (let r = 0; r < 7; r += 0.5) ring(px, py, r, 13, 4, (x, y, _, z) => put(x, y, z, r > 5.5 ? 0xd2cab4 : 0x6fb4c4, 0, 1)); ring(px, py, 6.5, 9, 14, (x, y, _, z) => { for (let k = 0; k < 4; k++) put(x, y, z + k, 0xcdeef0, 0, 1); });
  g.crystal(px, py, 24, 5, 0x78c0f0, dusk ? 0x9ad0ff : 0, 19); for (let k = 0; k < 5; k++) g.crystal(px + Math.cos(k * 1.257) * 11, py + Math.sin(k * 1.257) * 11, 7, 1.5, 0xb89af0, dusk ? 0xb89af0 : 0, 22 + (k % 2) * 5);
  for (const [x, y] of [[98, 108], [154, 108], [102, 146], [150, 142], [128, 56], [200, 116], [54, 100], [104, 200], [226, 100], [226, 122]] as const) g.lantern(x, y, dusk);
  for (const [x, y, s] of [[232, 226, 9], [218, 170, 8], [146, 218, 9], [50, 12, 7], [70, 98, 6], [232, 48, 7], [118, 210, 6]] as const) if (noise(x, y) > 0.7) mush(x, y, s * 1.6, s, CAPS[Math.floor(x) % 4]!); else g.oak(x, y, s, leaf(noise(y, x)));
  for (let k = 0; k < 34; k++) { const x = 12 + noise(k, 21) * 218, y = 12 + noise(k, 22) * 220; if (PATHS.every((q) => away(x, y, q) > q[4] + 3) && Math.hypot(x - px, y - py) > 34 && Object.values(LOTS).every((l) => x < l.x - 5 || y < l.y - 5 || x > l.x + l.w + 5 || y > l.y + l.d + 5)) g.bush(x, y, 2.4 + noise(k, 23) * 2.4, LEAF, k % 3 ? 0 : [0xe8a0b8, 0xf0e070, 0xf0f0f0][k % 9 / 3]!); }
  // Guijarros de luz al borde de las losas
  for (const [a, b, c, d, w] of PATHS) { const len = Math.hypot(c - a, d - b); for (let k = 6; k < len; k += 15) { const e = k % 2 ? 1 : -1, x = a + ((c - a) * k) / len - ((d - b) / len) * (w + 2) * e, y = b + ((d - b) * k) / len + ((c - a) / len) * (w + 2) * e; if (!onLand(x, y, 8) || Math.abs(x - wave(y) - 13) < 22) continue; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) put(x + i * 0.8, y - i * 0.8, 1 + j, dusk ? 0xffe8a0 : 0xe8dcb8, dusk ? 0xffd070 : 0, 0.6); } }
  // Puesto y carro junto a la plaza
  for (const [x, y] of [[190, 88], [204, 88], [190, 98], [204, 98]] as const) post(x, y, 0, 13, 0x6b4d30); if (!v.buildings.workshop?.works) { box(190, 92, 14, 5, 0, 6, planks(0xa87c4c)); cover(187, 85, 20, 17, (_, y) => 17 - (y - 85) * 0.35, (u) => (Math.floor(u / 3) % 2 ? 0xe6dcc0 : 0xb0504a), 2); for (let k = 0; k < 5; k++) ball(192 + k * 2.6, 95, 8, 1.6, [0xd87a3a, 0x8aa84a, 0xb84a3a, 0xd8b84a, 0x8a5a9a][k]!, 0.1); }

  // --- Fuera de la muralla ---
  at('forest'); for (let k = 0; k < 92; k++) { const x = -14 - noise(k, 1) * 190, y = 14 + noise(k, 2) * 224, l = LOTS.necroTower!; if ((x > l.x - 20 && x < l.x + l.w + 18 && y > l.y - 10 && y < l.y + l.d + 32) || !onLand(x, y, 9) || PATHS.some((q) => away(x, y, q) < q[4] + 5)) continue; const s = 9 + noise(k, 3) * 5; if (noise(k, 4) > 0.64) g.pine(x, y, s + 5, mul(FIR, 0.88 + 0.24 * noise(k, 5))); else if (noise(k, 4) > 0.4) mush(x, y, s * (1.3 + noise(k, 7)), s * 0.95, CAPS[k % 4]!); else g.oak(x, y, s, leaf(noise(k, 6))); }
  if (!snow) for (let k = 0; k < 14; k++) { const x = -8 - noise(k, 31) * 80, y = 30 + noise(k, 32) * 190; post(x, y, 0, 2, 0xe8e0cb); ball(x, y, 3, 2, 0xc0402f, 0); put(x + 1, y, 4, 0xffffff, 0, 3); }
  for (let k = 0; k < 5; k++) for (let a = 0; a < 9; a++) ball(-12 + a, 108 + k * 3.4 - (k > 2 ? 8 : 0), 2 + (k > 2 ? 3.4 : 0), 1.9, a === 8 ? 0xd8b078 : 0x7a5836, 0.2);
  g.pen.id = 0;
  for (let k = 0; k < 150; k++) { const x = -60 + noise(k, 11) * 470, y = -150 + noise(k, 12) * 560; if (!onLand(x, y, 12) || Math.hypot(x - 402, y - 102) < 32 || (x > -12 && x < S + 14 && y > -12 && y < S + 14) || Math.abs(x - wave(y) - 13) < 26 || PATHS.some((q) => away(x, y, q) < q[4] + 8) || (x > 104 && x < 300 && y < -4 && y > -130) || (x > 30 && x < 238 && y > 256 && y < 356) || (x > 330 && x < 412 && y > 168 && y < 256) || (x > 244 && x < 290 && y > 164 && y < 214) || (x < -6 && y > 10 && y < 236)) continue; const q = noise(k, 13); if (q > 0.78) g.pine(x, y, 13, FIR); else if (q > 0.62) mush(x, y, 12 + noise(k, 14) * 9, 10, CAPS[k % 4]!); else if (q > 0.36) g.oak(x, y, 9 + noise(k, 14) * 3, leaf(noise(k, 15))); else if (q > 0.29) { g.crystal(x, y, 18, 3.4, CAPS[3]!, dusk ? 0x60c0d8 : 0); g.crystal(x + 5, y + 2, 11, 2.4, 0x9a80e0, dusk ? 0x9a80e0 : 0); } else if (q > 0.2) { g.rock(x, y, 5); g.rock(x + 6, y - 2, 3.4); g.bush(x - 3, y + 4, 3, G3); } else { g.bush(x, y, 4.5, LEAF, 0xe8d860); g.bush(x + 5, y - 3, 3.4, mul(LEAF, 0.9)); g.bush(x + 1, y + 5, 3, G3, 0xd9a0c0); } }
  // Cantera: riscos en terrazas, bocamina, raíles y vetas de cristal
  at('mine'); const cliff: Tex = (u, z) => mul(noise(u / 9, z / 7) > 0.5 ? 0x9a8fb0 : 0x857a9c, 0.78 + 0.34 * patch(u, z * 1.4, 4) + (z % 11 < 1 ? -0.16 : 0));
  for (const [x, y, w, d, h] of [[182, -98, 58, 34, 50], [172, -84, 40, 28, 33], [226, -78, 28, 22, 24], [160, -66, 30, 22, 19]] as const) { const f = (a: number, b: number) => h - patch(a, b, 13) * 9; walls(x, y, w, d, 0, f, cliff); cover(x, y, w, d, f, (u, k) => mul(mix(G1, 0x8d85a0, patch(u, k, 9) > 0.62 ? 0.6 : 0), 0.9 + 0.2 * noise(u, k)), 1); }
  for (let a = -9; a <= 9; a++) for (let z = 0; z < 19 - Math.abs(a) / 3; z++) put(212 + a, -55, z, Math.abs(a) > 6 || z > 14 ? (z % 4 === 0 ? 0x6b4d30 : 0x92693f) : 0x1f1a1c, 0, 4); g.lantern(224, -52, dusk, 12);
  for (let y = -54; y < -14; y++) { put(208, y, 0, 0x6a6a6e, 0, 1); put(216, y, 0, 0x6a6a6e, 0, 1); if (y % 5 === 0) for (let a = -2; a < 11; a++) put(207 + a, y, 0, 0x5b4028, 0, 0.6); } box(208, -34, 8, 11, 2, 7, planks(0x7a5836)); for (let k = 0; k < 6; k++) ball(210 + (k % 2) * 4, -32 + k * 1.6, 10, 2.6, k % 3 ? 0x8d8b80 : 0x7fd0e0, 0.3);
  for (const [x, y, q] of [[190, -46, 1], [196, -42, 0.6], [240, -48, 0.8], [246, -44, 1.1], [184, -38, 0.6]] as const) g.crystal(x, y, 17 * q, 3.6 * q, 0x5ab8d8, dusk ? 0x70d8f0 : 0);
  for (let k = 0; k < 9; k++) g.rock(172 + noise(k, 41) * 96, -34 + noise(k, 42) * 18, 2.5 + noise(k, 43) * 3);
  at('yard'); g.pen.id = 0; moongate(402, 102, 17, 0xc89aff, dusk ? 0.6 : 0.42);
  // Puente de piedra, juncos y barca
  at('river'); const deck = (x: number) => 1 + 9 * Math.sin((Math.PI * Math.max(0, Math.min(58, x - 286))) / 58);
  g.pen.id = 0; for (let x = 286; x <= 344; x += 0.5) { for (let y = 94; y <= 112; y += 0.5) put(x, y, deck(x), g.white(stone(0xb8b0c8)(Math.floor(x), Math.floor(y)), x, y, 0.5), 0, 0.4); for (const y of [94, 113]) for (let z = -4; z < deck(x) + 5; z++) { const e = Math.abs(x - 315) / 15; if (z < 6 * Math.sqrt(Math.max(0, 1 - e * e)) + 0.5 && y === 113) { if (e < 1) continue; } if (z >= 0 || e < 1.4) put(x, y, z, stone(0xa59cb8)(Math.floor(x), z + 9), 0, 0.5); } }
  at('river'); for (let k = 0; k < 26; k++) { const y = -10 + k * 14, x = wave(y) + (k % 2 ? -2 : 27); if (Math.abs(y - 103) < 18 || !onLand(x, y, 6)) continue; for (let j = 0; j < 4; j++) for (let z = 0; z < 6 + j * 1.5; z++) put(x + j * 1.5, y - j, z, z > 5 + j ? 0x7a5230 : snow ? 0xa8b09a : 0x6f8a42, 0, 1); }
  { const x = 312, y = 40; for (let a = -9; a <= 9; a++) for (let b = -3; b <= 3; b++) { const e = 1 - (a / 10) ** 2; if (Math.abs(b) <= 3.4 * e) { const rim = Math.abs(b) > 2.6 * e || Math.abs(a) > 8; for (let z = 0; z < (rim ? 4 : 1); z++) put(x + b, y + a, z, rim ? (z === 3 ? 0xb58a53 : 0x7d5530) : 0x5b4028, 0, 1.5); } } for (let a = 0; a < 14; a++) put(x + 4 + a * 0.5, y - 2, 3 + a * 0.6, 0xa87c4c, 0, 4); }
  // Huerto
  at('garden'); const crops: Record<string, number> = { cereal: 0xd2b048, vegetable: 0x6fa845, legume: 0x86b058, herbs: 0x7f9f5f, ripe: 0xe0a63a };
  v.plots.forEach((p, k) => { const x = 52 + (k % 3) * 34, y = 288 + Math.floor(k / 3) * 28; floor(x, y, 28, 22, (a, b) => mul((b - y) % 5 < 2 ? 0x5e4028 : 0x7d5836, 0.88 + 0.24 * noise(a, b))); for (let q = 3; q < 22; q += 5) for (let a = 2; a < 27; a += p === 'cereal' || p === 'ripe' ? 1.5 : 4) { if (!p) continue; const c = crops[p] ?? 0x6fa845; if (p === 'cereal' || p === 'ripe') for (let z = 0; z < 8 + noise(a, q) * 3; z++) put(x + a, y + q, z, mul(c, z > 6 ? 1.15 : 0.8), 0, 0.5); else g.bush(x + a, y + q, 2.3, c, p === 'herbs' ? 0xb58ae0 : p === 'legume' ? 0xf0f0e0 : 0xd84a3a); } g.fence(x - 1, y - 1, x + 29, y - 1, 4); g.fence(x - 1, y - 1, x - 1, y + 23, 4); });
  { const x = 160, y = 312; if (v.plots.length) { post(40, 300, 0, 17, 0x6b4d30); for (let a = -6; a <= 6; a++) put(40 + a, 300, 12, 0x6b4d30, 0, 1); for (let z = 6; z < 13; z++) for (let a = -3; a <= 3; a++) put(40 + a, 300, z, 0x8a4a5a, 0, 1); ball(40, 300, 16, 3, 0xe0c890, 0.1); cone(40, 300, 5, 18, 9, () => 0x4a3a6a, 1.1, 3); } cone(x, y, 8, 0, 15, thatch(0xd8b050), 0.65); cone(x + 13, y + 6, 6, 0, 11, thatch(0xcfa548), 0.65); }

  // --- Islotes sueltos y, de noche, estrellas ---
  g.pen.id = 0; for (const [ix, iy, r, k] of [[38, 60, 17, 0], [644, 62, 14, 1], [40, 432, 13, 2], [634, 440, 18, 3]] as const) {
    for (let a = -r; a <= r; a++) { const q = 1 - (a / r) ** 2, d = q * (r * 0.9 + noise(a / 3, k) * r * 0.9), t = Math.sqrt(q) * r * 0.32; for (let b = -t; b < t + d; b++) g.dot(ix + a, Math.floor(iy + b), -5e5 + b, b < t ? mul(b < t - 2 ? G1 : G3, 0.92 + 0.16 * noise(a, b + 50)) : mul(mix(0x8a7aa0, 0x4d4470, (b - t) / (d + 1)), 0.8 + 0.3 * noise(a / 2, b / 3)), 0, 3); }
    const x = (ix - OX + 2 * (iy - OY)) / 2, y = (2 * (iy - OY) - ix + OX) / 2; if (k === 0) { mush(x, y, 14, 10, CAPS[1]!); mush(x + 7, y + 3, 7, 5, CAPS[0]!); } else if (k === 1) g.oak(x, y, 9, leaf(0.2)); else if (k === 2) { g.crystal(x, y, 18, 4, 0x8a7ae0, dusk ? 0x8a7ae0 : 0); g.crystal(x + 5, y, 10, 2.5, 0x58b8d8, dusk ? 0x58b8d8 : 0); } else { g.pine(x - 4, y + 3, 11, FIR); g.oak(x + 5, y - 3, 7, leaf(0.8)); }
  }
  if (v.slot === 3) for (let i = 0; i < W * H; i++) if (g.flat[i] === 3 && g.depth[i] === -1e6 && !g.places[i] && noise(i % W, Math.floor(i / W) + 900) > 0.9965) g.dot(i % W, Math.floor(i / W), 0, 0xf4f0ff, 0x9098d0, 3);

  // --- Gente: un mago de sombrero picudo por persona, con su túnica ---
  const MAGE = ['....k....', '...kak...', '..kabk...', '..kabbk..', '.kaabbbk.', 'kaabbbbbk', '.kssssk..', '.kseesk..', '.kaabck..', 'kaabbcck.', 'kaabbcck.', 'ksabbcsk.', '.kabbck..', '.kabbcck.', '.kaabbck.', '..kkkkk..'];
  for (const p of PLACES) (v.people[p] ?? []).forEach((m, k) => {
    at(p); const [x0, y0] = SPOTS[p], x = x0 + (k % 4) * 11 - Math.floor(k / 4) * 2, y = y0 + Math.floor(k / 4) * 10 - (k % 4) * 2, [sx, sy] = project(x, y), c = m.cloth.map((q) => parseInt(q, 16));
    for (let a = -4; a < 7; a++) for (let b = -1; b < 2; b++) if (Math.abs(a - 1) + Math.abs(b) * 2 < 6) { const i = (Math.floor(sy) + b) * W + Math.floor(sx) + a; if (g.flat[i] === 2) g.color[i] = mul(g.color[i]!, 0.7); }
    MAGE.forEach((row, j) => [...row].forEach((q, i) => { if (q !== '.') g.dot(Math.floor(sx) - 4 + i, Math.floor(sy) - 14 + j, x + y + 9, q === 'a' ? c[2]! : q === 'b' ? c[1]! : q === 'c' ? c[0]! : q === 's' ? parseInt(m.skin, 16) : q === 'e' ? 0x2a1c22 : mul(c[0]!, 0.45), 0, 1); }));
  });
  return { rgba: g.finish(v.slot), places: g.places };
}
