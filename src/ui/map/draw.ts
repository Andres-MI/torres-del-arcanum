/**
 * Plano isométrico de la escuela, píxel a píxel. Función pura: el mismo estado da siempre el mismo dibujo.
 * Coordenadas del mundo: x baja hacia la derecha, y baja hacia la izquierda, z sube.
 * Cada punto guarda su profundidad y a qué lugar pertenece, para tapar bien y saber qué se toca.
 */
export const W = 400, H = 272;
const OX = 200, OY = 58, SIZE = 180;
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type View = {
  slot: number; season: Season;
  buildings: Record<string, { level: number; works: boolean }>;
  plots: string[];
  /** Colores de túnica (oscuro, medio, claro) y piel de quienes están en cada lugar. */
  people: Record<string, { cloth: string[]; skin: string }[]>;
};
/** Todo lo que se puede tocar. El índice + 1 es su número en la capa de lugares. */
export const PLACES = ['tower', 'library', 'dormitory', 'laboratory', 'infirmary', 'workshop', 'hearth', 'meditationHall', 'refectory', 'kitchen', 'warehouse', 'mill', 'granary', 'stoneGarden', 'cellar', 'pens', 'mausoleum', 'garden', 'forest', 'river', 'mine', 'yard'] as const;
export type Place = (typeof PLACES)[number];

type Shape = 'gable' | 'hip' | 'round' | 'open' | 'low';
type Lot = { x: number; y: number; w: number; d: number; h: number; wall: number; roof: number; shape: Shape; turn?: boolean };
const STONE = 0xa9a694, WARM = 0xc0a883, BRICK = 0xa8705a, PLASTER = 0xd3c8a8, WOOD = 0x8a6440;
const SLATE = 0x4c6a86, MOSS = 0x5f7f49, TILE = 0xa94a35, PLUM = 0x70508c, TEAL = 0x3b8582, STRAW = 0xb08b48;
/** Los altos atrás y los bajos delante, para que ninguno tape a otro. */
export const LOTS: Record<string, Lot> = {
  tower: { x: 12, y: 12, w: 34, d: 34, h: 40, wall: STONE, roof: SLATE, shape: 'round' },
  library: { x: 74, y: 10, w: 32, d: 24, h: 24, wall: WARM, roof: PLUM, shape: 'gable' },
  dormitory: { x: 10, y: 74, w: 24, d: 34, h: 20, wall: PLASTER, roof: TILE, shape: 'gable', turn: true },
  laboratory: { x: 114, y: 8, w: 24, d: 24, h: 22, wall: STONE, roof: TEAL, shape: 'round' },
  infirmary: { x: 10, y: 116, w: 24, d: 26, h: 17, wall: PLASTER, roof: TEAL, shape: 'gable', turn: true },
  workshop: { x: 146, y: 10, w: 24, d: 22, h: 14, wall: BRICK, roof: SLATE, shape: 'gable' },
  hearth: { x: 10, y: 150, w: 20, d: 20, h: 14, wall: BRICK, roof: TILE, shape: 'hip' },
  meditationHall: { x: 72, y: 46, w: 28, d: 28, h: 13, wall: WARM, roof: TEAL, shape: 'hip' },
  refectory: { x: 46, y: 76, w: 24, d: 32, h: 13, wall: WARM, roof: MOSS, shape: 'gable', turn: true },
  kitchen: { x: 46, y: 118, w: 22, d: 22, h: 13, wall: BRICK, roof: TILE, shape: 'gable' },
  warehouse: { x: 114, y: 44, w: 30, d: 22, h: 14, wall: WOOD, roof: STRAW, shape: 'gable' },
  mill: { x: 152, y: 46, w: 18, d: 18, h: 24, wall: PLASTER, roof: TILE, shape: 'round' },
  granary: { x: 44, y: 150, w: 22, d: 20, h: 17, wall: WOOD, roof: STRAW, shape: 'gable' },
  stoneGarden: { x: 122, y: 80, w: 26, d: 26, h: 0, wall: STONE, roof: MOSS, shape: 'low' },
  cellar: { x: 80, y: 126, w: 20, d: 18, h: 7, wall: STONE, roof: MOSS, shape: 'gable' },
  pens: { x: 78, y: 152, w: 44, d: 20, h: 0, wall: WOOD, roof: STRAW, shape: 'open' },
  mausoleum: { x: 134, y: 124, w: 22, d: 20, h: 11, wall: STONE, roof: SLATE, shape: 'gable' },
};
/** Dónde se colocan las personas de cada lugar (delante de la puerta) y dónde va su rótulo. */
export const SPOTS: Record<Place, [number, number]> = {
  ...(Object.fromEntries(Object.entries(LOTS).map(([id, l]) => [id, [l.x + 4, l.y + l.d + 5]])) as Record<Place, [number, number]>),
  pens: [84, 160], stoneGarden: [128, 92], garden: [62, 236], forest: [-30, 118], river: [193, 62], mine: [112, -20], yard: [84, 96],
};
export const project = (x: number, y: number, z = 0): [number, number] => [OX + x - y, OY + (x + y) / 2 - z];

const noise = (x: number, y: number): number => { let h = (Math.floor(x) * 374761393 + Math.floor(y) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const mul = (c: number, k: number): number => { const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))); return (f(c >> 16) << 16) | (f((c >> 8) & 255) << 8) | f(c & 255); };
const hex = (s: string): number => parseInt(s, 16);

export function draw(v: View): { rgba: Uint8ClampedArray<ArrayBuffer>; places: Uint8Array } {
  const color = new Uint32Array(W * H), depth = new Float32Array(W * H).fill(-1e9), glow = new Uint8Array(W * H), places = new Uint8Array(W * H);
  let id = 0;
  const put = (x: number, y: number, z: number, c: number, lit = 0, near = 0) => {
    const sx = Math.floor(OX + x - y), sy = Math.floor(OY + (x + y) / 2 - z), i = sy * W + sx, d = x + y + near;
    if (sx < 0 || sy < 0 || sx >= W || sy >= H || d < depth[i]!) return;
    depth[i] = d; color[i] = c; glow[i] = lit; places[i] = id;
  };
  const snow = v.season === 'winter', busy = (p: string) => (v.people[p]?.length ?? 0) > 0;
  const GRASS = { spring: 0x6d9446, summer: 0x8a9a45, autumn: 0x94894e, winter: 0xc3ccc6 }[v.season], LEAF = { spring: 0x4f8a3e, summer: 0x3f7440, autumn: 0xb4662c, winter: 0x7d8f86 }[v.season];

  // --- Suelo: se recorre cada píxel de la pantalla ---
  for (let sy = 0; sy < H; sy++) for (let sx = 0; sx < W; sx++) {
    const a = sx - OX, b = 2 * (sy - OY), x = (a + b) / 2, y = (b - a) / 2, n = noise(x / 2, y / 2), i = sy * W + sx;
    const inside = x >= 0 && y >= 0 && x < SIZE && y < SIZE, wave = 207 + Math.sin(y / 17) * 5;
    let c = mul(GRASS, n < 0.1 ? 0.9 : n > 0.94 ? 1.1 : 1), p = 0;
    if (x > wave - 3 && x < wave + 21) c = mul(0x8b8158, n < 0.2 ? 0.9 : 1);
    if (x > wave && x < wave + 18) { c = noise(x / 2, y / 9) > 0.88 ? 0x8fc0c6 : 0x467f94; p = PLACES.indexOf('river') + 1; }
    const path = Math.abs(y - 112) < 5 + (n > 0.8 ? 1 : 0) && x > 100;
    if (path) { c = mul(x > wave - 5 && x < wave + 23 ? WOOD : 0xa38a5c, x > wave - 5 && x < wave + 23 && Math.floor(x) % 4 === 0 ? 0.75 : n < 0.15 ? 0.92 : 1); p = 0; }
    if (inside) {
      const walk = path || Math.abs(x - 108) < 5 || Math.abs(y - 112) < 4 || Math.abs(x - 39) < 4 || Math.abs(y - 39) < 4 || Math.hypot(x - 88, y - 98) < 17;
      c = walk ? mul(snow ? 0xb5ae98 : 0xb39a6a, n < 0.14 ? 0.9 : n > 0.93 ? 1.08 : 1) : mul(GRASS, n < 0.12 ? 0.9 : 0.97);
      p = PLACES.indexOf('yard') + 1;
    }
    if (x < -8 && y > 34 && y < 172) p = PLACES.indexOf('forest') + 1;
    if (y < -6 && x > 76 && x < 152) { p = PLACES.indexOf('mine') + 1; if (n > 0.8) c = 0x8d8a7c; }
    color[i] = c; places[i] = p; depth[i] = x + y - 0.6;
  }

  // --- Piezas ---
  const lamp = 0xffd36b;
  /** Prisma: cara izquierda clara, derecha en sombra. `paint` decide el color de cada punto de la pared. */
  const block = (x0: number, y0: number, w: number, d: number, z0: number, z1: (x: number, y: number) => number, paint: (a: number, z: number, side: 0 | 1, len: number) => [number, number?]) => {
    for (let a = 0; a <= w; a++) for (let z = z0; z < z1(x0 + a, y0 + d); z++) { const [c, l] = paint(a, z, 0, w); put(x0 + a, y0 + d, z, c, l); }
    for (let a = 0; a <= d; a++) for (let z = z0; z < z1(x0 + w, y0 + a); z++) { const [c, l] = paint(a, z, 1, d); put(x0 + w, y0 + a, z, l ? c : mul(c, 0.76), l); }
  };
  const cap = (x0: number, y0: number, w: number, d: number, zf: (x: number, y: number) => number, c: number, white = true) => {
    for (let x = 0; x <= w; x += 0.5) for (let y = 0; y <= d; y += 0.5) {
      const X = x0 + x, Y = y0 + y, z = zf(X, Y), dx = zf(X + 0.5, Y) - z, dy = zf(X, Y + 0.5) - z, row = Math.floor(z) % 3 === 0;
      const base = snow && white && noise(X / 3, Y / 3) > 0.22 ? 0xe4ebea : mul(c, row ? 0.86 : noise(X, Y) > 0.88 ? 1.12 : 1);
      put(X, Y, z, mul(base, dx < 0 ? 0.76 : dy < 0 ? 1.05 : 0.92), 0, 0.3);
    }
  };
  const masonry = (wall: number, h: number, on: boolean) => (a: number, z: number, side: 0 | 1, len: number): [number, number?] => {
    const mid = Math.floor(len / 2);
    if (side === 0 && Math.abs(a - mid) < 3 && z < 8) return [z === 7 || Math.abs(a - mid) === 2 ? mul(wall, 0.6) : 0x4a3222];
    const k = a % 7, f = z % 11;
    if (z < h - 1 && (k === 3 || k === 4) && f >= 5 && f <= 8 && a > 1 && a < len - 1 && !(side === 0 && Math.abs(a - mid) < 4 && z < 10)) return on ? [lamp, 1] : [0x35404a];
    const brick = z % 4 === 0 || (a + (Math.floor(z / 4) % 2) * 3) % 6 === 0;
    return [mul(wall, z < 2 ? 0.75 : brick ? 0.91 : noise(a, z) > 0.9 ? 1.08 : 1)];
  };
  const tube = (cx: number, cy: number, r: number, z0: number, z1: number, wall: number, on: boolean) => {
    for (let t = 0; t < 360; t += 1.5) { const u = Math.cos((t * Math.PI) / 180), w = Math.sin((t * Math.PI) / 180); if (u + w < -0.1) continue;
      const a = Math.floor((t * Math.PI * r) / 180), k = 0.86 + 0.2 * (w - u) * 0.7;
      for (let z = z0; z < z1; z++) { const win = a % 9 < 2 && z % 14 > 6 && z % 14 < 11, brick = z % 4 === 0 || (a + (Math.floor(z / 4) % 2) * 3) % 6 === 0;
        put(cx + u * r, cy + w * r, z, win ? (on ? lamp : 0x35404a) : mul(wall, k * (brick ? 0.91 : 1)), win && on ? 1 : 0); } }
  };
  const cone = (cx: number, cy: number, r: number, z0: number, h: number, c: number) => {
    for (let k = 0; k <= h; k += 0.5) { const q = r * (1 - k / h); for (let t = 0; t < 360; t += 2) { const u = Math.cos((t * Math.PI) / 180), w = Math.sin((t * Math.PI) / 180);
      const base = snow && noise(t / 14, k / 2) > 0.35 ? 0xe4ebea : mul(c, Math.floor(k) % 4 === 0 ? 0.85 : 1); put(cx + u * q, cy + w * q, z0 + k, mul(base, 0.88 + 0.17 * (w - u)), 0, 0.4); } }
  };
  const post = (x: number, y: number, z0: number, z1: number, c: number) => { for (let z = z0; z < z1; z++) { put(x, y, z, c, 0, 1); put(x + 1, y, z, mul(c, 0.75), 0, 1); } };
  const tree = (x: number, y: number, s: number, c = LEAF) => {
    post(x, y, 0, 5, 0x5c432c);
    for (let k = 0; k < 3; k++) for (let q = 0; q < s; q += 0.5) for (let t = 0; t < 360; t += 6) { const r = (s - q) * (1 - k * 0.2) * 0.62, u = Math.cos(t), w = Math.sin(t); put(x + u * r, y + w * r, 4 + k * s * 0.62 + q, mul(snow && noise(t, q + k) > 0.55 ? 0xe4ebea : c, 0.85 + 0.2 * (w - u) + 0.1 * noise(t, k)), 0, 0.5); }
  };
  const rope = (x0: number, y0: number, w: number, d: number, z: number, c: number) => {
    for (let a = 0; a <= w; a++) { put(x0 + a, y0, z, c); put(x0 + a, y0 + d, z, c); } for (let a = 0; a <= d; a++) { put(x0, y0 + a, z, c); put(x0 + w, y0 + a, z, c); }
    for (const [x, y] of [[x0, y0], [x0 + w, y0], [x0, y0 + d], [x0 + w, y0 + d]] as const) post(x, y, 0, z + 2, c);
  };
  const floor = (x0: number, y0: number, w: number, d: number, c: number) => { for (let x = 0; x <= w; x += 0.5) for (let y = 0; y <= d; y += 0.5) put(x0 + x, y0 + y, 0, mul(c, noise(x0 + x, y0 + y) < 0.15 ? 0.88 : 1), 0, 0.1); };

  // --- Muralla, con la puerta en el camino ---
  const crown = (a: number, h: number) => h + (a % 8 < 5 ? 3 : 0), stones = (a: number, z: number): number => mul(0x9c9a8a, z % 4 === 0 || (a + (Math.floor(z / 4) % 2) * 4) % 8 === 0 ? 0.88 : 1);
  id = 0;
  for (let a = 0; a <= SIZE; a++) {
    for (let z = 0; z < crown(a, 13); z++) { put(a, 1, z, stones(a, z)); put(1, a, z, mul(stones(a, z), 0.76)); }
    for (let z = 0; z < crown(a, 9); z++) { put(a, SIZE, z, stones(a, z)); if (Math.abs(a - 112) > 6) put(SIZE, a, z, mul(stones(a, z), 0.76)); }
  }
  for (const [x, y, h] of [[0, 0, 20], [SIZE, 0, 17], [0, SIZE, 17], [SIZE, SIZE, 14], [SIZE, 103, 15], [SIZE, 121, 15]] as const) { tube(x, y, 5, 0, h, 0x9c9a8a, false); cone(x, y, 7, h, 9, SLATE); }

  // --- Edificios ---
  for (const [name, l] of Object.entries(LOTS)) {
    const b = v.buildings[name] ?? { level: 0, works: false }, on = busy(name), n = b.level;
    id = PLACES.indexOf(name as Place) + 1;
    if (!n) { floor(l.x, l.y, l.w, l.d, snow ? 0xa89f8b : 0x94794c); rope(l.x + 1, l.y + 1, l.w - 2, l.d - 2, 3, 0xd9c48f); if (!b.works) { post(l.x + l.w / 2, l.y + l.d / 2, 0, 7, WOOD); for (let a = -4; a < 5; a++) for (let z = 6; z < 11; z++) put(l.x + l.w / 2 + a, l.y + l.d / 2 + 1, z, z === 8 && Math.abs(a) < 3 ? 0x6b5133 : 0xcdb583, 0, 2); } }
    else if (l.shape === 'round') {
      const cx = l.x + l.w / 2, cy = l.y + l.d / 2, r = (Math.min(l.w, l.d) / 2) * 0.72, h = l.h + (n - 1) * 5;
      if (name === 'tower') {
        const g = (_: number, y: number) => 14 + Math.max(0, 8 - Math.abs(y - cy) * 0.8);
        block(l.x, l.y + 5, l.w, l.d - 6, 0, g, masonry(l.wall, 14, on)); cap(l.x - 1, l.y + 3, l.w + 2, l.d - 2, g, l.roof);
        tube(cx, cy, 9, 0, h, l.wall, on); tube(cx, cy, 11, h - 5, h, mul(l.wall, 1.08), false); cone(cx, cy, 13, h, 24, l.roof);
        for (let k = 1; k < n; k++) { const q = k % 2 ? [l.x + l.w, l.y + 6] : [l.x + 5, l.y + l.d]; tube(q[0]!, q[1]!, 4, 0, 20 + k * 3, l.wall, on); cone(q[0]!, q[1]!, 6, 20 + k * 3, 11, l.roof); }
        for (let z = 0; z < 8; z++) for (let a = 0; a < 7 - Math.abs(z - 4); a++) put(cx + a, cy, h + 24 + z, 0xe0a63a, 0, 9);
        post(cx, cy, h + 22, h + 33, 0x3a3a3a);
      } else { tube(cx, cy, r, 0, h, l.wall, on); cone(cx, cy, r + 2.5, h, name === 'mill' ? 10 : 14, l.roof); }
      if (name === 'mill') for (let q = 0; q < 4; q++) for (let k = 2; k < 15; k++) for (let j = 0; j < 4; j++) { const t = 0.5 + (q * Math.PI) / 2, u = Math.cos(t) * k - Math.sin(t) * j, z = Math.sin(t) * k + Math.cos(t) * j; put(cx + u, cy + r + 2, h - 3 + z, j === 0 ? WOOD : 0xe9dfbd, 0, 6); }
      if (name === 'laboratory') { tube(cx + 9, cy + 7, 4, 0, 13, 0xb87a45, on); cone(cx + 9, cy + 7, 4, 13, 5, 0xd79a55); for (const [k, q] of [[0, 3], [3, 4], [7, 3], [11, 5]] as const) for (let t = 0; t < 360; t += 12) for (let e = 0; e < q; e++) put(cx + (Math.cos(t) * e) + k / 3, cy, h + 16 + k + Math.sin(t) * e, e > q - 2 ? 0x6fae8a : 0xa5dcae, on ? 1 : 0, 9); }
    } else if (l.shape === 'open') {
      floor(l.x, l.y, l.w, l.d, 0x9a7c4c); for (const z of [3, 6]) rope(l.x, l.y, l.w, l.d, z, WOOD); for (let a = 0; a <= l.w; a += 7) post(l.x + a, l.y + l.d, 0, 8, WOOD);
      const g = (_: number, y: number) => 9 - (y - l.y) * 0.3; block(l.x, l.y, 9 + n * 4, 8, 0, g, (a) => [mul(WOOD, a % 3 === 0 ? 0.8 : 1)]); cap(l.x - 1, l.y - 1, 11 + n * 4, 11, g, STRAW);
      for (let k = 0; k < 5; k++) { const x = l.x + 24 + ((k * 9) % 18), y = l.y + 5 + ((k * 7) % 12); for (let a = 0; a < 4; a++) for (let z = 1; z < 4; z++) put(x + a, y, z, [0xe8e0cb, 0xcf5a33, 0x7d9a55][k % 3]!, 0, 1); put(x + 4, y, 4, [0xe8e0cb, 0xcf5a33, 0x7d9a55][k % 3]!, 0, 1); }
    } else if (l.shape === 'low') {
      floor(l.x, l.y, l.w, l.d, snow ? 0xdcdccb : 0xcdbf93); rope(l.x, l.y, l.w, l.d, 1, 0x8d8a7c);
      for (let q = 6; q < 13; q += 3) for (let t = 0; t < 360; t += 4) put(l.x + 13 + Math.cos((t * Math.PI) / 180) * q, l.y + 13 + Math.sin((t * Math.PI) / 180) * q, 0, 0xa8986b, 0, 0.2);
      for (let k = 0; k < 2 + n; k++) { const x = l.x + 6 + ((k * 11) % 17), y = l.y + 6 + ((k * 7) % 15); for (let t = 0; t < 360; t += 8) for (let q = 0; q < 1; q += 0.12) { const u = Math.cos(t), w = Math.sin(t); put(x + u * 4 * (1 - q * q), y + w * 3 * (1 - q * q), q * (6 + k), mul(0x85877f, 0.88 + 0.2 * (w - u)), 0, 0.5); } }
    } else {
      const h = l.h + (n - 1) * 5, m = l.turn ? l.x + l.w / 2 : l.y + l.d / 2, half = (l.turn ? l.w : l.d) / 2, k = 0.85;
      const g = l.shape === 'hip' ? (x: number, y: number) => h + Math.max(0, Math.min(l.w / 2 - Math.abs(x - l.x - l.w / 2), l.d / 2 - Math.abs(y - l.y - l.d / 2))) * 0.9 : (x: number, y: number) => h + (half - Math.abs((l.turn ? x : y) - m)) * k;
      block(l.x, l.y, l.w, l.d, 0, (x, y) => (l.shape === 'hip' ? h : g(x, y)), masonry(l.wall, h, on)); cap(l.x - 2, l.y - 2, l.w + 4, l.d + 4, g, l.roof);
      if (['kitchen', 'hearth', 'refectory', 'workshop'].includes(name)) {
        const x = l.x + l.w * 0.7, y = l.y + l.d * 0.3, t = h + 15; block(x, y, 4, 4, h, () => t, (_, z) => [mul(0x8b6a5c, z % 3 === 0 ? 0.85 : 1)]);
        if (on || name === 'hearth') for (let q = 0; q < 26; q++) for (let j = 0; j < 3 + q / 6; j++) if (noise(q, j) > 0.12) put(x + 2 + Math.sin(q / 4) * 2 + j + q / 5, y, t + 1 + q, 0xd8d6cc, 0, 8);
      }
      if (name === 'meditationHall') { const cx = l.x + l.w / 2, cy = l.y + l.d / 2; for (let q = 0; q < 1; q += 0.04) for (let t = 0; t < 360; t += 3) { const u = Math.cos(t), w = Math.sin(t); put(cx + u * 7 * Math.sqrt(1 - q * q), cy + w * 7 * Math.sqrt(1 - q * q), h + 9 + q * 9, mul(0xd6a044, 0.85 + 0.2 * (w - u)), 0, 6); } }
      if (name === 'library') for (let k2 = 0; k2 < 2; k2++) for (let a = 0; a < 5; a++) for (let z = 0; z < 6; z++) put(l.x + 7 + k2 * 13 + a, l.y + l.d + 1, h - 1 + z - Math.abs(a - 2), z > 0 && z < 4 && a > 0 && a < 4 ? (on ? lamp : 0x6f86a8) : 0x4d3860, on ? 1 : 0, 3);
      if (name === 'infirmary') for (let a = -3; a < 4; a++) for (let z = -3; z < 4; z++) if (a === 0 || z === 0) { put(l.x + l.w / 2 + a, l.y + l.d + 1, h + 3 + z, 0xb83a34, 0, 3); }
      if (name === 'mausoleum') for (let k2 = 0; k2 < 4; k2++) for (let a = 0; a < 3; a++) for (let z = 0; z < 5; z++) put(l.x - 8 + (k2 % 2) * 5 + a, l.y + 4 + k2 * 5, z, z === 4 && a !== 1 ? 0x7f8279 : 0xb8b8aa, 0, 1);
      if (name === 'warehouse' || name === 'cellar') for (let k2 = 0; k2 < 3; k2++) block(l.x + l.w + 3, l.y + 2 + k2 * 6, 4, 4, 0, () => 4 + (k2 % 2) * 2, (_, z) => [mul(0xa47a48, z % 3 === 0 ? 0.75 : 1)]);
    }
    if (b.works) { const top = 14 + l.h + n * 4, c = 0xc99a56; for (let a = 0; a <= l.w + 4; a += 8) post(l.x - 2 + a, l.y + l.d + 4, 0, top, c); for (let a = 0; a <= l.d + 4; a += 8) post(l.x + l.w + 4, l.y - 2 + a, 0, top, c);
      for (let z = 9; z < top; z += 10) { for (let a = 0; a <= l.w + 5; a++) put(l.x - 2 + a, l.y + l.d + 4, z, 0xe0b873, 0, 2); for (let a = 0; a <= l.d + 5; a++) put(l.x + l.w + 4, l.y - 2 + a, z, 0xb98a49, 0, 2); } }
  }

  // --- Alrededores y patio ---
  id = PLACES.indexOf('forest') + 1;
  for (let k = 0; k < 34; k++) { const x = -16 - noise(k, 1) * 95, y = 38 + noise(k, 2) * 132; tree(x, y, 8 + noise(k, 3) * 5, noise(k, 4) > 0.7 ? mul(LEAF, 0.8) : LEAF); }
  id = 0; for (const [x, y] of [[-14, 8], [40, -22], [16, -34], [192, 160], [170, 196], [150, 206], [240, 60], [236, 160], [190, 20]] as const) tree(x, y, 9);
  id = PLACES.indexOf('mine') + 1;
  for (const [x, y, r, h] of [[104, -44, 22, 30], [130, -38, 18, 20], [86, -34, 14, 16]] as const) for (let q = 0; q < 1; q += 0.02) for (let t = 0; t < 360; t += 1.5) { const u = Math.cos((t * Math.PI) / 180), w = Math.sin((t * Math.PI) / 180), f = 1 - q + 0.12 * noise(t / 25, q * 6); put(x + u * r * f, y + w * r * f, q * h, mul(snow && q > 0.5 ? 0xe4ebea : 0x8a8478, 0.85 + 0.22 * (w - u) * (noise(t / 25, q * 6) > 0.5 ? 1 : 0.4))); }
  for (let a = -5; a < 6; a++) for (let z = 0; z < 12 - Math.abs(a) / 2; z++) put(106 + a, -20, z, Math.abs(a) > 3 || z > 9 ? WOOD : 0x1d1a1c, 0, 4);
  for (const [x, y] of [[122, -16], [126, -14], [90, -14]] as const) for (let q = 0; q < 7; q++) { put(x + (q % 2), y, q, 0x7fd0dd, 1, 2); put(x + 1 - (q % 2), y, q * 0.7, 0x4e9fb8, 1, 2); }
  id = PLACES.indexOf('yard') + 1;
  tube(88, 98, 6, 0, 5, 0xb3b0a0, false); for (let t = 0; t < 360; t += 5) for (let q = 0; q < 5; q += 0.5) put(88 + Math.cos(t) * q, 98 + Math.sin(t) * q, 4, 0x4b8ba0, 0, 0.5); post(82, 98, 5, 15, WOOD); post(94, 98, 5, 15, WOOD); cap(80, 93, 16, 10, (_, y) => 19 - Math.abs(y - 98) * 0.9, TILE);
  for (const [x, y] of [[152, 88], [160, 160], [166, 150], [60, 62]] as const) tree(x, y, 7);
  // Huerto, fuera de la muralla
  id = PLACES.indexOf('garden') + 1;
  const crops: Record<string, number> = { cereal: 0xd9b24a, vegetable: 0x6fae48, legume: 0x8dbb62, herbs: 0x9a78c0, ripe: 0xe3a53a };
  v.plots.forEach((p, k) => { const x = 40 + (k % 3) * 26, y = 189 + Math.floor(k / 3) * 24; floor(x, y, 22, 20, 0x74502f); rope(x, y, 22, 20, 2, 0x9b7a4a);
    for (let q = 3; q < 20; q += 4) for (let a = 1; a < 21; a++) { put(x + a, y + q, 0, 0x553821, 0, 0.3); if (p && a % 3) for (let z = 0; z < 4; z++) put(x + a, y + q, z, mul(crops[p] ?? 0x6fae48, z === 3 ? 1.15 : 0.85), 0, 0.5); } });

  // --- Gente: una figurita por mago, con el color de su túnica ---
  for (const p of PLACES) (v.people[p] ?? []).forEach((m, k) => {
    id = PLACES.indexOf(p) + 1;
    const [x0, y0] = SPOTS[p], x = x0 + (k % 4) * 7 + (p === 'yard' ? -14 : 0), y = y0 + Math.floor(k / 4) * 7 + (p === 'yard' ? 20 : 0), [sx, sy] = project(x, y), c = m.cloth.map(hex);
    ['..aa..', '.abba.', '.assa.', '.aeea.', 'abbbba', 'abccba', 'abccba', 'abbbba', '.abba.', '.k..k.'].forEach((row, j) => [...row].forEach((q, i) => {
      const px = Math.floor(sx) - 3 + i, py = Math.floor(sy) - 9 + j, n = py * W + px;
      if (q === '.' || px < 0 || px >= W || py < 0 || py >= H || depth[n]! > x + y + 5) return;
      color[n] = q === 'a' ? c[0]! : q === 'b' ? c[1]! : q === 'c' ? c[2]! : q === 'k' ? 0x2a2020 : q === 's' ? hex(m.skin) : 0x33242a; depth[n] = x + y + 5; glow[n] = 0; places[n] = id;
    }));
  });

  // --- Contorno y luz de la franja ---
  const light = [[1, 0.94, 0.95], [1, 1, 1], [1.05, 0.88, 0.76], [0.42, 0.5, 0.78]][v.slot]!, rgba = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const x = i % W, edge = [x > 0 ? i - 1 : i, x < W - 1 ? i + 1 : i, i - W].some((j) => j >= 0 && depth[i]! - depth[j]! > 9);
    const c = edge && !glow[i] ? mul(color[i]!, 0.55) : color[i]!, l = glow[i] && v.slot !== 1 ? [1, 1, 1] : light;
    rgba[i * 4] = (c >> 16) * l[0]!; rgba[i * 4 + 1] = ((c >> 8) & 255) * l[1]!; rgba[i * 4 + 2] = (c & 255) * l[2]!; rgba[i * 4 + 3] = 255;
  }
  return { rgba, places };
}
