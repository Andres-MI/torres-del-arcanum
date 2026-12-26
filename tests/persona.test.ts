import { describe, expect, it } from 'vitest';
import { YEAR } from '../src/engine/core.ts';
import { B, PASTS, REGIONS, TRAITS } from '../src/engine/data.ts';
import { newGame, upgrade } from '../src/engine/game.ts';
import { createMage } from '../src/engine/mages.ts';
import type { GameState } from '../src/shared/types.ts';

const regions = Object.keys(REGIONS);
const school = (region: string, seed: number, people: number): GameState => {
  const s = newGame({ school: 'Prueba', seed, orientation: 'scribes', region } as Parameters<typeof newGame>[0]);
  while (s.mages.length < people) createMage(s, s.mages.length % 3 ? 'apprentice' : 'mage', false, s.mages.length % 3 ? [14, 18] : [20, 45]);
  return s;
};
const repeated = (l: string[]) => l.length - new Set(l).size;

describe('Pasados', () => {
  it('los datos nombran regiones y rasgos que existen', () => {
    for (const p of Object.values(PASTS)) { for (const r of p.at ?? []) expect(regions).toContain(r); for (const t of p.not ?? []) expect(TRAITS[t]).toBeDefined(); }
  });
  it.each(regions)('%s: treinta magos sin pasado, pista ni nombre de pila repetidos', (region) => {
    for (const seed of [1, 2, 3]) {
      const s = school(region, seed, 30); expect(s.region).toBe(region);
      expect(repeated(s.mages.map((m) => m.past.origin))).toBe(0); expect(repeated(s.mages.map((m) => m.past.hint))).toBe(0);
      expect(repeated(s.mages.map((m) => m.name.split(' de ')[0]!))).toBeLessThanOrEqual(6);
    }
  });
  it.each(regions)('%s: el pasado cuadra con la edad, la región y los rasgos', (region) => {
    for (const m of school(region, 5, 45).mages) {
      const p = PASTS[m.past.origin]!, age = Math.floor((m.joinedDay - m.birthDay) / YEAR), [a, b] = m.past.traits;
      expect(age).toBeGreaterThanOrEqual(p.age ?? 0); if (p.at) expect(p.at).toContain(region);
      for (const t of m.past.traits) expect(p.not ?? []).not.toContain(t);
      if (b) { expect(b).not.toBe(a); expect(TRAITS[b]!.not ?? []).not.toContain(a); expect(TRAITS[a!]!.not ?? []).not.toContain(b); }
      expect(m.past.down).not.toBe(m.past.up); expect(m.past.down).not.toBe(p.skill);
      expect(m.past.hint.startsWith('founder')).toBe(m.rank === 'archmage');
    }
  });
  it('las partidas de antes cambian solo lo repetido, y una vez', () => {
    const s = school('france', 7, 12); for (const m of s.mages) { m.past.origin = 'ship'; m.past.hint = 'vigor.0'; }
    const keep = s.mages.map((m) => JSON.stringify([m.past.traits, m.past.up, m.past.down, m.skills])), rng = s.rng; upgrade(s);
    expect(repeated(s.mages.map((m) => m.past.origin))).toBe(0); expect(repeated(s.mages.map((m) => m.past.hint))).toBe(0);
    expect(s.rng).toBe(rng); expect(s.mages.map((m) => JSON.stringify([m.past.traits, m.past.up, m.past.down, m.skills]))).toEqual(keep);
    const once = JSON.stringify(s.mages); upgrade(s); expect(JSON.stringify(s.mages)).toBe(once);
  });
  it('hay más pasados que magos caben en una escuela corriente', () => { expect(Object.keys(PASTS).length).toBeGreaterThanOrEqual(60); expect(B.persona.hints * 6).toBeGreaterThanOrEqual(60); });
});
