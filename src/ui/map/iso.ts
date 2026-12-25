/**
 * Pincel isométrico, píxel a píxel. Coordenadas del mundo: x baja hacia la derecha, y baja hacia la izquierda, z sube.
 * Cada píxel guarda profundidad (qué tapa a qué), lugar (qué se toca) y luz propia. La luz viene de la izquierda.
 */
export const W = 680, H = 500, OX = 340, OY = 96;
export const project = (x: number, y: number, z = 0): [number, number] => [OX + x - y, OY + (x + y) / 2 - z];
export const noise = (x: number, y: number): number => { let h = (Math.floor(x) * 374761393 + Math.floor(y) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Ruido suave, para manchas grandes (musgo, hierba, tierra). */
export const patch = (x: number, y: number, s: number): number => {
  const X = x / s, Y = y / s, i = Math.floor(X), j = Math.floor(Y), f = X - i, g = Y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (noise(i, j) * (1 - u) + noise(i + 1, j) * u) * (1 - v) + (noise(i, j + 1) * (1 - u) + noise(i + 1, j + 1) * u) * v;
};
const clip = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));
export const mul = (c: number, k: number): number => (clip((c >> 16) * k) << 16) | (clip(((c >> 8) & 255) * k) << 8) | clip((c & 255) * k);
export const mix = (a: number, b: number, t: number): number => (clip((a >> 16) * (1 - t) + (b >> 16) * t) << 16) | (clip(((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t) << 8) | clip((a & 255) * (1 - t) + (b & 255) * t);

/** Textura: color según la posición a lo largo (u) y a lo alto (v). */
export type Tex = (u: number, v: number) => number;
const cells = (c: number, w: number, h: number, joint: number, vary: number): Tex => (u, v) => {
  const row = Math.floor(v / h), a = u + (row % 2) * (w / 2) + Math.floor(noise(row, 3) * 3), col = Math.floor(a / w);
  return mul(c, v - row * h < 1 || a - col * w < 1 ? joint : 1 - vary / 2 + vary * noise(col * 7, row * 13) + (v - row * h >= h - 1 ? 0.05 : 0));
};
export const stone = (c: number): Tex => cells(c, 8, 5, 0.78, 0.22);
export const rubble = (c: number): Tex => cells(c, 6, 4, 0.74, 0.34);
export const brick = (c: number): Tex => cells(c, 6, 3, 0.8, 0.2);
export const planks = (c: number): Tex => (u, v) => mul(c, u % 5 < 1 ? 0.62 : 0.88 + 0.2 * noise(u / 5, 1) + (noise(u, v / 5) > 0.86 ? -0.12 : 0));
export const timber = (c: number, h: number): Tex => (u, v) => {
  const a = u % 14, mid = Math.abs(v - h / 2) < 1.5, cross = Math.floor(u / 14) % 2 === 0 && v < h / 2 && Math.abs(a - (v * 28) / h) < 1.2;
  return a < 2 || v < 2 || mid || cross ? mul(0x5f422b, 0.9 + 0.2 * noise(u, v)) : mul(c, 0.93 + 0.12 * patch(u, v, 5));
};
const moss = (c: number, u: number, v: number, k: number) => (k && patch(u + 40, v + 9, 7) > 1 - k ? mix(c, 0x6d8a3a, 0.6) : c);
export const tiles = (c: number, m = 0): Tex => (u, v) => moss(cells(c, 4, 3, 0.7, 0.3)(u, v), u, v, m);
export const thatch = (c: number, m = 0): Tex => (u, v) => moss(mul(c, 0.78 + 0.34 * noise(u, v / 6) - (Math.floor(v) % 9 === 0 ? 0.12 : 0)), u, v, m);

export const LAMP = 0xffd27a;
export function scene(snow: boolean) {
  const n = W * H, color = new Uint32Array(n), depth = new Float32Array(n).fill(-1e9), glow = new Uint32Array(n), flat = new Uint8Array(n), places = new Uint8Array(n);
  const SO = 260, SW = 860, shade = new Uint8Array(SW * SW), smoke: [number, number, number, number, number][] = [];
  const pen = { id: 0 };
  /** Pinta en pantalla. `lit` es el color de la luz propia; `soft` evita el contorno. */
  const dot = (sx: number, sy: number, d: number, c: number, lit = 0, soft = 0) => {
    const i = sy * W + sx;
    if (sx < 0 || sy < 0 || sx >= W || sy >= H || d < depth[i]!) return;
    depth[i] = d; color[i] = c; glow[i] = lit; flat[i] = soft; places[i] = pen.id;
  };
  const cast = (x: number, y: number, z: number) => { const a = Math.floor(x + z * 0.36) + SO, b = Math.floor(y - z * 0.36) + SO; if (a >= 0 && b >= 0 && a < SW && b < SW) { shade[b * SW + a] = 1; shade[b * SW + a + 1] = 1; if (b + 1 < SW) shade[b * SW + SW + a] = 1; } };
  const put = (x: number, y: number, z: number, c: number, lit = 0, near = 0) => {
    if (z > 1) cast(x, y, z);
    dot(Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z), x + y + near, c, lit);
  };
  const white = (c: number, u: number, v: number, k = 0.3) => (snow && patch(u, v, 6) > k ? mix(c, 0xeaf0f2, 0.9) : c);

  // --- Superficies ---
  /** Paredes de una caja: izquierda clara, derecha en sombra. */
  const walls = (x0: number, y0: number, w: number, d: number, z0: number, top: number | ((x: number, y: number) => number), tex: (u: number, v: number, side: 0 | 1) => number | [number, number]) => {
    const h = typeof top === 'number' ? () => top : top;
    const one = (x: number, y: number, u: number, side: 0 | 1) => { for (let z = z0, t = h(x, y); z < t; z++) { const c = tex(u, z, side), base = typeof c === 'number' ? c : c[0], lit = typeof c === 'number' ? 0 : c[1]; put(x, y, z, lit ? base : mul(base, (side ? 0.72 : 1) * (z - z0 < 3 ? 0.86 : 1) * (t - z < 3 ? 0.88 : 1)), lit); } };
    for (let a = 0; a <= w; a++) one(x0 + a, y0 + d, a, 0);
    for (let a = 0; a <= d; a++) one(x0 + w, y0 + a, a, 1);
  };
  /** Tejado o cualquier superficie z = f(x, y), con alero grueso. */
  const cover = (x0: number, y0: number, w: number, d: number, f: (x: number, y: number) => number, tex: Tex, eave = 2, snowy = true) => {
    for (let x = 0; x <= w; x += 0.5) for (let y = 0; y <= d; y += 0.5) {
      const X = x0 + x, Y = y0 + y, z = f(X, Y), dx = f(X + 0.5, Y) - z, dy = f(X, Y + 0.5) - z, alongY = Math.abs(dx) > Math.abs(dy), u = Math.floor(alongY ? Y : X), v = Math.floor(z * 1.3);
      const c = tex(u, v);
      put(X, Y, z, mul(snowy ? white(c, u, v) : c, dx < 0 && alongY ? 0.72 : dy < 0 ? 1.06 : 0.9), 0, 0.3);
      if (x >= w - 0.5 || y >= d - 0.5) for (let e = 1; e <= eave; e++) put(X, Y, z - e, mul(c, 0.5), 0, 0.3);
    }
  };
  const ring = (cx: number, cy: number, r: number, z: number, step: number, f: (u: number, w: number, t: number, z: number) => void) => { for (let t = 0; t < 360; t += step) { const u = Math.cos((t * Math.PI) / 180), w = Math.sin((t * Math.PI) / 180); f(cx + u * r, cy + w * r, t, z); } };
  const round = (t: number) => 0.86 + 0.24 * (Math.sin((t * Math.PI) / 180) - Math.cos((t * Math.PI) / 180)) * 0.7;
  const tube = (cx: number, cy: number, r: number, z0: number, z1: number, tex: (u: number, v: number) => number | [number, number]) => {
    for (let z = z0; z < z1; z++) ring(cx, cy, r, z, 40 / Math.max(r, 3), (x, y, t) => { if (x - cx + y - cy < -1) return; const c = tex(Math.floor((t * Math.PI * r) / 180), z), lit = typeof c === 'number' ? 0 : c[1]; put(x, y, z, lit ? (c as [number, number])[0] : mul(typeof c === 'number' ? c : c[0], round(t) * (z1 - z < 3 ? 0.85 : 1)), lit); });
  };
  /** Cono (p = 1), cúpula (p = 0,5) o aguja curva (p > 1). */
  const cone = (cx: number, cy: number, r: number, z0: number, h: number, tex: Tex, p = 1, lean = 0) => {
    for (let k = 0; k <= h; k += 0.5) ring(cx + lean * (k / h) ** 2, cy, r * (1 - k / h) ** p, z0 + k, 50 / Math.max(r, 4), (x, y, t, z) => { const u = Math.floor((t * r) / 57), c = tex(u, Math.floor(k * 1.2)); put(x, y, z, mul(white(c, u, k), round(t)), 0, 0.4); });
    ring(cx, cy, r, z0 - 1, 3, (x, y, _, z) => put(x, y, z, mul(tex(0, 1), 0.5), 0, 0.4));
  };
  const post = (x: number, y: number, z0: number, z1: number, c: number, near = 1) => { for (let z = z0; z < z1; z++) { put(x, y, z, c, 0, near); put(x + 1, y, z, mul(c, 0.72), 0, near); } };
  const box = (x: number, y: number, w: number, d: number, z0: number, h: number, tex: Tex, lid = 1.15) => { walls(x, y, w, d, z0, z0 + h, tex); for (let a = 0; a <= w; a += 0.5) for (let b = 0; b <= d; b += 0.5) put(x + a, y + b, z0 + h, white(mul(tex(Math.floor(a), Math.floor(b)), lid), x + a, y + b, 0.4), 0, 0.2); };
  const floor = (x0: number, y0: number, w: number, d: number, tex: Tex, z = 0) => { for (let x = 0; x <= w; x += 0.5) for (let y = 0; y <= d; y += 0.5) put(x0 + x, y0 + y, z, tex(Math.floor(x0 + x), Math.floor(y0 + y)), 0, 0.1); };
  /** Bola con luz por escalones: copas, rocas, sacos, animales. */
  const ball = (x: number, y: number, z: number, r: number, c: number, rough = 0, squash = 1, snowy = false) => {
    const [sx, sy] = project(x, y, z);
    for (let b = -Math.ceil(r * squash); b <= r * squash; b++) for (let a = -Math.ceil(r); a <= r; a++) {
      const q = (a / r) ** 2 + (b / (r * squash)) ** 2; if (q > 1) continue;
      const n1 = noise(sx + a, sy + b), light = -0.45 * (a / r) - 0.75 * (b / (r * squash)) + 0.35 * Math.sqrt(1 - q) + (n1 - 0.5) * rough, k = light > 0.62 ? 1.2 : light > 0.25 ? 1.04 : light > -0.15 ? 0.86 : 0.66;
      dot(Math.floor(sx) + a, Math.floor(sy) + b, x + y + Math.sqrt(1 - q) * r, snowy && snow && light > 0.2 + n1 * 0.4 ? 0xe6edef : mul(c, k));
      if (z > 1) cast(x + a / 2 + b * 0.6, y - a / 2 + b * 0.6, z);
    }
  };
  const puff = (x: number, y: number, z: number, c = 0xd9d8d0, n2 = 9, a = 0.55) => { const [sx, sy] = project(x, y, z); for (let k = 0; k < n2; k++) smoke.push([sx + Math.sin(k * 0.8) * 2 + k * 1.1, sy - k * 3.6, 2 + k * 0.45, c, a * (1 - k / n2)]); };

  // --- Paisaje ---
  const oak = (x: number, y: number, s: number, c: number) => { post(x, y, 0, s * 1.1, 0x5b4430); post(x + 1, y - 1, 0, s * 1.1, 0x4a3726); const z = s * 1.5; for (const [a, b, h, r] of [[0, 0, 0, 0.8], [-0.6, 0.5, -0.1, 0.62], [0.6, -0.5, -0.1, 0.62], [0.35, 0.35, -0.2, 0.55], [-0.2, -0.3, 0.55, 0.6]] as const) ball(x + a * s, y + b * s, z + h * s, r * s, mul(c, 0.94 + 0.12 * noise(x + a * 9, y)), 0.8, 0.9, true); };
  const pine = (x: number, y: number, s: number, c: number) => { post(x, y, 0, 6, 0x5b4430); for (let k = 0; k < 4; k++) { const r = s * (0.62 - k * 0.12), z = 5 + k * s * 0.42; for (let q = 0; q <= s * 0.62; q += 0.5) ring(x, y, r * (1 - q / (s * 0.62)), z + q, 9, (a, b, t, h) => { const m = noise(t + k * 40, q); if (q < 1.5 && m > 0.6) return; put(a, b, h, mul(snow && m > 0.45 ? 0xe6edef : c, round(t) * (0.8 + 0.3 * m)), 0, 0.5); }); } };
  const rock = (x: number, y: number, r: number, c = 0x8d8b80) => ball(x, y, r * 0.35, r, mul(c, 0.92 + 0.14 * noise(x, y)), 0.55, 0.72, true);
  const bush = (x: number, y: number, r: number, c: number, bloom = 0) => { ball(x, y, r * 0.5, r, c, 0.9, 0.8, true); if (bloom && !snow) for (let k = 0; k < r * 1.5; k++) { const [sx, sy] = project(x, y, r * 0.5); dot(Math.floor(sx + (noise(k, x) - 0.5) * r * 1.6), Math.floor(sy + (noise(k, y) - 0.6) * r * 1.1), x + y + r + 1, bloom, 0, 1); } };
  const barrel = (x: number, y: number, z = 0) => { tube(x, y, 2.6, z, z + 6, (_, v) => (v - z === 1 || v - z === 4 ? 0x4b4a48 : 0x9a6b3c)); ring(x, y, 1, z + 6, 30, (a, b, _, h) => put(a, b, h, 0x7d5530, 0, 1)); ring(x, y, 2, z + 6, 15, (a, b, _, h) => put(a, b, h, 0xb07f49, 0, 1)); };
  const crate = (x: number, y: number, z = 0, s = 5) => box(x, y, s, s, z, s, (u, v) => (u % s < 1 || (v - z) % s < 1 || Math.abs((u % s) - ((v - z) % s)) < 1 ? 0x7a5531 : 0xb58a53));
  const fence = (x0: number, y0: number, x1: number, y1: number, h = 6, c = 0x86623f) => { const l = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let a = 0; a <= l; a++) { const x = x0 + ((x1 - x0) * a) / l, y = y0 + ((y1 - y0) * a) / l; put(x, y, h - 2, c, 0, 0.5); put(x, y, h - 4, mul(c, 0.8), 0, 0.5); if (a % 6 === 0) post(x, y, 0, h, c); } };
  /** Superficie de revolución a partir de un perfil (radio, altura): setas, calderos, calabazas, sombreros. */
  const lathe = (cx: number, cy: number, n2: number, at: (k: number) => [number, number], tex: (deg: number, k: number, z: number) => number | [number, number], lean = 0, snowy = true) => {
    for (let j = 0; j <= n2; j++) { const k = j / n2, [r, h] = at(k), s = lean * k * k; ring(cx + s, cy - s, r, h, 44 / Math.max(r, 3), (x, y, t, z) => { const c = tex(t, k, z), lit = typeof c === 'number' ? 0 : c[1], base = typeof c === 'number' ? c : c[0]; put(x, y, z, lit ? base : mul(snowy && k > 0.45 ? white(base, x, y, 0.42) : base, round(t)), lit, 0.3); }); }
  };
  /** Cristal tallado; con z0 > 0 flota. */
  const crystal = (x: number, y: number, h: number, r: number, c: number, lit: number, z0 = 0) => { for (let z = 0; z < h; z++) { const w = r * Math.min(1, (z + (z0 ? 1 : h * 0.3)) / (h * 0.3), (h - z) / (h * 0.45)); for (let a = -w; a <= w; a += 0.5) put(x + a, y - a, z0 + z, mul(c, a < -w * 0.35 ? 1.25 : a < w * 0.2 ? 1.6 : 0.8), lit, 1); } };
  /** Luz que flota sin poste: se enciende salvo al mediodía. */
  const lantern = (x: number, y: number, on: boolean, z = 11) => { for (let a = -1; a < 3; a++) for (let b = -1; b < 3; b++) if ((a > -1 && a < 2) || (b > -1 && b < 2)) put(x + a - 0.5, y, z + b, on ? (a + b < 1 ? 0xfff4c8 : LAMP) : a + b < 1 ? 0xf6ecc8 : 0xc9b98a, on ? LAMP : 0, 2); };
  const glyph = (x: number, y: number, z: number, rows: string[], c: number, lit: number, near = 2) => rows.forEach((r, j) => [...r].forEach((q, i) => { if (q !== '.') put(x + i, y, z + rows.length - j, c, lit, near); }));

  /** Aplica sombras en el suelo, contornos, humo y la luz de la franja. */
  const finish = (slot: number): Uint8ClampedArray<ArrayBuffer> => {
    for (let i = 0; i < n; i++) if (flat[i] === 2) { const a = (i % W) - OX, b = 2 * (Math.floor(i / W) - OY), x = Math.floor((a + b) / 2) + SO, y = Math.floor((b - a) / 2) + SO; if (x >= 0 && y >= 0 && x < SW && y < SW && shade[y * SW + x]) color[i] = mul(color[i]!, 0.68); }
    // Resplandor: se difunde la luz propia a un cuarto de resolución.
    const w4 = W / 4, h4 = Math.ceil(H / 4), halo = new Float32Array(w4 * h4 * 3);
    for (let i = 0; i < n; i++) if (glow[i]) { const j = (Math.floor(Math.floor(i / W) / 4) * w4 + Math.floor((i % W) / 4)) * 3, c = glow[i]!; halo[j]! += (c >> 16) / 255; halo[j + 1]! += ((c >> 8) & 255) / 255; halo[j + 2]! += (c & 255) / 255; }
    const spread = (dx: number, dy: number) => { const src = halo.slice(); for (let y = 0; y < h4; y++) for (let x = 0; x < w4; x++) for (let c = 0; c < 3; c++) { let t = 0; for (let k = -3; k <= 3; k++) { const X = x + k * dx, Y = y + k * dy; if (X >= 0 && Y >= 0 && X < w4 && Y < h4) t += src[(Y * w4 + X) * 3 + c]!; } halo[(y * w4 + x) * 3 + c] = t / 7; } };
    for (let k = 0; k < 3; k++) { spread(1, 0); spread(0, 1); }
    const light = [[1, 0.94, 0.93], [1, 1, 1], [1.05, 0.87, 0.74], [0.36, 0.43, 0.7]][slot]!, power = [0.2, 0, 0.38, 1.05][slot]!, rgba = new Uint8ClampedArray(n * 4), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const x = i % W, c = color[i]!, d = depth[i]!, edge = !flat[i] && !glow[i] && ((x > 0 && d - depth[i - 1]! > 7) || (x < W - 1 && d - depth[i + 1]! > 7) || (i >= W && d - depth[i - W]! > 7));
      out[i] = edge ? mul(c, 0.5) : c;
    }
    for (const [sx, sy, r, c, a] of smoke) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const X = Math.floor(sx + x), Y = Math.floor(sy + y), i = Y * W + X; if (x * x + y * y <= r * r && X >= 0 && Y >= 0 && X < W && Y < H) out[i] = mix(out[i]!, mul(c, x + y > r * 0.6 ? 0.85 : 1), a * 0.7); }
    for (let i = 0; i < n; i++) {
      // La muestra se desplaza un poco en cada píxel para que el halo se deshaga en tramado y no en cuadros.
      const X = i % W, Y = Math.floor(i / W), q = [-2, 0.5, 1.5, -1][(X % 2) + (Y % 2) * 2]!, r2 = [1, -1.5, -0.5, 2][(X % 2) + (Y % 2) * 2]!;
      const c = out[i]!, j = (Math.max(0, Math.min(h4 - 1, Math.floor((Y + r2) / 4))) * w4 + Math.max(0, Math.min(w4 - 1, Math.floor((X + q) / 4)))) * 3, own = glow[i] && slot !== 1;
      const k = (v: number, ch: number) => v * (own ? 1 : light[ch]! + Math.min(0.62, halo[j + ch]! * power));
      rgba[i * 4] = k(c >> 16, 0); rgba[i * 4 + 1] = k((c >> 8) & 255, 1); rgba[i * 4 + 2] = k(c & 255, 2); rgba[i * 4 + 3] = 255;
    }
    return rgba;
  };
  return { pen, color, depth, places, flat, dot, put, white, walls, cover, ring, tube, cone, post, box, floor, ball, puff, oak, pine, rock, bush, barrel, crate, fence, lathe, crystal, lantern, glyph, finish };
}
export type Scene = ReturnType<typeof scene>;
