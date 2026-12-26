import { describe, expect, it } from 'vitest';
import type { GameState, Orientation } from '../src/shared/types.ts';
import { advance, apply, buildCost, newGame, upgrade } from '../src/engine/game.ts';
import { freeSites, levelOf, usable } from '../src/engine/core.ts';
import { ADVICE, LETTER } from '../src/ui/es.ts';

describe('Carta de bienvenida', () => {
  it('sale en las partidas nuevas y no en las de antes', () => {
    const s = newGame({ school: 'P', seed: 1, orientation: 'scribes' }); expect(s.guide).toBe(0);
    delete (s as Partial<GameState>).guide; upgrade(s); expect(s.guide).toBeNull();
  });
  it('avanza, se guarda y no toca nada más', () => {
    const s = newGame({ school: 'P', seed: 1, orientation: 'scribes' }), { guide: _, ...rest } = structuredClone(s);
    for (const step of [1, 2, null, 0]) { expect(apply(s, { type: 'guide', step }).ok).toBe(true); expect(s.guide).toBe(step); }
    expect(apply(s, { type: 'guide', step: -1 }).ok).toBe(false); const { guide: __, ...now } = s; expect(now).toEqual(rest);
  });
  it('lo que aconseja construir se puede pagar el primer día', () => {
    for (const orientation of ['scribes', 'herbalists', 'breeders'] as Orientation[]) {
      const s = newGame({ school: 'P', seed: 1, orientation }), id = levelOf(s, 'library') ? 'workshop' : 'library', { gold, ...mats } = buildCost(id, 1);
      expect(ADVICE[id]).toBeDefined(); expect(levelOf(s, id)).toBe(0); expect(s.gold).toBeGreaterThanOrEqual(gold); for (const [p, q] of Object.entries(mats)) expect(usable(s, p)).toBeGreaterThanOrEqual(q);
      expect(apply(s, { type: 'build', building: id, site: freeSites(s)[0]! }).ok, orientation).toBe(true); advance(s, 4);
    }
  });
  it('los textos son prosa seguida, sin guiones largos', () => {
    expect(LETTER).toHaveLength(6);
    for (const p of LETTER) { for (const t of p.text) { expect(t).not.toMatch(/[—–]/); const w = t.replace('{advice}', ADVICE.library!).split(/[.:?!] /).map((x) => x.split(' ').length); expect(w.reduce((a, b) => a + b, 0) / w.length, t).toBeGreaterThan(8); } }
  });
});
