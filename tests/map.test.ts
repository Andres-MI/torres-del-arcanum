import { describe, expect, it } from 'vitest';
import { H, LOTS, PLACES, W, draw, type View } from '../src/ui/map/draw.ts';
import buildings from '../data/buildings.json' with { type: 'json' };

const view = (level: number, more: Partial<View> = {}): View => ({ slot: 1, season: 'spring', plots: ['cereal'], people: {}, graves: 3, buildings: Object.fromEntries(Object.keys(LOTS).map((id) => [id, { level, works: false }])), ...more });
const count = (places: Uint8Array, p: string) => places.reduce((t, v) => t + (v === PLACES.indexOf(p as never) + 1 ? 1 : 0), 0);

describe('Plano de la escuela', () => {
  it('tiene sitio para todos los edificios', () => { for (const id of Object.keys(buildings)) expect(PLACES).toContain(id); });
  it.each([0, 1, 5])('a nivel %i cada lugar se ve lo bastante para tocarlo', (level) => {
    const { places } = draw(view(level, { plots: Array<string>(6).fill('herbs') }));
    for (const p of PLACES) expect(count(places, p), p).toBeGreaterThan(250);
  });
  it('es determinista y no deja huecos', () => {
    const a = draw(view(2)), b = draw(view(2));
    expect(a).toEqual(b); expect(a.rgba).toHaveLength(W * H * 4); expect(a.rgba.filter((_, i) => i % 4 === 3).every((v) => v === 255)).toBe(true);
  });
});
