/** Plano del enclave: un peñasco sobre un valle con niebla. Función pura: el mismo estado da siempre el mismo dibujo. */
import { SITES } from '../../engine/data.ts';
import { H, LAMP, OX, OY, W, brick, mix, mul, noise, patch, planks, project, rubble, scene, stone, thatch as straw, tiles as slates, timber, type Tex } from './iso.ts';
export { H, W, project };

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type View = {
  slot: number; season: Season;
  buildings: Record<string, { level: number; works: boolean; /** Adorno y color del tejado (RRGGBB). */ ornament?: string; roof?: string }>;
  /** Parcela de cada edificio construido o en obras. */
  sites: Record<string, number>;
  plots: string[]; graves: number;
  /** Colores de túnica (oscuro, medio, claro) y piel de quienes están en cada lugar. */
  people: Record<string, { cloth: string[]; skin: string }[]>;
};
/** Todo lo que se puede tocar. El índice + 1 es su número en la capa de lugares; las parcelas libres van desde FREE. */
export const PLACES = ['tower', 'library', 'dormitory', 'laboratory', 'infirmary', 'workshop', 'hearth', 'meditationHall', 'refectory', 'kitchen', 'warehouse', 'mill', 'granary', 'stoneGarden', 'cellar', 'pens', 'mausoleum', 'runeForge', 'observatory', 'summoningCircle', 'necroTower', 'apprenticeHall', 'classroom', 'weavery', 'stable', 'guesthouse', 'council', 'garden', 'forest', 'river', 'mine', 'yard'] as const;
export type Place = (typeof PLACES)[number];
export const FREE = 100;
export type Lot = { x: number; y: number; w: number; d: number; h: number };
const S = 288, PLAZA = [144, 144, 23] as const, ROAD = 171;
/** Planta de cada edificio y altura aproximada (para colocar su rótulo). Cabe en cualquier parcela. */
export const SIZE: Record<string, [number, number, number]> = {
  tower: [42, 42, 60], library: [44, 30, 34], laboratory: [30, 30, 34], runeForge: [32, 26, 24], dormitory: [28, 42, 32], infirmary: [26, 32, 28], hearth: [24, 24, 24], meditationHall: [34, 34, 30], refectory: [26, 36, 24], kitchen: [28, 24, 22], granary: [24, 24, 24],
  warehouse: [38, 26, 22], workshop: [28, 26, 26], stoneGarden: [40, 34, 0], cellar: [28, 22, 8], mausoleum: [28, 24, 20], pens: [46, 38, 0], mill: [22, 22, 34], necroTower: [28, 28, 44], observatory: [30, 30, 30], summoningCircle: [44, 44, 0],
  apprenticeHall: [40, 26, 30], classroom: [28, 40, 32], weavery: [32, 24, 22], stable: [40, 28, 24], guesthouse: [30, 34, 32], council: [38, 38, 36],
};
export const lotAt = (id: string, site: number): Lot => { const [w, d, h] = SIZE[id]!, p = SITES[site]!; return { x: p.x - w / 2, y: p.y - d / 2, w, d, h }; };
/** Lugares de fuera: dónde está su gente. */
const OUT: Partial<Record<Place, [number, number]>> = { garden: [80, 366], forest: [-34, 100], river: [326, 90], mine: [214, -20], yard: [128, 178] };
/** Dónde se colocan las personas de cada lugar; null si aún no existe. */
export const spotOf = (p: Place, sites: Record<string, number>): [number, number] | null => { const at = sites[p]; if (at === undefined) return OUT[p] ?? null; const l = lotAt(p, at); return p === 'stoneGarden' || p === 'pens' ? [l.x + 8, l.y + 22] : p === 'summoningCircle' ? [l.x + 34, l.y + 18] : [l.x + 6, l.y + l.d + 8]; };

const STONE = 0xaaa492, WARM = 0xc4ad86, BRICK = 0xa9705a, PLASTER = 0xdacdaa, WOOD = 0x9a7248, SLATE = 0x4f6d8a, MOSS = 0x64804a, TILE = 0xa84c36, PLUM = 0x64506f, TEAL = 0x4a7a76, STRAW = 0xc09a4e, DARK = 0x57506a, ARC = 0x7fc4f0;
/** Caminos: el principal cruza la puerta y el puente; los demás corren entre parcelas. */
const PATHS = [[63, ROAD, 446, ROAD, 6], [144, 144, 144, ROAD, 6], [63, 14, 63, 272, 3], [117, 63, 117, 272, 3], [171, 18, 171, 225, 3], [225, 14, 225, 272, 3], [63, 63, 268, 63, 3], [63, 117, 268, 117, 3], [18, 225, 268, 225, 3], [63, ROAD, -28, 190, 4], [171, 20, 164, -24, 4], [225, 20, 232, -14, 4], [117, 268, 112, 300, 4], [225, 268, 238, 314, 4], [18, 117, 63, 117, 3]] as const;
const away = (x: number, y: number, [a, b, c, d]: readonly number[]): number => { const p = c! - a!, q = d! - b!, t = Math.max(0, Math.min(1, ((x - a!) * p + (y - b!) * q) / (p * p + q * q))); const e = x - a! - p * t, f = y - b! - q * t; return Math.sqrt(e * e + f * f); };
const onPath = (x: number, y: number, m: number): boolean => PATHS.some((q) => away(x, y, q) < q[4] + m);
/** ¿Está dentro de alguna parcela, con un margen? */
const onSite = (x: number, y: number, m: number): boolean => SITES.some((p) => Math.abs(x - p.x) < 23 + m && Math.abs(y - p.y) < 23 + m);

/** El terreno solo depende de la estación: se calcula una vez. */
const GROUND = new Map<Season, { color: Uint32Array; places: Uint8Array; depth: Float32Array }>();

/** Borde del peñasco en cada columna de la pantalla: arriba, abajo y altura del risco. */
const EDGE = Array.from({ length: W }, (_, sx) => {
  const q = Math.abs(sx - OX) / 377; if (q >= 1) return [0, 0, 0] as const;
  const h = 222 * (1 - q ** 3.2) ** (1 / 3.2);
  return [254 - h + (patch(sx, 3, 17) - 0.5) * 12, 254 + h + (patch(sx, 9, 13) - 0.5) * 12, 34 + (1 - q * q) * 76 + patch(sx, 1, 34) * 44 - patch(sx, 8, 9) * 14] as const;
});
/** ¿Hay suelo ahí, con cierto margen hasta el precipicio? */
const onLand = (x: number, y: number, m = 0): boolean => { const [sx, sy] = project(x, y), e = EDGE[Math.floor(sx)], l = EDGE[Math.floor(sx - m)], r = EDGE[Math.floor(sx + m)]; return !!e && !!l && !!r && e[1] > 0 && sy > Math.max(e[0], l[0], r[0]) + m / 2 && sy < Math.min(e[1], l[1] || 0, r[1] || 0) - m / 2; };

export function draw(v: View): { rgba: Uint8ClampedArray<ArrayBuffer>; places: Uint8Array } {
  const snow = v.season === 'winter', g = scene(snow), { put, walls, cover, tube, cone, ball, box, post, floor, ring } = g;
  const at = (p: Place) => { g.pen.id = PLACES.indexOf(p) + 1; }, busy = (p: string) => (v.people[p]?.length ?? 0) > 0, dusk = v.slot !== 1;
  const LEAVES = { spring: [0x5d8f3c, 0x78a048, 0x4c7f42], summer: [0x4a7a3a, 0x5d8a3c, 0x3c6b3a], autumn: [0xb8742f, 0xa4502c, 0xc29a3c], winter: [0x7a7a66, 0x8a8570, 0x6c6f60] }[v.season], leaf = (k: number) => mul(LEAVES[Math.floor(k * 2.999)]!, 0.88 + 0.2 * k), LEAF = LEAVES[0]!, FIR = { spring: 0x3d6e45, summer: 0x37653f, autumn: 0x4a6a3c, winter: 0x4a6a58 }[v.season];
  const [G1, G2, G3] = { spring: [0x6f8f45, 0x86a352, 0x597a3b], summer: [0x7d8b43, 0x969a4c, 0x647839], autumn: [0x8f8249, 0xa38e4c, 0x73713f], winter: [0xd3dadb, 0xe3e9ea, 0xb9c4c6] }[v.season] as [number, number, number];
  const MIST = snow ? 0xc9d2d8 : 0xb4c2c4, PINES = snow ? 0x7f959c : 0x3f625c;

  // --- Suelo ---
  const wave = (y: number) => 343 + Math.sin(y / 26) * 7 + Math.sin(y / 9) * 1.5;
  const cached = GROUND.get(v.season);
  if (cached) { g.color.set(cached.color); g.places.set(cached.places); g.depth.set(cached.depth); g.flat.fill(2); for (let i = 0; i < W * H; i++) if (cached.depth[i] === -1e6) g.flat[i] = 3; }
  else for (let sy = 0; sy < H; sy++) for (let sx = 0; sx < W; sx++) {
    const a = sx - OX, b = 2 * (sy - OY), x = (a + b) / 2, y = (b - a) / 2, [top, low, thick] = EDGE[sx]!, n = noise(sx, sy), m = noise(sx / 2, sy), i = sy * W + sx, big = patch(x, y, 26), mid = patch(x + 90, y, 9);
    if (sy < top || sy >= low) {
      // Sierras con pinares que se pierden en la niebla; delante, el risco y la cascada.
      let q = MIST, own = 0;
      for (let k = 7; k >= 0; k--) { const crest = -30 + k * 78 + patch(sx + k * 170, k, 95) * 90 + patch(sx + k * 40, k, 21) * 16 + noise(sx / 2, k) * 5 * (k > 1 ? 1 : 0.3), under = sy - crest; if (under < 0) continue; q = mix(mix(MIST, PINES, 0.12 + k * 0.085), MIST, Math.min(1, under / 88 + patch(sx + k * 60, sy * 2, 40) * 0.3)); if (under < 40 && k > 1 && noise(sx / 2, sy / 3) > 0.7) q = mul(q, 0.95); break; }
      const under = low > 0 && sy >= low ? sy - low : -1;
      if (under >= 0 && under < thick) {
        const k = under / thick, X = sx + (patch(sx, sy, 18) - 0.5) * 16, face = patch(X, sy / 7, 8), crag = 0.62 + 0.5 * face + 0.16 * patch(X * 2, sy / 3, 4) + (Math.abs(patch(X, sy / 9, 13) - 0.5) < 0.035 ? -0.26 : 0) + (face > 0.7 && noise(sx / 3, sy / 2) > 0.5 ? 0.08 : 0);
        q = under < 4 + m * 3 ? mul(G3, 0.8) : mix(mul(patch(sx / 2.2, sy, 7) > 0.74 && k < 0.6 ? (snow ? 0xd5dcde : mix(0x7d796c, G3, 0.6)) : mix(0x8b8576, 0x5f5e5c, k), crag), MIST, k ** 2.2);
        if (sx > OX - 29 && sx < OX + 26) { const s2 = patch(sx * 2.4, sy / 5, 4); q = mix(under < 2 || s2 > 0.62 ? 0xe0ecec : s2 > 0.4 ? 0x9cbcc4 : 0x6f98a6, MIST, k ** 1.6); own = PLACES.indexOf('river') + 1; }
      }
      g.color[i] = q; g.places[i] = own; g.depth[i] = -1e6; g.flat[i] = 3; continue;
    }
    let c = mix(mix(G1, G2, Math.min(1, Math.max(0, big * 1.6 - 0.4))), G3, mid > 0.62 ? 0.55 : 0), p = 0;
    if (m > 0.93) c = mul(c, 1.13); else if (m < 0.1) c = mul(c, 0.86);
    if (!snow && n > 0.9985) c = [0xe8dfc0, 0xe8c84a, 0xc9b0d0][Math.floor(noise(sx, 5) * 3)]!;
    const inside = x >= 0 && y >= 0 && x < S && y < S;
    let near = 99; for (const q of PATHS) near = Math.min(near, away(x, y, q) - q[4] + (patch(x, y, 5) - 0.5) * 4);
    if (near < 1.5) { const edge = near > -0.5 ? 0.35 : 0; c = mix(mul(snow ? 0xb9b6ae : 0xa8946c, 0.86 + 0.16 * mid + (m > 0.9 ? 0.1 : m < 0.08 ? -0.16 : 0)), c, edge); }
    const r = Math.hypot(x - PLAZA[0], y - PLAZA[1]);
    if (r < PLAZA[2] + mid * 3) { const k = Math.floor(r / 5), t = Math.floor(((Math.atan2(y - PLAZA[1], x - PLAZA[0]) + Math.PI) * (k + 0.5) * 5) / 6); c = r % 5 < 0.9 || noise(t, k) < 0.06 ? 0x7f7868 : mul(k === 4 ? 0x8f9a98 : snow ? 0xc8c8c0 : 0xb5ab94, 0.86 + 0.24 * noise(t * 3, k * 7)); }
    const e = x - wave(y);
    if (e > -5 && e < 31) { c = mul(0x8a7f64, 0.85 + 0.3 * m); if (e > -1 && e < 27) c = mul(0x5c5748, 0.9 + 0.2 * m); }
    if (e > 1.5 && e < 24.5) { const f = patch(x * 3, y / 2.2, 5); c = e < 3.5 || f > 0.78 ? 0x93b7ba : mix(0x4f8595, 0x3a6a80, Math.min(1, Math.abs(e - 13) < 7 ? 0.8 : 0.2) * (0.6 + f * 0.5)); p = PLACES.indexOf('river') + 1; }
    if (inside) p = PLACES.indexOf('yard') + 1;
    else if (x < -6 && y > 8 && y < 284) p = PLACES.indexOf('forest') + 1;
    else if (y < -6 && x > 176 && x < 318) p = PLACES.indexOf('mine') + 1;
    g.color[i] = c; g.places[i] = p; g.depth[i] = x + y - 0.6; g.flat[i] = 2;
  }
  if (!cached) GROUND.set(v.season, { color: g.color.slice(), places: g.places.slice(), depth: g.depth.slice() });

  // --- Paredes con puertas y ventanas ---
  type Win = 'rect' | 'arch' | 'glass' | 'none';
  const wall = (tex: Tex, w: number, d: number, h: number, on: boolean, win: Win = 'rect', gap = 13, door: 0 | 1 | -1 = 0, lit = LAMP) => (u: number, z: number, side: 0 | 1): number | [number, number] => {
    const len = side ? d : w, a = Math.abs(u - len / 2);
    if (side === door && z < 14 && a < 5) { const top = 13 - (a > 3 ? 2 : 0); if (z < top) return a >= 4 || z >= top - 1 ? 0x8c8271 : u % 2 ? 0x5e3f26 : a < 1 && z === 6 ? 0xd2b052 : 0x51351f; }
    if (win === 'none' || z > h - 3) return tex(u, z);
    const count = Math.max(1, Math.floor((len - 3) / gap)), step = len / count, k = Math.floor(u / step), q = u - Math.round((k + 0.5) * step), story = Math.floor((z - 6) / 15), f = (z - 6) % 15, tall = win === 'rect' ? 7 : 9;
    if (z < 6 || k >= count || story * 15 + 6 + tall > h - 1 || (side === door && story === 0 && Math.abs((k + 0.5) * step - len / 2) < 8)) return tex(u, z);
    const half = win === 'rect' ? 2 : f > 6 ? 1 : 2, frame = Math.abs(q) <= half + 1 && f <= tall;
    if (Math.abs(q) <= half && f < tall && f > 0) {
      if (win === 'rect' && (q === 0 || f === 4)) return on ? 0xa87b3c : 0x4d3a2c;
      const glass = win === 'glass' ? [0x5a78b8, 0xb85a6a, 0x5aa88a, 0xc89a48][Math.floor(noise(u, Math.floor(z / 2)) * 4)]! : 0x3a4654;
      return on ? [win === 'glass' ? mix(glass, lit, 0.45) : lit, lit] : f === tall - 2 ? mul(glass, 1.4) : glass;
    }
    if (win === 'rect' && Math.abs(q) <= 4 && Math.abs(q) > 2 && f > 0 && f < tall) return z % 2 ? 0x6c7d5a : 0x5b6c4b;
    return frame ? mul(win === 'rect' ? 0x7d6248 : 0xcfc5ab, f === 0 ? 0.8 : 1) : tex(u, z);
  };
  /** Tejado a dos aguas; `turn` pone la cumbrera a lo largo de y. */
  const gable = (l: Lot, h: number, k: number, turn = false) => { const m = turn ? l.x + l.w / 2 : l.y + l.d / 2, half = (turn ? l.w : l.d) / 2; return (x: number, y: number) => h + (half - Math.abs((turn ? x : y) - m)) * k; };
  const hip = (l: Lot, h: number, k: number) => (x: number, y: number) => h + Math.min(l.w / 2 - Math.abs(x - l.x - l.w / 2), l.d / 2 - Math.abs(y - l.y - l.d / 2)) * k;
  const house = (l: Lot, h: number, f: (x: number, y: number) => number, w: ReturnType<typeof wall>, roof: Tex, over = 3) => { walls(l.x, l.y, l.w, l.d, 0, (x, y) => Math.max(h, f(x, y)), w); cover(l.x - over, l.y - over, l.w + over * 2, l.d + over * 2, f, roof); };
  const chimney = (x: number, y: number, z0: number, z1: number, c: number, on: boolean, s = 5) => { box(x, y, s, s, z0, z1 - z0, rubble(c)); box(x - 1, y - 1, s + 2, s + 2, z1, 2, stone(mul(c, 0.9))); if (on) g.puff(x + 2, y + 2, z1 + 4, 0xdedcd2, 12); };
  /** Anexo de una planta, para que los edificios crezcan también a lo ancho. */
  const wing = (x: number, y: number, w: number, d: number, h: number, tex: Tex, roof: Tex, on: boolean, turn = false) => { const l = { x, y, w, d, h }; house(l, h, gable(l, h, 0.8, turn), wall(tex, w, d, h, on, 'rect', 11, -1), roof, 2); };

  /** Color elegido para el tejado que se está dibujando; un tejado pintado es siempre de teja. El heno no se pinta. */
  let paint: number | null = null;
  const tiles = (c: number, m = 0): Tex => slates(paint ?? c, m), thatch = (c: number, m = 0): Tex => (paint === null || c === 0xd8b050 ? straw(c, m) : slates(mul(paint, c === STRAW ? 1 : 0.94), m / 2));
  type Make = (l: Lot, n: number, on: boolean) => void;
  const MAKE: Record<string, Make> = {
    tower: (l, n, on) => {
      const cx = l.x + 21, cy = l.y + 19, top = 64 + n * 4, base = { ...l, y: l.y + 4, d: l.d - 6 };
      house(base, 24, gable(base, 24, 0.75), wall(stone(STONE), base.w, base.d, 24, on, 'arch', 12), tiles(SLATE, 0.35));
      for (let k = 0; k < 4; k++) box(l.x + 3 + k * 12, l.y + l.d - 1, 2, 3, 0, 16, stone(0x9c9684));
      tube(cx, cy, 12, 20, top, (u, z) => { const q = u % 19, f = z % 17; if (z < top - 6 && Math.abs(q - 9) < 3 && f > 4 && f < 13 - (Math.abs(q - 9) > 1 ? 1 : 0)) return on ? [LAMP, LAMP] : 0x3a4654; return z % 17 === 0 ? 0x8f8876 : stone(STONE)(u, z); });
      tube(cx, cy, 15, top - 6, top + 4, (u, z) => (z < top - 3 && u % 5 < 2 ? 0x5e574a : z > top && u % 6 < 2 ? 0x77705f : stone(0xb5ae9b)(u, z)));
      // Runas en el fuste y, arriba, cuatro gárgolas que vigilan a los de abajo.
      for (let a = 0; a < 4; a++) g.glyph(cx + 5 + a * 4 - (a > 1 ? 1 : 0), cy + 12 - a * 3, top - 17 - a, [['#.#', '.#.', '#.#'], ['##.', '#.#', '#..'], ['.#.', '###', '.#.'], ['#..', '##.', '#.#']][a]!, ARC, dusk ? ARC : 0, 3);
      for (const [a, b] of [[-9, 14], [3, 16], [14, 3], [15, -8]] as const) { ball(cx + a, cy + b, top + 1, 2, 0x7d7768, 0.3); ball(cx + a, cy + b + 1, top + 3.5, 1.3, 0x8c8676, 0.3); }
      cone(cx, cy, 14, top + 3, 30, tiles(SLATE), 1.15);
      ball(cx, cy, top + 33, 2, 0xe0a63a, 0); const [mx, my] = project(cx, cy, top + 40); for (let a = -5; a < 6; a++) for (let z = -5; z < 6; z++) if (a * a + z * z < 30 && (a - 2.5) ** 2 + (z + 1.5) ** 2 > 16) g.dot(Math.floor(mx) + a, Math.floor(my) + z, cx + cy + 40, 0xf0c04a, dusk ? 0xf0c04a : 0, 1);
      const side: [number, number][] = [[l.x + l.w, l.y + l.d - 4], [l.x + l.w, l.y + 6], [l.x + 2, l.y + l.d - 2]];
      for (let k = 0; k < Math.min(3, n); k++) { const [x, y] = side[k]!, h = 30 + n * 5 - k * 3; tube(x, y, 6, 0, h, (u, z) => (z > 14 && z % 14 > 8 && u % 11 < 2 ? (on ? [LAMP, LAMP] : 0x3a4654) : stone(0xa29c8a)(u, z))); cone(x, y, 8, h, 17, tiles(PLUM), 1.1); }
    },
    library: (l, n, on) => {
      const h = 24 + n * 5, f = gable(l, h, 0.95); house(l, h, f, wall(stone(WARM), l.w, l.d, h, on, 'glass', 11), tiles(PLUM, 0.2));
      for (let k = 0; k < 5; k++) box(l.x - 1 + k * 11, l.y + l.d, 2, 3, 0, h - 6, stone(0xb8a27e));
      for (let k = 0; k < 2; k++) { const d = { x: l.x + 8 + k * 21, y: l.y + l.d - 9, w: 9, d: 10, h: 0 }; walls(d.x, d.y, 9, 10, h, (x) => h + 9 - Math.abs(x - d.x - 4.5) * 0.9, (u, z, s) => (!s && Math.abs(u - 4.5) < 2.5 && z > h + 1 && z < h + 7 ? (on ? [LAMP, LAMP] : 0x3a4654) : stone(WARM)(u, z))); cover(d.x - 1, d.y - 4, 11, 15, gable({ ...d }, h + 5, 0.9, true), tiles(PLUM)); }
      const ry = l.y + l.d / 2; for (let a = -5; a <= 5; a++) for (let z = -5; z <= 5; z++) if (a * a + z * z < 28) put(l.x + l.w + 1, ry + a, h + 3 + z, a * a + z * z > 18 ? 0xcfc5ab : a === 0 || z === 0 ? 0x8c8271 : [0x6a88c8, 0xc86a7a, 0x6ab89a][(Math.abs(a) + Math.abs(z)) % 3]!, on && a * a + z * z <= 18 ? LAMP : 0, 1);
      if (n > 1) { const t = { x: l.x + l.w - 4, y: l.y - 4, w: 13, d: 13, h: 0 }; walls(t.x, t.y, 13, 13, 0, h + 20, wall(stone(WARM), 13, 13, h + 20, on, 'arch', 12, -1)); cover(t.x - 2, t.y - 2, 17, 17, hip(t, h + 20, 1.9), tiles(PLUM)); }
      for (let k = 0; k < 4; k++) box(l.x + 34 + (k % 2), l.y + l.d + 5, 5, 4, k * 2, 2, () => [0x9a3f3a, 0x3f6a8a, 0x5f7d3f, 0xb08a3a][k]!);
    },
    dormitory: (l, n, on) => {
      const h = 21 + n * 5; house(l, h, gable(l, h, 0.95, true), wall(timber(PLASTER, h), l.w, l.d, h, on, 'rect', 13), thatch(STRAW, 0.32));
      for (let k = 0; k < 2; k++) chimney(l.x + 5, l.y + 12 + k * 22, h, h + 24, 0x9c8a78, on && !k);
      if (n > 1) wing(l.x + l.w, l.y + 26, 12, 18, 13, timber(PLASTER, 13), thatch(STRAW), on);
      const y = l.y + l.d; post(l.x + 2, y + 5, 0, 12, 0x6b4d30); post(l.x + 26, y + 5, 0, 12, 0x6b4d30); for (let a = 0; a < 24; a++) { put(l.x + 3 + a, y + 5, 11 - Math.sin((a / 24) * Math.PI) * 2, 0xe8e0cb, 0, 1); const k = Math.floor(a / 6); if (a % 6 > 0 && a % 6 < 5) for (let z = 0; z < 5 + (k % 2) * 2; z++) put(l.x + 3 + a, y + 5, 9 - z, [0xe8e4d8, 0x9a4a5a, 0x5a7aa8, 0xd8c890][k]!, 0, 1); }
    },
    laboratory: (l, n, on) => {
      const cx = l.x + 14, cy = l.y + 14, h = 26 + n * 6, vial = 0x8ff0b0;
      tube(cx, cy, 13, 0, h, (u, z) => { const q = u % 14, f = (z - 5) % 14; if (z > 5 && z < h - 3 && q < 4 && f > 1 && f < 9) return on ? [vial, vial] : 0x3f5a54; return stone(0xa8a08c)(u, z); });
      cover(cx - 16, cy - 16, 32, 32, (x, y) => (Math.hypot(x - cx, y - cy) > 15 ? -50 : h), () => 0x6d6a5c, 1, false);
      cone(cx, cy, 14, h, 15, (u, k) => mul(u % 6 === 0 ? 0x5a9a82 : 0x6fb096, 0.92 + 0.15 * noise(u, k)), 0.5);
      tube(cx, cy, 3, h + 13, h + 19, () => 0xb87a45); g.puff(cx, cy, h + 21, on ? 0x9fd0a0 : 0xc8d4c4, on ? 11 : 5, 0.6);
      for (let k = 0; k < Math.min(3, n + 1); k++) { const x = l.x + 30, y = l.y + 8 + k * 10; tube(x, y, 4.5, 0, 9, (_, z) => (z % 4 === 0 ? 0x8a5a30 : 0xc98a4c)); cone(x, y, 4.5, 9, 6, () => 0xd99a58, 0.5); post(x, y, 14, 19, 0xb87a45); for (let a = 0; a < 6; a++) put(x - a, y, 19, 0xc98a4c, 0, 2); }
      for (let z = 0; z < 12; z++) for (let a = -4; a < 5; a++) if (z < 10 || Math.abs(a) < 3) put(cx + a, cy + 14, z, Math.abs(a) > 3 ? 0x8c8271 : 0x51351f, 0, 2);
    },
    infirmary: (l, n, on) => {
      const h = 18 + n * 5; house(l, h, gable(l, h, 0.9, true), wall(timber(0xe6dfc8, h), l.w, l.d, h, on, 'rect', 12), tiles(TEAL, 0.25));
      for (let a = -4; a <= 4; a++) for (let z = -4; z <= 4; z++) if (Math.abs(a) < 2 || Math.abs(z) < 2) put(l.x + l.w / 2 + a, l.y + l.d + 1, h + 4 + z, 0xb8433c, 0, 2);
      if (n > 1) wing(l.x + l.w, l.y + 4, 11, 16, 12, timber(0xe6dfc8, 12), tiles(TEAL), on);
      for (let k = 0; k < 6; k++) g.bush(l.x + 2 + k * 5, l.y + l.d + 5, 2.4, 0x5f8f48, [0xc88ad0, 0xe8d860, 0xf0f0f0][k % 3]);
    },
    hearth: (l, n) => {
      const h = 14 + n * 3, cx = l.x + 12, cy = l.y + 12; house(l, h, hip(l, h, 0.8), (u, z, s) => { const a = Math.abs(u - 12); return z < 12 - (a > 4 ? 2 : 0) && a < 7 ? (a > 5 ? 0x7d5a4a : z < 7 ? [z < 3 ? 0xfff0a0 : 0xf59a3c, 0xff9a40] : 0x4a2018) : brick(BRICK)(u + s, z); }, tiles(TILE, 0.15));
      chimney(cx - 4, cy - 4, h + 6, h + 30 + n * 3, 0x9a6a56, true, 8); for (let k = 0; k < 9; k++) ball(l.x + 27 + (k % 3) * 1.5, l.y + 4 + (k % 3) * 4, 2 + Math.floor(k / 3) * 3, 2, 0x9a7044, 0.3);
    },
    refectory: (l, n, on) => {
      const h = 15 + n * 4; house(l, h, gable(l, h, 0.95, true), wall(rubble(0xb0a184), l.w, l.d, h, on, 'arch', 11), thatch(0xb0924c, 0.5)); chimney(l.x + 5, l.y + 6, h, h + 22, 0x9a8c7a, on);
      for (let k = 0; k < 2; k++) { const x = l.x + 31, y = l.y + 6 + k * 15; box(x + 1, y + 1, 4, 9, 0, 3, planks(0x7a5836)); box(x, y, 6, 11, 4, 1, planks(0xa87c4c)); for (let q = 0; q < 3; q++) { put(x + 2, y + 2 + q * 3, 6, 0xe8dcc0, 0, 2); put(x + 3, y + 2 + q * 3, 6, 0xc8783c, 0, 2); } }
    },
    kitchen: (l, n, on) => {
      const h = 14 + n * 4; house(l, h, gable(l, h, 0.95), wall(brick(BRICK), l.w, l.d, h, on, 'rect', 12), tiles(TILE, 0.3)); chimney(l.x + l.w - 9, l.y + 3, h, h + 24, 0x9a6a56, true, 7);
      for (let k = 0; k < 3; k++) g.barrel(l.x + l.w + 5, l.y + 4 + k * 6); for (let k = 0; k < 4; k++) ball(l.x + 3 + k * 3, l.y + l.d + 3, 1.5, 2, [0xd87a3a, 0xc8a83a, 0x8aa84a, 0xb84a3a][k]!, 0.2);
    },
    granary: (l, n) => {
      const cx = l.x + 12, cy = l.y + 12, h = 13 + n * 3; for (const [a, b] of [[-7, 7], [0, 10], [7, 7], [10, 0], [7, -7]] as const) ball(cx + a, cy + b, 2, 2.4, 0x9a968a);
      tube(cx, cy, 11, 4, h + 4, (u, z) => (Math.abs(u - 15) < 4 && z < 14 ? 0x51351f : u % 6 === 0 ? 0x6f4f30 : planks(WOOD)(u, z))); cone(cx, cy, 16, h + 3, 19, thatch(STRAW, 0.2)); cone(cx, cy, 4, h + 20, 5, thatch(0xa07c3c));
      for (let k = 0; k < 4; k++) ball(l.x + 24 + (k % 2) * 3, l.y + 12 + k * 3, 2.4, 3, 0xcdb88a, 0.15);
    },
    warehouse: (l, n, on) => {
      const h = 14 + n * 4; house(l, h, gable(l, h, 0.75), wall(planks(WOOD), l.w, l.d, h, on, 'rect', 16), tiles(0x8a7a62, 0.35));
      for (const [x, y, z] of [[l.x + 42, l.y + 2, 0], [l.x + 42, l.y + 9, 0], [l.x + 42, l.y + 5, 5], [l.x + 42, l.y + 17, 0], [l.x + 3, l.y + 31, 0], [l.x + 9, l.y + 32, 0]] as const) g.crate(x, y, z); g.barrel(l.x + 27, l.y + 31); g.barrel(l.x + 32, l.y + 30);
      if (n > 1) wing(l.x - 10, l.y + 4, 11, 18, 10, planks(0x8a6440), tiles(0x8a7a62), on, true);
    },
    workshop: (l, n, on) => {
      const h = 18 + n * 4; house(l, h, gable(l, h, 1.05), wall(timber(0xd8c39a, h), l.w, l.d, h, on, 'rect', 12), tiles(SLATE, 0.2)); chimney(l.x + 4, l.y + 4, h, h + 24, 0x9a8c7a, on);
      for (let k = 0; k < 2; k++) { const x = l.x + 4 + k * 12, y = l.y + l.d + 5; post(x, y, 0, 11, 0x6b4d30); post(x + 8, y, 0, 11, 0x6b4d30); for (let a = 1; a < 8; a++) for (let z = 3; z < 10; z++) put(x + a, y, z, mul(0xe6d8b0, z % 3 ? 1 : 0.92), 0, 1); }
    },
    stoneGarden: (l, n) => {
      floor(l.x, l.y, l.w, l.d, (x, y) => { let q = 1; for (const [a, b] of [[12, 12], [28, 22]] as const) { const r = Math.hypot(x - l.x - a, y - l.y - b); if (r < 12) { q = Math.floor(r) % 3 === 0 ? 0.86 : 1; return mul(snow ? 0xdfe3e0 : 0xd9cda6, q); } } return mul(snow ? 0xdfe3e0 : 0xd9cda6, y % 3 === 0 ? 0.88 : q); });
      for (let a = 0; a < l.w; a += 4) { ball(l.x + a, l.y + l.d, 1, 2.2, 0x8f8c80, 0.4); ball(l.x + a, l.y, 1, 2.2, 0x8f8c80, 0.4); } for (let a = 0; a < l.d; a += 4) { ball(l.x + l.w, l.y + a, 1, 2.2, 0x8f8c80, 0.4); ball(l.x, l.y + a, 1, 2.2, 0x8f8c80, 0.4); }
      for (const [x, y, r] of [[12, 12, 5], [15, 8, 3.5], [28, 22, 4.5], [24, 25, 3], [32, 9, 3.5]].slice(0, 2 + n * 2) as [number, number, number][]) ball(l.x + x, l.y + y, r * 0.8, r, 0x84867e, 0.4, 1.15, true);
      g.oak(l.x + 7, l.y + 27, 7, snow ? 0x8a6a62 : 0xc0504a); g.lantern(l.x + 36, l.y + 30, dusk, 6);
    },
    cellar: (l, n) => {
      const f = (x: number, y: number) => 4 + n * 2 + Math.sqrt(Math.max(0, 1 - ((x - l.x - l.w / 2) / (l.w / 2 + 3)) ** 2)) * 11 * (y < l.y ? 0.6 : 1); walls(l.x, l.y, l.w, l.d, 0, f, (u, z, s) => { const a = Math.abs(u - 14); return !s && a < 7 && z < 11 - (a > 4 ? 2 : 0) ? (a > 5 || z > 9 ? 0x8c8271 : u % 3 === 0 ? 0x3f2a18 : 0x5e3f26) : rubble(0xa39c88)(u, z); });
      cover(l.x - 2, l.y - 2, l.w + 4, l.d + 2, f, (u, k) => mul(noise(u, k) > 0.94 && !snow ? 0xe8d860 : MOSS, 0.85 + 0.3 * noise(u, k)), 2); for (let k = 0; k < 4; k++) g.barrel(l.x + l.w + 4 + (k % 2) * 5, l.y + 4 + k * 4);
    },
    mausoleum: (l, n) => {
      const h = 14 + n * 2; box(l.x - 3, l.y - 3, l.w + 6, l.d + 7, 0, 3, stone(0xb2ae9f)); const b = { ...l, d: l.d - 4 };
      walls(l.x, l.y, l.w, b.d, 3, (x, y) => Math.max(h, gable(b, h, 0.7)(x, y)), (u, z, s) => (!s && Math.abs(u - 14) < 5 && z < 13 ? 0x23202a : stone(0xb8b4a6)(u, z))); for (let k = 0; k < 4; k++) tube(l.x + 2 + k * 8, l.y + l.d, 1.6, 3, h, () => 0xcfcab9);
      cover(l.x - 2, l.y - 2, l.w + 4, l.d + 4, gable(l, h, 0.7), tiles(0x6d7683, 0.25)); ball(l.x + 14, l.y + l.d, h + 9, 2.5, 0xb8b4a6);
      const total = Math.min(10, 3 + v.graves); for (let k = 0; k < total; k++) { const x = l.x + 31 + (k % 2) * 7, y = l.y - 6 + Math.floor(k / 2) * 7; for (let a = 0; a < 4; a++) for (let z = 0; z < 6; z++) if (z < 5 || (a > 0 && a < 3)) put(x + a, y, z, mul(0xa9a89c, a === 3 ? 0.75 : z === 3 && a === 1 ? 0.7 : 1), 0, 1); if (k % 2) g.bush(x + 2, y + 2, 1.6, 0x5f7f42, 0xe0d8f0); }
      g.pine(l.x - 6, l.y + 4, 9, 0x35594a); g.pine(l.x + 12, l.y - 8, 9, 0x35594a);
    },
    pens: (l, n) => {
      floor(l.x, l.y, l.w, l.d, (x, y) => mul(0xa3834f, 0.86 + 0.26 * patch(x, y, 5))); g.fence(l.x, l.y, l.x + l.w, l.y); g.fence(l.x, l.y, l.x, l.y + l.d);
      const b = { x: l.x + 3, y: l.y + 3, w: 16 + n * 4, d: 14, h: 0 }; walls(b.x, b.y, b.w, b.d, 0, 12, (u, z, s) => (!s && z < 9 && u % 11 > 2 ? 0x35271a : planks(WOOD)(u, z))); cover(b.x - 2, b.y - 2, b.w + 4, b.d + 5, (_, y) => 18 - (y - b.y) * 0.4, thatch(STRAW, 0.3));
      for (let k = 0; k < 6; k++) { const x = l.x + 22 + ((k * 13) % 19), y = l.y + 15 + ((k * 11) % 19), bird = k % 2; if (bird) { ball(x, y, 2, 2, [0xd8623a, 0xe8e0d0][k % 3 ? 0 : 1]!, 0.3); put(x + 2, y, 5, 0xd83a2a, 0, 4); put(x + 3, y, 4, 0xe8b03a, 0, 4); } else { ball(x, y, 4, 3.6, 0xdcd8c4, 0.5, 0.75); ball(x + 3, y - 1, 6.5, 1.7, 0x8f8a78); post(x - 1, y + 1, 0, 3, 0x5a5044); post(x + 2, y, 0, 3, 0x5a5044); ball(x - 1, y, 6, 1.8, 0x7a9a4a, 0.6); } }
      cone(l.x + 40, l.y + 7, 5, 0, 11, thatch(0xd8b050), 0.7); box(l.x + 24, l.y + 31, 12, 4, 0, 3, planks(0x8a6440)); g.fence(l.x + l.w, l.y, l.x + l.w, l.y + l.d); g.fence(l.x, l.y + l.d, l.x + l.w, l.y + l.d);
    },
    mill: (l, n, on) => {
      const cx = l.x + 11, cy = l.y + 11, h = 32 + n * 4; for (let z = 0; z < h; z += 1) ring(cx, cy, 11 - z * 0.09, z, 3, (x, y, t) => { if (x - cx + y - cy < -1) return; const u = Math.floor(t * 0.19), door = Math.abs(t - 90) < 24 && z < 12, win = Math.abs(t - 40) < 12 && z % 14 > 6 && z % 14 < 12; put(x, y, z, win && on ? LAMP : mul(door ? 0x51351f : win ? 0x3a4654 : stone(0xcfc4a6)(u, z), 0.86 + 0.17 * (Math.sin((t * Math.PI) / 180) - Math.cos((t * Math.PI) / 180))), win && on ? LAMP : 0); });
      cone(cx, cy, 11, h, 14, thatch(0xa8803e, 0.2)); const hz = h - 3, y = cy + 13; for (let q = 0; q < 4; q++) for (let k = 2; k < 24; k++) for (let j = 0; j < 6; j++) { const t = 0.5 + (q * Math.PI) / 2, X = Math.cos(t) * k - Math.sin(t) * j, z = Math.sin(t) * k + Math.cos(t) * j; if (j === 0 || k > 6) put(cx + X, y, hz + z, j === 0 || k % 5 === 0 ? 0x6b4d30 : 0xe9dfbd, 0, 40); } ball(cx, y + 42, hz + 21, 2, 0x6b4d30);
      for (let k = 0; k < 3; k++) ball(cx + 14 + k * 3, cy + 4 - k * 4, 2.4, 3, 0xe0d2a8, 0.15);
    },
    runeForge: (l, n, on) => {
      const h = 15 + n * 3; house(l, h, gable(l, h, 0.85), (u, z, s) => { const a = Math.abs(u - 13); if (s && a < 8 && z < 13 - (a > 5 ? 2 : 0)) return a > 6 ? 0x6a6458 : on ? [z < 5 ? 0xffe08a : z < 9 ? 0xff9a3c : 0xb8401e, 0xff8a3a] : 0x2a2024; return wall(rubble(0x8a8478), l.w, l.d, h, on, 'rect', 13)(u, z, s); }, tiles(0x4a4a58, 0.12));
      chimney(l.x + 5, l.y + 5, h, h + 30, 0x6f675c, on, 9); if (on) g.puff(l.x + 9, l.y + 9, h + 34, 0xffb070, 5, 0.8);
      for (let k = 0; k <= Math.min(3, n); k++) { const x = l.x + 3 + k * 8, y = l.y + l.d + 6; box(x, y, 4, 2, 0, 10 + (k % 2) * 3, stone(0x77737a)); g.glyph(x + 1, y + 3, 3, [['#.#', '.#.', '#.#'], ['##.', '#.#', '#..'], ['.#.', '###', '.#.'], ['#..', '##.', '#.#']][k]!, 0x7fe0ff, 0x58c8f0); }
      box(l.x + l.w + 8, l.y + 12, 3, 4, 0, 4, () => 0x6b4d30); box(l.x + l.w + 7, l.y + 10, 4, 8, 4, 3, () => 0x5a5e6a);
    },
    observatory: (l, n, on) => {
      const cx = l.x + 15, cy = l.y + 15, h = 22 + n * 5; box(l.x - 4, l.y - 4, 38, 38, 0, 5, rubble(0x9a9484));
      tube(cx, cy, 13, 5, h + 5, (u, z) => { const q = u % 13, f = (z - 9) % 13; return z > 9 && q < 5 && f > 0 && f < 9 - (q === 0 || q === 4 ? 1 : 0) && z < h ? (on ? [LAMP, LAMP] : 0x3a4654) : stone(0xbab4a4)(u, z); }); tube(cx, cy, 15, h + 3, h + 7, () => 0xc4a35a);
      cone(cx, cy, 14, h + 6, 15, (u, k) => mul(u % 7 === 0 ? 0x34507e : 0x466a9c, 0.92 + 0.14 * noise(u, k)), 0.5);
      for (let k = 0; k < 26; k++) for (let a = -2.5; a <= 2.5; a += 0.5) for (const e of [0, 1, 2]) put(cx - 2 + k * 0.62 + a * 0.5, cy + 6 - k * 0.5 - a * 0.5, h + 15 + k * 0.7 + e - a * 0.6, k > 23 ? 0xe8d08a : k % 8 === 0 ? 0x8a6a2c : mul(0xc8a04a, 1 - (a + 2.5) * 0.07), 0, 30);
      for (let k = 0; k < n * 3; k++) { const t = (k * 360) / (n * 3); put(cx + Math.cos(t) * 14, cy + Math.sin(t) * 14, h + 8, 0xfff0b0, dusk ? 0xfff0b0 : 0, 3); }
      for (let k = 0; k < 4; k++) box(l.x + 10 - k, l.y + 34 + k * 2, 10 + k * 2, 2, 0, 5 - k, stone(0xa8a290));
    },
    summoningCircle: (l, n, on) => {
      const cx = l.x + 22, cy = l.y + 22, hue = on ? 0xb99af0 : 0x7a68a8;
      for (let r = 0; r < 21; r += 0.5) ring(cx, cy, r, 0, 1.4, (x, y, t) => { const line = Math.abs(r - 18) < 0.8 || Math.abs(r - 13) < 0.8, star = r < 18 && Math.abs(((t * 5) / 360 + r / 18) % 1) < 0.05; put(x, y, 0, line || star ? hue : mul(snow ? 0xb8b8bc : 0x8f8b7c, 0.86 + 0.24 * patch(x, y, 4)), (line || star) && (on || dusk) ? hue : 0, 0.2); });
      for (let k = 0; k < 7; k++) { const t = (k / 7) * Math.PI * 2 + 0.3, x = cx + Math.cos(t) * 20, y = cy + Math.sin(t) * 20, h = 15 + noise(k, 2) * 8 + n * 2; walls(x - 3, y - 2, 6, 4, 0, (a, b) => h - noise(a, b + k) * 2, (u, z) => (z > 5 && z < h - 5 && (u === 2 || (z % 4 === 0 && u > 1 && u < 5)) ? [hue, dusk || on ? hue : 0] : mul(0x86867c, 0.84 + 0.3 * patch(u + k * 9, z, 3)))); cover(x - 3, y - 2, 6, 4, () => h - 1, () => (snow ? 0xeaf0f2 : 0x7a8a58), 0, false); }
      if (on) { for (let k = 0; k < 40; k++) { const q = k / 40; put(cx + Math.sin(k) * 7 * (1 - q), cy, 4 + q * 34, k % 3 ? hue : 0xffffff, hue, 9); } g.puff(cx, cy, 8, 0xc890ff, 10, 0.7); }
      for (let a = 0; a < 4; a++) g.lantern(cx + [-10, 10, 10, -10][a]!, cy + [-10, -10, 10, 10][a]!, dusk || on, 3);
    },
    necroTower: (l, n, on) => {
      const cx = l.x + 14, cy = l.y + 14, h = 46 + n * 7, ghost = 0x8fd68a;
      for (let k = 0; k < 9; k++) g.rock(cx + Math.cos(k * 0.7) * 15, cy + Math.sin(k * 0.7) * 15, 3 + (k % 3), 0x6a6474);
      for (let z = 0; z < h; z++) { const lean = Math.sin(z / 17) * 2.2, r = 11 - z * 0.06 + (z > h - 9 ? 3 : 0); ring(cx + lean, cy - lean, r, z, 3.4, (x, y, t) => { if (x - cx - lean + y - cy + lean < -1) return; const u = Math.floor(t * 0.19), door = Math.abs(t - 90) < 22 && z < 14, w = Math.abs(((t + z * 2.2) % 70) - 35), win = z > 17 && z % 15 > 5 && z % 15 < 13 && w < (z % 15 > 10 ? 4 : 8); const lit = win && (on || dusk); put(x, y, z, lit ? ghost : mul(door ? 0x2a1c22 : win ? 0x2c3a34 : stone(DARK)(u, z), 0.84 + 0.2 * (Math.sin((t * Math.PI) / 180) - Math.cos((t * Math.PI) / 180))), lit ? ghost : 0); }); }
      cone(cx, cy, 14, h, 32, tiles(0x3f3550), 1.35, -6); for (const [a, b] of [[-11, 6], [0, 13], [10, 7]] as const) cone(cx + a, cy + b, 2.5, h - 3, 13, () => 0x4a4058, 1.2);
      for (let z = 0; z < 7; z++) for (let a = 0; a < 7; a++) { const s2 = ['.###...', '#####..', '#o#o#..', '#####..', '.###...', '.#.#...', '.......'][z]![a]!; if (s2 !== '.') put(cx - 3 + a, cy + 13, 24 - z, s2 === 'o' ? 0x22181e : 0xe6e0cc, 0, 4); }
      for (let k = 0; k < Math.min(8, 3 + n); k++) { const x = l.x - 7 + (k % 5) * 9, y = l.y + 32 + Math.floor(k / 5) * 7; for (let a = 0; a < 4; a++) for (let z = 0; z < 6; z++) if (z < 5 || a % 3) put(x + a, y, z + (a * (k % 3 - 1)) / 4, 0x7d7a84, 0, 1); }
      for (const [x, y] of [[l.x - 8, l.y + 22], [l.x + 34, l.y + 26]] as const) { for (let z = 0; z < 22; z++) { put(x + Math.sin(z / 5) * 1.5, y, z, 0x3f3436, 0, 1); put(x + 1 + Math.sin(z / 5) * 1.5, y, z, 0x2f2628, 0, 1); if (z > 9) for (const q of [-1, 1]) if ((z + (q > 0 ? 4 : 0)) % 8 < 1) for (let a = 0; a < 7; a++) put(x + a * q, y, z + a * 0.8, 0x3f3436, 0, 1); } }
      if (on) { g.puff(cx + 8, cy + 12, 6, 0x8fd68a, 12, 0.6); g.puff(cx - 12, cy + 10, 2, 0x8fd68a, 9, 0.5); }
    },
    meditationHall: (l, n, on) => {
      // Sala capitular redonda: contrafuertes, ventanas altas y una cúpula de pizarra con ojo abierto al cielo.
      const cx = l.x + 17, cy = l.y + 17, h = 19 + n * 3; tube(cx, cy, 19, 0, 3, stone(0x9c9684));
      tube(cx, cy, 16, 3, h, (u, z) => { const q = u % 12, a = Math.abs(q - 5), f = z - 6; if (u > 20 && u < 29 && z < 14 - (Math.abs(u - 24) > 2 ? 2 : 0)) return Math.abs(u - 24) > 3 ? 0x8c8271 : 0x51351f; return a < 2.5 && f > 0 && f < h - 11 - (a > 1 ? 2 : 0) ? (on ? [0xbfd4f0, 0x8fb4e8] : 0x3a4654) : stone(0xb5ae9b)(u, z); });
      for (let k = 0; k < 6; k++) { const t = -0.5 + k * 0.52; box(cx + Math.cos(t) * 17 - 1, cy + Math.sin(t) * 17 - 1, 2, 2, 0, h - 5, stone(0x9c9684)); }
      tube(cx, cy, 17, h, h + 2, () => 0x8f8876); cone(cx, cy, 17, h + 2, 15, tiles(SLATE, 0.2), 0.55); tube(cx, cy, 4, h + 14, h + 20, (u) => (u % 5 < 2 ? 0x8f8876 : on || dusk ? [ARC, ARC] : 0x3a4654)); cone(cx, cy, 5, h + 20, 7, tiles(SLATE), 1.1);
    },
    apprenticeHall: (l, n, on) => {
      const h = 18 + n * 4; house(l, h, gable(l, h, 0.95), wall(timber(PLASTER, h), l.w, l.d, h, on, 'rect', 10), tiles(TILE, 0.3)); const x = l.x + l.w / 2 - 4, y = l.y + l.d / 2 - 4;
      walls(x, y, 8, 8, h, h + 20, (u, z) => (z > h + 15 && u % 7 > 1 && u % 7 < 6 ? 0x2c2630 : planks(WOOD)(u, z))); cone(x + 4, y + 4, 7, h + 20, 11, tiles(TILE), 1.1); ball(x + 5, y + 8, h + 17, 1.6, 0xd2a63c, 0, 1);
      for (let k = 0; k < 3; k++) { const a = l.x + 5 + k * 10, b = l.y + l.d + 5; post(a, b, 0, 9, 0x7a5836); ball(a, b, 8, 2, 0xc8a860, 0.3); for (let q = -3; q <= 3; q++) put(a + q, b, 6, 0x6b4d30, 0, 1); }
      if (n > 1) wing(l.x + 4, l.y + l.d, 12, 9, 12, timber(PLASTER, 12), tiles(TILE), on, true);
    },
    classroom: (l, n, on) => {
      const h = 24 + n * 4; house(l, h, gable(l, h, 0.9, true), wall(stone(0xb8b09a), l.w, l.d, h, on, 'arch', 10), tiles(0x5c6a52, 0.3)); for (let k = 0; k < 5; k++) box(l.x + l.w, l.y + k * 9, 3, 2, 0, h - 7, stone(0xa09880));
      const cx = l.x + l.w / 2; for (let a = -4; a <= 4; a++) for (let z = -4; z <= 4; z++) if (a * a + z * z < 18) put(cx + a, l.y + l.d + 1, h + 4 + z, a * a + z * z > 11 ? 0xcfc5ab : a * z > 0 ? 0x5a78b8 : 0xc89a48, on && a * a + z * z <= 11 ? LAMP : 0, 1);
      tube(l.x + 2, l.y + l.d - 2, 6, 0, h + 13, (u, z) => (z > 8 && z % 13 > 7 && u % 9 < 2 ? (on ? [LAMP, LAMP] : 0x3a4654) : stone(0xb0a892)(u, z))); cone(l.x + 2, l.y + l.d - 2, 8, h + 13, 15, tiles(0x5c6a52), 1.1);
      for (let k = 0; k < 3; k++) box(cx - 1 + k * 7, l.y + l.d + 6, 5, 2, 0, 3, planks(0x8a6440));
    },
    weavery: (l, n, on) => {
      const h = 15 + n * 4; house(l, h, gable(l, h, 0.95), wall(timber(0xd6c49a, h), l.w, l.d, h, on, 'rect', 11), thatch(STRAW, 0.3)); chimney(l.x + 3, l.y + 4, h, h + 20, 0x9a8c7a, on);
      const y = l.y + l.d + 7; for (let k = 0; k < 4; k++) post(l.x + k * 10, y, 0, 15, 0x6b4d30); for (let k = 0; k < 3; k++) for (let a = 1; a < 10; a++) for (let z = 2; z < 14 - Math.sin((a / 10) * 3.1) * 2; z++) put(l.x + k * 10 + a, y, z, mul([0x8e3f46, 0x3f5f86, 0xb08a3a][k]!, 0.84 + 0.2 * noise(a / 2, k + 3)), 0, 1);
      for (let k = 0; k < 3; k++) { tube(l.x + l.w + 5, l.y + 3 + k * 8, 3, 0, 4, planks(0x7a5836)); ring(l.x + l.w + 5, l.y + 3 + k * 8, 2, 4, 20, (a, b, _, z) => put(a, b, z, [0x3f5f86, 0x8e3f46, 0x5f7d3f][k]!, 0, 1)); }
    },
    stable: (l, n, on) => {
      const h = 19 + n * 3; house(l, h, gable(l, h, 0.8), (u, z, s) => { const q = u % 15; return !s && q > 2 && q < 13 && z < 15 - (Math.abs(q - 7.5) > 3 ? 2 : 0) ? (z < 7 ? planks(0x7a5836)(u, z) : 0x2a201c) : wall(rubble(0xa39878), l.w, l.d, h, on, 'none')(u, z, s); }, thatch(0xa8803e, 0.35)); 
      // Un grifo asomado al caballete. El mozo sube a darle de comer; lo hace deprisa.
      const x = l.x + 12, y = l.y + l.d / 2, z = h + l.d * 0.4 + 2; ball(x, y, z + 3, 4.4, 0xa8743c, 0.4, 0.8); ball(x + 5, y - 2, z + 8, 2.6, 0xe8dcc0, 0.3); put(x + 8, y - 3, z + 8, 0xd8a03a, 0, 6); put(x + 9, y - 3, z + 7, 0xd8a03a, 0, 6); for (let k = 0; k < 9; k++) for (let a = 0; a < 5; a++) put(x - 2 - k * 0.8, y + a * 0.5, z + 5 + k - a * 1.3, a % 2 ? 0x8a5a30 : 0xd8c49a, 0, 5);
      for (let k = 0; k < 3; k++) box(l.x + 2 + k * 9, l.y + l.d + 5, 6, 4, 0, 4, thatch(0xd8b050));
    },
    guesthouse: (l, n, on) => {
      const h = 24 + n * 4; walls(l.x + 2, l.y + 2, l.w - 4, l.d - 4, 0, 12, wall(rubble(0xb0a184), l.w - 4, l.d - 4, 12, on, 'none')); const top = { ...l, h: 0 }; walls(l.x, l.y, l.w, l.d, 12, (x, y) => Math.max(h, gable(top, h, 0.9, true)(x, y)), wall(timber(0xe0d2ac, h), l.w, l.d, h, on, 'rect', 11)); cover(l.x - 3, l.y - 3, l.w + 6, l.d + 6, gable(l, h, 0.9, true), tiles(0x7a5a4a, 0.3)); chimney(l.x + 4, l.y + 6, h, h + 24, 0x9a8c7a, on);
      const x = l.x + l.w + 4, y = l.y + 8; post(x, y, 0, 17, 0x6b4d30); for (let a = 0; a < 8; a++) put(x + a, y, 16, 0x4a4038, 0, 1); for (let a = 2; a < 9; a++) for (let z = 8; z < 15; z++) put(x + a, y, z, z === 8 || z === 14 || a === 2 || a === 8 ? 0x5e3f26 : (a - 5) ** 2 + (z - 11) ** 2 < 4 ? 0xe0b84e : 0x3f5f86, 0, 1);
      g.barrel(l.x + 4, l.y + l.d + 5); g.barrel(l.x + 10, l.y + l.d + 6);
    },
    council: (l, n, on) => {
      const cx = l.x + 19, cy = l.y + 19, h = 25 + n * 4; box(l.x, l.y, 38, 38, 0, 3, stone(0xb0a892)); const b = { x: l.x + 4, y: l.y + 4, w: 30, d: 30, h: 0 };
      walls(b.x, b.y, 30, 30, 3, h, wall(stone(0xbdb49c), 30, 30, h, on, 'glass', 9)); for (const [x, y] of [[b.x, b.y + 30], [b.x + 30, b.y + 30], [b.x + 30, b.y]] as const) { tube(x, y, 4, 0, h + 9, stone(0xa8a08a)); cone(x, y, 6, h + 9, 11, tiles(SLATE), 1.1); }
      cover(b.x - 3, b.y - 3, 36, 36, hip({ x: b.x - 3, y: b.y - 3, w: 36, d: 36, h: 0 }, h, 1.05), tiles(SLATE, 0.2)); post(cx, cy, h + 17, h + 33, 0x5a4a40, 3); for (let a = 1; a < 10; a++) for (let z = 0; z < 6; z++) put(cx + a, cy - a * 0.4, h + 26 + z + Math.sin(a / 2), z === 2 || z === 3 ? 0xe0b84e : 0x7d2f3a, 0, 4);
      for (const e of [0, 1]) for (let a = 0; a < 5; a++) for (let z = 8; z < 21 - (a === 2 ? 0 : 1); z++) put(e ? b.x + 31 : b.x + 5 + a, e ? b.y + 21 + a : b.y + 31, z, a === 2 && z > 11 && z < 17 ? 0xe0b84e : mul(0x7d2f3a, e ? 0.8 : 1), 0, 2);
    },
  };

  // --- Adornos: valen para cualquier edificio, porque se colocan según su planta o sobre lo ya dibujado ---
  /** Recorre los píxeles del edificio que se está adornando. */
  const over = (l: Lot, f: (sx: number, sy: number, i: number) => void) => { const x0 = Math.floor(OX + l.x - l.y - l.d) - 14, x1 = x0 + l.w + l.d + 28, y1 = Math.floor(OY + (l.x + l.w + l.y + l.d) / 2) + 6; for (let sy = Math.max(0, y1 - 175); sy < Math.min(H, y1); sy++) for (let sx = Math.max(0, x0); sx < Math.min(W, x1); sx++) { const i = sy * W + sx; if (g.places[i] === g.pen.id) f(sx, sy, i); } };
  const DECOR: Record<string, (l: Lot) => void> = {
    lanterns: (l) => { for (const [x, y] of [[-3, l.d + 9], [l.w / 2 + 8, l.d + 10], [l.w + 9, l.d / 2 + 8], [l.w + 9, -2]] as const) g.lantern(l.x + x, l.y + y, dusk, 13); },
    roses: (l) => { for (let k = 0; k * 6 <= l.w; k++) if (Math.abs(k * 6 - l.w / 2) > 5) g.bush(l.x + k * 6, l.y + l.d + 8, 3, 0x4f7f3e, k % 2 ? 0xd2435a : 0xf0c4cc); for (let k = 0; k * 6 <= l.d; k++) g.bush(l.x + l.w + 8, l.y + k * 6, 3, 0x4f7f3e, k % 2 ? 0xf0c4cc : 0xd2435a); },
    banners: (l) => { for (const [x, y] of [[0, l.d + 8], [l.w - 2, l.d + 8], [l.w + 8, 2]] as const) { const X = l.x + x, Y = l.y + y; post(X, Y, 0, 31, 0x5a4030, 2); ball(X, Y, 32, 1.6, 0xe0b84e); for (let a = 1; a < 9; a++) for (let z = 13 + (Math.abs(a - 4.5) < 2 ? 3 : 0); z < 29; z++) put(X + a * 0.7, Y - a * 0.3, z, z === 28 || z === 26 ? 0xe0b84e : (a - 4.5) ** 2 + (z - 21) ** 2 < 6 ? 0xf0d890 : mul(0x8e2436, 0.9 + 0.16 * Math.sin(a)), 0, 3); } },
    cypress: (l) => { for (const [x, y, h] of [[-4, l.d + 9, 26], [l.w + 9, l.d + 7, 30], [l.w + 9, -3, 26]] as const) { post(l.x + x, l.y + y, 0, 4, 0x5b4430); for (let k = 0; k < h; k += 0.5) ring(l.x + x, l.y + y, 4.2 * Math.sin(Math.min(1, (k + 3) / 9) * 1.57) * (1 - (k / h) ** 2.2), 3 + k, 12, (a, b, t, z) => put(a, b, z, mul(snow && noise(t, k) > 0.6 ? 0xe6edef : 0x3f6a45, (0.8 + 0.35 * noise(t + k, k)) * (Math.cos((t * Math.PI) / 180) > 0.3 ? 0.75 : 1)), 0, 0.5)); } },
    // La hiedra trepa por lo que haya: cada píxel sabe a qué altura está.
    ivy: (l) => { const cx = OX + l.x + l.w / 2 - l.y - l.d; over(l, (sx, sy, i) => { const z = OY + g.depth[i]! / 2 - sy; if (z < 1 || g.glow[i] || (Math.abs(sx - cx) < 7 && z < 17)) return; const q = patch(sx + l.x, z, 11) + 0.24 * noise(sx, sy) - z / 95; if (q > 0.52) g.color[i] = mul(v.season === 'autumn' ? (q > 0.7 ? 0xa8402c : 0xc0682e) : snow ? 0x6f7f5c : q > 0.72 ? 0x4a7a34 : 0x5f9040, 0.76 + 0.44 * noise(sx * 3, sy)); }); },
    vane: (l) => {
      const cx = Math.floor(OX + l.x + l.w / 2 - l.y - l.d / 2); let top = H, x = cx, d = 0; over(l, (sx, sy, i) => { if (Math.abs(sx - cx) < 5 && sy < top) { top = sy; x = sx; d = g.depth[i]!; } });
      for (let k = 0; k < 13; k++) g.dot(x, top - k, d + 9, 0x4a4038); for (let a = -3; a < 4; a++) g.dot(x + a, top - 5, d + 9, 0xc8962e);
      ['.......##...', '......####>.', '#..#..###...', '##.#######..', '.#########..', '..#######...', '....##......'].forEach((r, j) => [...r].forEach((q, a) => { if (q !== '.') g.dot(x - 6 + a, top - 18 + j, d + 9, q === '>' ? 0xfff0b0 : j < 3 ? 0xf6cf5a : 0xd29a2c, dusk && q === '#' && j === 3 ? 0xf0c04a : 0); }));
    },
    statues: (l) => { for (const [x, y] of [[-3, l.d + 9], [l.w + 9, l.d - 1], [l.w + 9, -3]] as const) {
      const X = l.x + x, Y = l.y + y, [sx, sy] = project(X, Y, 8); box(X - 4, Y - 4, 8, 8, 0, 2, stone(0x9a9484)); box(X - 3, Y - 3, 6, 6, 2, 6, stone(0xb8b2a0));
      ['.....aa.......', '....abba..aa..', '...abebb.abbc.', '..cabbbcabbbc.', '....abbabbbc..', '....abbbbbc...', '....abbbbcc...', '....abbbbbc...', '....abcbbbcc..', '....ab.abbbc.c', '....ab.abbbccc', '...aabaabbccc.'].forEach((r, j) => [...r].forEach((q, a) => { if (q !== '.') g.dot(Math.floor(sx) - 7 + a, Math.floor(sy) - 11 + j, X + Y + 8, q === 'e' ? (dusk ? 0xd8f0ff : 0x3a4a54) : q === 'a' ? (snow && j < 5 ? 0xeaf0f2 : 0xc6c4b6) : q === 'b' ? 0xa09e92 : 0x74726a, q === 'e' && dusk ? ARC : 0); })); } },
    garland: (l) => { const HUES = [0xffd27a, 0xff9a7a, 0x9fe0a0, 0x9fc8ff], Y = l.y + l.d + 9, X = l.x + l.w + 9; for (const [x, y] of [[l.x - 4, Y], [X, Y], [X, l.y - 4]] as const) { post(x, y, 0, 24, 0x5a4030, 2); ball(x, y, 25, 1.6, 0xe0b84e); }
      const string = (len: number, at2: (a: number) => [number, number]) => { for (let a = 0; a <= len; a++) { const z = 23 - Math.sin(((a % (len / 2)) / (len / 2)) * Math.PI) * 6, [x, y] = at2(a); put(x, y, z, 0x4a3a30, 0, 3); if (a % 5 === 3) { const c = HUES[Math.floor(a / 5) % 4]!; for (const [p, q] of [[0, 1], [0, 2], [0.5, 1], [0.5, 2]] as const) put(x + p, y - p, z - q, c, dusk ? c : 0, 5); } } };
      string(l.w + 13, (a) => [l.x - 4 + a, Y]); string(l.d + 13, (a) => [X, l.y - 4 + a]); },
    // Runas que dan vueltas al edificio sin tocarlo.
    runes: (l) => { const cx = l.x + l.w / 2, cy = l.y + l.d / 2, r = Math.max(l.w, l.d) / 2 + 15, G = [['#.#', '.#.', '#.#', '#.#'], ['##.', '#.#', '#..', '#..'], ['.#.', '###', '.#.', '.#.'], ['#..', '##.', '#.#', '#..'], ['###', '.#.', '.#.', '#.#']]; for (let k = 0; k < 9; k++) { const t = -0.95 + k * 0.42, x = cx + Math.cos(t) * r, y = cy + Math.sin(t) * r, [sx, sy] = project(x, y, 19 + Math.sin(k * 1.7) * 4); G[k % 5]!.forEach((row, j) => [...row].forEach((q, a) => { if (q === '#') g.dot(Math.floor(sx) + a * 2 - 3, Math.floor(sy) + j * 2, x + y + 6, 0xc8f0ff, ARC, 1), g.dot(Math.floor(sx) + a * 2 - 2, Math.floor(sy) + j * 2, x + y + 6, 0x8fd8ff, ARC, 1), g.dot(Math.floor(sx) + a * 2 - 3, Math.floor(sy) + j * 2 + 1, x + y + 6, 0x8fd8ff, ARC, 1), g.dot(Math.floor(sx) + a * 2 - 2, Math.floor(sy) + j * 2 + 1, x + y + 6, 0x5fb0ec, ARC, 1); })); } },
  };

  // --- Cerca del recinto: tapia baja, piedras hincadas con runas y pebeteros en las esquinas ---
  g.pen.id = 0; const cross = (x: number, y: number) => onPath(x, y, 2);
  for (let a = 0; a <= S; a++) for (const [x, y] of [[a, 0], [0, a], [a, S], [S, a]] as const) { if (cross(x, y)) continue; const h = 5 + patch(a, x + y, 9) * 5; for (let z = 0; z < h; z++) { put(x, y, z, mul(patch(a, z + x, 7) > 0.66 && !snow ? MOSS : rubble(0x9a9484)(a, z), y === S || x === 0 ? 1 : 0.8), 0, 0.2); } for (let e = 0; e < 3; e++) put(x - (x === a ? 0 : e), y - (x === a ? e : 0), h, snow ? 0xeaf0f2 : 0xb0a996, 0, 0.3); }
  for (let a = 27; a < S; a += 39) for (const [x, y, k] of [[a, 0, 0], [0, a, 1], [a, S, 2], [S, a, 3]] as const) { if (cross(x, y)) continue; const h = 17 + noise(a, k) * 8, f = (p: number, q: number) => h - (p - x + 4) * 0.4 - noise(p, q + a) * 1.5; walls(x - 3, y - 3, 6, 5, 0, f, (u, z) => (u > 1 && u < 5 && z > 6 && z < h - 5 && (u === 3 || z % 4 === k) ? (dusk ? [ARC, ARC] : 0x5f7f92) : mul(mix(0x8a867a, MOSS, patch(u + a, z + k * 9, 6) > 0.66 && !snow ? 0.55 : 0), 0.84 + 0.3 * patch(u + a, z, 3)))); cover(x - 3, y - 3, 6, 5, f, () => (snow ? 0xeaf0f2 : 0x9a9688), 0, false); }
  /** Pebetero de fuego azul sobre un pilar. */
  const brazier = (x: number, y: number, h: number) => { box(x - 4, y - 4, 8, 8, 0, 4, stone(0x8f8978)); walls(x - 3, y - 3, 6, 6, 4, h, stone(0xa19a88)); box(x - 4, y - 4, 8, 8, h, 2, stone(0x8f8978)); for (let k = 0; k < 60; k++) { const q = noise(k, x), z = q * 11; put(x + (noise(k, 2) - 0.5) * 6 * (1 - q), y + (noise(k, 3) - 0.5) * 6 * (1 - q), h + 3 + z, q > 0.55 ? 0x5f9ae0 : 0xd8f0ff, dusk ? 0x6fb0f0 : 0, 6); } };
  for (const [x, y] of [[0, 0], [S, 0], [0, S], [S, S], [S, ROAD - 14], [S, ROAD + 14]] as const) brazier(x, y, y === 0 || y === S ? 20 : 26);
  // Dintel de la puerta, con el aviso de costumbre
  for (let a = -11; a <= 11; a++) for (let z = 0; z < 5; z++) { put(S, ROAD + a, 25 + z - Math.abs(a) * 0.1, z === 2 && a % 3 === 0 && Math.abs(a) < 10 ? ARC : mul(0x5e4a38, 0.86 + 0.2 * noise(a, z)), z === 2 && a % 3 === 0 && Math.abs(a) < 10 && dusk ? ARC : 0, 2); }

  // --- Edificios, obras y parcelas libres ---
  const used = new Set(Object.values(v.sites));
  for (const [id, site] of Object.entries(v.sites)) {
    const l = lotAt(id, site), b = v.buildings[id] ?? { level: 0, works: false }; at(id as Place);
    paint = b.roof ? parseInt(b.roof, 16) : null;
    if (b.level) { MAKE[id]!(l, b.level, busy(id)); if (b.ornament) DECOR[b.ornament]?.(l); } else floor(l.x, l.y, l.w, l.d, (x, y) => mul(snow ? 0xc8c4ba : 0x9f8656, 0.88 + 0.2 * noise(x, y)));
    if (b.works) {
      const top = b.level ? 34 + b.level * 5 : 22, c = 0xc99a56; if (!b.level) walls(l.x + 4, l.y + 4, l.w - 8, l.d - 8, 0, (x, y) => 5 + noise(x / 5, y / 5) * 9, stone(STONE));
      for (let a = 0; a <= l.w + 6; a += 9) post(l.x - 3 + a, l.y + l.d + 5, 0, top, c); for (let a = 0; a <= l.d + 6; a += 9) post(l.x + l.w + 5, l.y - 3 + a, 0, top, c);
      for (let z = 10; z < top; z += 11) for (let e = 0; e < 3; e++) { for (let a = 0; a <= l.w + 7; a++) put(l.x - 3 + a, l.y + l.d + 3 + e, z, a % 6 ? 0xdcb272 : 0xb08a50, 0, 2); for (let a = 0; a <= l.d + 7; a++) put(l.x + l.w + 3 + e, l.y - 3 + a, z, a % 6 ? 0xb98a49 : 0x94703c, 0, 2); }
      for (let k = 0; k < 3; k++) g.crate(l.x + 2 + k * 7, l.y + l.d + 7, 0, 4);
    }
  }
  SITES.forEach((p, i) => {
    if (p.for || used.has(i)) return;
    g.pen.id = FREE + i; const e = 20, k = noise(i, 71);
    // Hierba segada, cuatro mojones y cuerda. Lo demás lo pone el jugador.
    floor(p.x - e, p.y - e, e * 2, e * 2, (x, y) => { const rim = Math.max(Math.abs(x - p.x), Math.abs(y - p.y)); return mul(patch(x + i * 9, y, 8) > 0.6 ? mix(G3, 0x9f8656, snow ? 0 : 0.4) : mix(G1, G2, 0.6), (rim > e - 1.5 ? 0.78 : Math.floor((x + y) / 5) % 2 ? 1.05 : 0.97) + 0.06 * noise(x, y)); });
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) { box(p.x + a * e - 1, p.y + b * e - 1, 2, 2, 0, 6, stone(0xa8a290)); }
    for (let a = -e; a <= e; a++) { const z = 5 - Math.cos((a / e) * 1.57) * 2; for (const [x, y] of [[a, -e], [a, e], [-e, a], [e, a]] as const) put(p.x + x, p.y + y, z, 0xc9b68a, 0, 0.5); }
    if (k > 0.66) { tube(p.x - 9, p.y - 7, 4, 0, 4, planks(0x6f5236)); ring(p.x - 9, p.y - 7, 2, 4, 20, (x, y, _, z) => put(x, y, z, 0xb8935c, 0, 1)); ring(p.x - 9, p.y - 7, 3.6, 4, 12, (x, y, _, z) => put(x, y, z, 0x8f6c42, 0, 1)); } else if (k > 0.33) { g.rock(p.x + 9, p.y - 10, 4); g.rock(p.x + 5, p.y - 12, 2.6); } else g.bush(p.x - 11, p.y + 9, 3.4, G3, 0xe8d860);
  });

  // --- Plaza y detalles del recinto ---
  at('yard'); const [px, py] = PLAZA; tube(px, py, 13, 0, 5, stone(0xb5ab94)); ring(px, py, 13, 5, 1, (x, y, _, z) => put(x, y, z, 0xc8bea6, 0, 0.5)); for (let r = 0; r < 12; r += 0.5) ring(px, py, r, 4, 2, (x, y, t, z) => put(x, y, z, noise(t / 9, r) > 0.82 ? 0xa8c8c8 : 0x4a7a88, 0, 0.5));
  // Estatua del fundador. El parecido se discute.
  tube(px, py, 5, 4, 12, stone(0xa8a08a)); g.lathe(px, py, 34, (k) => [5 - k * 2.4, 12 + k * 17], (t, k) => mul(0x8a9088, 0.86 + 0.2 * noise(t / 16, k * 3))); ball(px, py, 31, 2.6, 0x969c92, 0.2); cone(px, py, 5, 32, 9, () => 0x7d847c, 1.1, 2); post(px + 5, py - 3, 12, 38, 0x6f6a5c, 6); ball(px + 6, py - 3, 40, 2.4, dusk ? 0xcfeaff : 0x9ab8c8, 0); if (dusk) for (let a = -2; a <= 2; a++) for (let z = -2; z <= 2; z++) if (Math.abs(a) + Math.abs(z) < 4) put(px + 6 + a / 2, py - 3 - a / 2, 40 + z, 0xd8f0ff, ARC, 12);
  for (const [x, y] of [[120, 120], [168, 120], [120, 166], [166, 166], [66, 60], [222, 60], [66, 222], [222, 222], [276, 160], [276, 182], [66, 120], [222, 114], [120, 60], [174, 222]] as const) g.lantern(x, y, dusk);
  for (let k = 0; k < 60; k++) { const x = 6 + noise(k, 21) * 276, y = 6 + noise(k, 22) * 276; if (onPath(x, y, 3) || onSite(x, y, 1) || Math.hypot(x - px, y - py) < 30) continue; if (k % 3) g.bush(x, y, 2.2 + noise(k, 23) * 2, LEAF, k % 4 ? 0 : 0xf0e6c0); else g.oak(x, y, 5 + noise(k, 24) * 2, leaf(noise(k, 25))); }
  // Puesto junto a la plaza
  { const x = 119, y = 134; for (const [a, b] of [[0, 0], [12, 0], [0, 9], [12, 9]] as const) post(x - 2 + a - 6, y + b, 0, 12, 0x6b4d30); box(x - 8, y + 3, 12, 5, 0, 5, planks(0xa87c4c)); cover(x - 10, y - 2, 17, 14, (_, q) => 16 - (q - y + 2) * 0.35, (u) => (Math.floor(u / 3) % 2 ? 0xe0d4b4 : 0x8e3f46), 2); for (let k = 0; k < 4; k++) ball(x - 6 + k * 2.6, y + 6, 7, 1.5, [0xd87a3a, 0x8aa84a, 0xb84a3a, 0xd8b84a][k]!, 0.1); }

  // --- Fuera del recinto ---
  at('forest'); for (let k = 0; k < 120; k++) { const x = -14 - noise(k, 1) * 220, y = 14 + noise(k, 2) * 270; if (onSite(x, y, 6) || !onLand(x, y, 9) || onPath(x, y, 5)) continue; const s = 9 + noise(k, 3) * 5; if (noise(k, 4) > 0.42) g.pine(x, y, s + 5, mul(FIR, 0.88 + 0.24 * noise(k, 5))); else g.oak(x, y, s, leaf(noise(k, 6))); }
  for (let k = 0; k < 5; k++) for (let a = 0; a < 9; a++) ball(-13 + a, 118 + k * 3.4 - (k > 2 ? 8 : 0), 2 + (k > 2 ? 3.4 : 0), 1.9, a === 8 ? 0xd8b078 : 0x7a5836, 0.2);
  g.pen.id = 0;
  for (let k = 0; k < 190; k++) { const x = -60 + noise(k, 11) * 540, y = -170 + noise(k, 12) * 640; if (!onLand(x, y, 12) || Math.hypot(x - 446, y - ROAD) < 34 || onSite(x, y, 8) || (x > -12 && x < S + 14 && y > -12 && y < S + 14) || Math.abs(x - wave(y) - 13) < 26 || onPath(x, y, 8) || (x > 160 && x < 330 && y < -4) || (x > 30 && x < 190 && y > 290 && y < 366) || (x < -6 && y > 10 && y < 284)) continue; const q = noise(k, 13); if (q > 0.56) g.pine(x, y, 13, mul(FIR, 0.9 + 0.2 * noise(k, 15))); else if (q > 0.32) g.oak(x, y, 9 + noise(k, 14) * 3, leaf(noise(k, 15))); else if (q > 0.18) { g.rock(x, y, 5); g.rock(x + 6, y - 2, 3.4); g.bush(x - 3, y + 4, 3, G3); } else { g.bush(x, y, 4.5, LEAF, 0xe8d860); g.bush(x + 5, y - 3, 3.4, mul(LEAF, 0.9)); } }
  // Cantera: riscos en terrazas, bocamina, raíles y alguna veta
  at('mine'); const cliff: Tex = (u, z) => mul(noise(u / 9, z / 7) > 0.5 ? 0x9a9484 : 0x857f70, 0.78 + 0.34 * patch(u, z * 1.4, 4) + (z % 11 < 1 ? -0.16 : 0));
  for (const [x, y, w, d, h] of [[200, -94, 58, 34, 50], [190, -80, 40, 28, 33], [244, -74, 28, 22, 24], [180, -62, 30, 22, 19]] as const) { const f = (a: number, b: number) => h - patch(a, b, 13) * 9; walls(x, y, w, d, 0, f, cliff); cover(x, y, w, d, f, (u, k) => mul(mix(G1, 0x8d8878, patch(u, k, 9) > 0.62 ? 0.6 : 0), 0.9 + 0.2 * noise(u, k)), 1); }
  for (let a = -9; a <= 9; a++) for (let z = 0; z < 19 - Math.abs(a) / 3; z++) put(230 + a, -51, z, Math.abs(a) > 6 || z > 14 ? (z % 4 === 0 ? 0x6b4d30 : 0x92693f) : 0x1f1a1c, 0, 4); g.lantern(242, -48, dusk, 12);
  for (let y = -50; y < -14; y++) { put(226, y, 0, 0x6a6a6e, 0, 1); put(234, y, 0, 0x6a6a6e, 0, 1); if (y % 5 === 0) for (let a = -2; a < 11; a++) put(225 + a, y, 0, 0x5b4028, 0, 0.6); } box(226, -34, 8, 11, 2, 7, planks(0x7a5836)); for (let k = 0; k < 6; k++) ball(228 + (k % 2) * 4, -32 + k * 1.6, 10, 2.6, k % 3 ? 0x8d8b80 : 0x7fb0c8, 0.3);
  for (const [x, y, q] of [[208, -42, 1], [214, -38, 0.6], [258, -44, 0.8]] as const) g.crystal(x, y, 13 * q, 2.6 * q, 0x6a9cb4, dusk ? 0x5a9ac0 : 0);
  for (let k = 0; k < 9; k++) g.rock(190 + noise(k, 41) * 96, -30 + noise(k, 42) * 18, 2.5 + noise(k, 43) * 3);
  // Portal: el camino de Europa sale de un círculo de piedra
  at('yard'); g.pen.id = 0; { const x = 446, y = ROAD, r = 17; for (let q = 0; q < 24; q += 0.5) ring(x, y, q, 0, 2, (a, b, t) => put(a, b, 0, mul(snow ? 0xc0c2bc : 0x9a9484, 0.8 + 0.3 * noise(t / 14, q / 4)), 0, 0.1)); for (let a = -r - 5; a <= r + 5; a += 0.5) for (let z = 0; z <= r * 2 + 7; z++) { const e = Math.hypot(a, z - r - 1); if (e > r && e < r + 5) for (let t = 0; t < 5; t++) { const rune = t === 4 && Math.floor((Math.atan2(z - r, a) * r) / 5) % 2 === 0 && e > r + 1.5 && e < r + 3.5; put(x + t, y + a, z, rune ? ARC : g.white(mul(stone(0xa19a88)(Math.floor(a + 60), z), t === 4 ? 0.8 : 1.1), a, z, 0.6), rune && dusk ? ARC : 0); } else if (e < r) { const s2 = patch(Math.atan2(z - r, a) * 14 + e * 0.8 + 90, e, 4); if (s2 > (dusk ? 0.4 : 0.55)) put(x + 1, y + a, z, mix(0x2f5a96, 0xbfe0f8, s2 * s2), dusk ? 0x5a9ae0 : 0x406090); } } }
  // Puente de piedra, juncos y barca
  at('river'); const deck = (x: number) => 1 + 9 * Math.sin((Math.PI * Math.max(0, Math.min(58, x - 327))) / 58);
  g.pen.id = 0; for (let x = 327; x <= 385; x += 0.5) { for (let y = ROAD - 9; y <= ROAD + 9; y += 0.5) put(x, y, deck(x), g.white(stone(0xb0a892)(Math.floor(x), Math.floor(y)), x, y, 0.5), 0, 0.4); for (const y of [ROAD - 9, ROAD + 10]) for (let z = -4; z < deck(x) + 5; z++) { const e = Math.abs(x - 356) / 15; if (z < 6 * Math.sqrt(Math.max(0, 1 - e * e)) + 0.5 && y > ROAD) { if (e < 1) continue; } if (z >= 0 || e < 1.4) put(x, y, z, stone(0xa09882)(Math.floor(x), z + 9), 0, 0.5); } }
  at('river'); for (let k = 0; k < 32; k++) { const y = -70 + k * 14, x = wave(y) + (k % 2 ? -2 : 27); if (Math.abs(y - ROAD) < 18 || !onLand(x, y, 6)) continue; for (let j = 0; j < 4; j++) for (let z = 0; z < 6 + j * 1.5; z++) put(x + j * 1.5, y - j, z, z > 5 + j ? 0x7a5230 : snow ? 0xa8b09a : 0x6f8a42, 0, 1); }
  { const y = 100, x = wave(y) + 9; for (let a = -9; a <= 9; a++) for (let b = -3; b <= 3; b++) { const e = 1 - (a / 10) ** 2; if (Math.abs(b) <= 3.4 * e) { const rim = Math.abs(b) > 2.6 * e || Math.abs(a) > 8; for (let z = 0; z < (rim ? 4 : 1); z++) put(x + b, y + a, z, rim ? (z === 3 ? 0xb58a53 : 0x7d5530) : 0x5b4028, 0, 1.5); } } for (let a = 0; a < 14; a++) put(x + 4 + a * 0.5, y - 2, 3 + a * 0.6, 0xa87c4c, 0, 4); }
  // Huerto
  at('garden'); const crops: Record<string, number> = { cereal: 0xd2b048, vegetable: 0x6fa845, legume: 0x86b058, herbs: 0x7f9f5f, ripe: 0xe0a63a };
  v.plots.forEach((p, k) => { const x = 58 + (k % 3) * 34, y = 302 + Math.floor(k / 3) * 28; floor(x, y, 28, 22, (a, b) => mul((b - y) % 5 < 2 ? 0x5e4028 : 0x7d5836, 0.88 + 0.24 * noise(a, b))); for (let q = 3; q < 22; q += 5) for (let a = 2; a < 27; a += p === 'cereal' || p === 'ripe' ? 1.5 : 4) { if (!p) continue; const c = crops[p] ?? 0x6fa845; if (p === 'cereal' || p === 'ripe') for (let z = 0; z < 8 + noise(a, q) * 3; z++) put(x + a, y + q, z, mul(c, z > 6 ? 1.15 : 0.8), 0, 0.5); else g.bush(x + a, y + q, 2.3, c, p === 'herbs' ? 0xb58ae0 : p === 'legume' ? 0xf0f0e0 : 0xd84a3a); } g.fence(x - 1, y - 1, x + 29, y - 1, 4); g.fence(x - 1, y - 1, x - 1, y + 23, 4); });
  { const x = 168, y = 312; if (v.plots.length) { post(48, 312, 0, 17, 0x6b4d30); for (let a = -6; a <= 6; a++) put(48 + a, 312, 12, 0x6b4d30, 0, 1); for (let z = 6; z < 13; z++) for (let a = -3; a <= 3; a++) put(48 + a, 312, z, 0x7a5a44, 0, 1); ball(48, 312, 15, 2.6, 0xe0c890, 0.1); } cone(x, y, 8, 0, 15, thatch(0xd8b050), 0.65); cone(x + 13, y + 6, 6, 0, 11, thatch(0xcfa548), 0.65); }

  // --- De noche, las aldeas del valle ---
  g.pen.id = 0; if (v.slot > 1) for (let k = 0; k < 90; k++) { const c = k % 9, sx = Math.floor(noise(c, 61) * W + (noise(k, 62) - 0.5) * 34), sy = Math.floor(30 + noise(c, 63) * (H - 60) + (noise(k, 64) - 0.5) * 14), i = sy * W + sx; if (sx > 0 && sx < W && g.depth[i] === -1e6 && !g.places[i] && (!EDGE[sx]![1] || sy < EDGE[sx]![0] - 8 || sy > EDGE[sx]![1] + 100)) g.dot(sx, sy, 0, 0xffd890, 0xd89a50, 3); }

  // --- Gente: un mago de sombrero picudo por persona, con su túnica ---
  const MAGE = ['....k....', '...kak...', '..kabk...', '..kabbk..', '.kaabbbk.', 'kaabbbbbk', '.kssssk..', '.kseesk..', '.kaabck..', 'kaabbcck.', 'kaabbcck.', 'ksabbcsk.', '.kabbck..', '.kabbcck.', '.kaabbck.', '..kkkkk..'];
  for (const p of PLACES) (v.people[p] ?? []).forEach((m, k) => {
    at(p); const from = spotOf(p, v.sites); if (!from) return; const [x0, y0] = from, x = x0 + (k % 4) * 11 - Math.floor(k / 4) * 2, y = y0 + Math.floor(k / 4) * 10 - (k % 4) * 2, [sx, sy] = project(x, y), c = m.cloth.map((q) => parseInt(q, 16));
    for (let a = -4; a < 7; a++) for (let b = -1; b < 2; b++) if (Math.abs(a - 1) + Math.abs(b) * 2 < 6) { const i = (Math.floor(sy) + b) * W + Math.floor(sx) + a; if (g.flat[i] === 2) g.color[i] = mul(g.color[i]!, 0.7); }
    MAGE.forEach((row, j) => [...row].forEach((q, i) => { if (q !== '.') g.dot(Math.floor(sx) - 4 + i, Math.floor(sy) - 14 + j, x + y + 9, q === 'a' ? c[2]! : q === 'b' ? c[1]! : q === 'c' ? c[0]! : q === 's' ? parseInt(m.skin, 16) : q === 'e' ? 0x2a1c22 : mul(c[0]!, 0.45), 0, 1); }));
  });
  return { rgba: g.finish(v.slot), places: g.places };
}
