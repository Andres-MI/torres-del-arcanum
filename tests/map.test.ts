import { describe, expect, it } from 'vitest';
import { FREE, H, PLACES, SIZE, W, draw, type View } from '../src/ui/map/draw.ts';
import buildings from '../data/buildings.json' with { type: 'json' };
import ornaments from '../data/ornaments.json' with { type: 'json' };
import sites from '../data/sites.json' with { type: 'json' };

const free = sites.flatMap((p, i) => ('for' in p ? [] : [i]));
/** Reparte los edificios por las parcelas empezando en `shift`. */
const spread = (shift: number) => { let k = shift; return Object.fromEntries(Object.keys(SIZE).map((id) => { const own = sites.findIndex((p) => 'for' in p && p.for === id); return [id, own >= 0 ? own : free[k++ % free.length]!]; })); };
const view = (level: number, more: Partial<View> = {}): View => ({ slot: 1, season: 'spring', plots: Array<string>(6).fill('herbs'), people: {}, graves: 3, sites: spread(0), buildings: Object.fromEntries(Object.keys(SIZE).map((id) => [id, { level, works: false }])), ...more });
const sizes = (places: Uint8Array) => { const n = new Array<number>(256).fill(0); for (const v of places) n[v]!++; return n; };

describe('Plano de la escuela', () => {
  it('tiene planta para todos los edificios y parcelas de sobra', () => {
    for (const id of Object.keys(buildings)) expect(PLACES).toContain(id);
    expect(free.length).toBeGreaterThanOrEqual(Object.keys(SIZE).length - (sites.length - free.length));
  });
  it.each([[1, 0], [1, 7], [3, 13], [5, 0], [5, 7], [5, 17]])('a nivel %i, repartidos desde la parcela %i, todo se ve lo bastante para tocarlo', (level, shift) => {
    const n = sizes(draw(view(level, { sites: spread(shift) })).places);
    for (const p of PLACES) expect(n[PLACES.indexOf(p) + 1], p).toBeGreaterThan(250);
  });
  it('al empezar, cada parcela libre se puede tocar', () => {
    const home = Object.fromEntries(Object.entries(spread(0)).filter(([, i]) => !free.includes(i))), n = sizes(draw(view(1, { sites: home })).places);
    for (const i of free) expect(n[FREE + i], `parcela ${i}`).toBeGreaterThan(250);
  });
  it('un edificio se dibuja en la parcela elegida', () => {
    const centre = (at: number) => { const { places } = draw(view(1, { sites: { cellar: at } })), id = PLACES.indexOf('cellar') + 1; let x = 0, y = 0, n = 0; places.forEach((v, i) => { if (v === id) { x += i % W; y += Math.floor(i / W); n++; } }); return [x / n, y / n]; };
    const a = centre(free[0]!), b = centre(free[10]!), p = sites[free[0]!]!, q = sites[free[10]!]!;
    expect(b[0]! - a[0]!).toBeCloseTo(q.x - q.y - p.x + p.y, -1); expect(b[1]! - a[1]!).toBeCloseTo((q.x + q.y - p.x - p.y) / 2, -1);
  });
  it('con cualquier adorno y el tejado pintado, todo se sigue pudiendo tocar', () => {
    const plain = draw(view(2)).rgba;
    for (const o of Object.keys(ornaments.list)) {
      const d = draw(view(2, { sites: spread(3), buildings: Object.fromEntries(Object.keys(SIZE).map((id) => [id, { level: 2, works: false, ornament: o, roof: 'a84c36' }])) })), n = sizes(d.places);
      for (const p of PLACES) expect(n[PLACES.indexOf(p) + 1], `${o}: ${p}`).toBeGreaterThan(250);
      const one = draw(view(2, { buildings: { ...view(2).buildings, kitchen: { level: 2, works: false, ornament: o } } })).rgba;
      expect(one.some((v, i) => v !== plain[i]), o).toBe(true);
    }
  }, 20000);
  it('es determinista y no deja huecos', () => {
    const a = draw(view(2)), b = draw(view(2));
    expect(a).toEqual(b); expect(a.rgba).toHaveLength(W * H * 4); expect(a.rgba.filter((_, i) => i % 4 === 3).every((v) => v === 255)).toBe(true);
  });
});
