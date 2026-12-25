import { expect, it } from 'vitest';
import { advance, newGame } from '../src/engine/game.ts';
import { dayOf } from '../src/engine/core.ts';
import { maxHealth } from '../src/engine/mages.ts';
import { play } from '../tools/sim/bot.ts';
import type { Orientation } from '../src/shared/types.ts';

/** Criterio de la fase 1 (GDD §21): 5 años sin colapso con un jugador sencillo. */
export const survives = (orientation: Orientation) =>
  it.each([1, 2, 3, 4])(`${orientation}: la escuela aguanta 5 años (semilla %i)`, (seed) => {
    const s = newGame({ school: 'Prueba', seed, orientation });
    for (let d = 0; d < 1800; d++) { play(s); advance(s, 4); }
    expect(s.mages.length).toBeGreaterThanOrEqual(5);
    expect(s.gold).toBeGreaterThanOrEqual(0);
    for (const lots of Object.values(s.store)) for (const l of lots) expect(l.qty).toBeGreaterThan(0);
    for (const m of s.mages) {
      expect(m.focus).toBeGreaterThanOrEqual(0); expect(m.focus).toBeLessThanOrEqual(100);
      expect(m.health).toBeLessThanOrEqual(maxHealth(m, dayOf(s)));
    }
  }, 30000);
