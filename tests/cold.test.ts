import { describe, expect, it } from 'vitest';
import type { GameState, Schedule } from '../src/shared/types.ts';
import { advance, newGame } from '../src/engine/game.ts';
import { add, dayOf, frost, seasonOf } from '../src/engine/core.ts';
import { B, REGIONS } from '../src/engine/data.ts';

const start = (region: string, day = 0): GameState => { const s = newGame({ school: 'P', seed: 3, orientation: 'scribes', region }); s.tick = day * 4; s.event = null; return s; };
/** Cuántos días dura un pescado recién guardado, sin nadie que se lo coma. */
const lasts = (region: string, day: number): number => { const s = start(region, day); s.mages = []; s.store = {}; add(s, 'fish', 5); let n = 0; while (s.store.fish?.length && n < 60) { advance(s, 4); n++; } return n; };
describe('Regiones frías', () => {
  it('en invierno la comida fresca aguanta más cuanto más frío hace', () => {
    const [far, mid, warm] = ['scandinavia', 'castile-aragon', 'andalus'].map((r) => lasts(r, 10)); expect(warm).toBe(7); expect(far! - warm!).toBeGreaterThanOrEqual(4); expect(mid).toBeGreaterThanOrEqual(warm!); expect(mid).toBeLessThan(far!);
    for (const r of ['scandinavia', 'castile-aragon', 'andalus']) expect(lasts(r, 200), r).toBe(7);
  });
  it('en el norte, meditar en la Vigilia da más maná, solo en invierno y sin pasar del tope', () => {
    const night = (region: string, day: number, slot: number, mana = 60) => { const s = start(region, day), m = s.mages[1]!; m.past.traits = []; s.mages = [s.mages[0]!, m]; m.focus = mana; const plan: Schedule = [null, null, null, null]; plan[slot] = { kind: 'meditate' }; m.schedule = plan; advance(s, 4); return m.focus; };
    expect(night('scandinavia', 10, 3) - night('scandinavia', 10, 0)).toBe(1); expect(night('castile-aragon', 10, 3)).toBe(night('castile-aragon', 10, 0)); expect(night('scandinavia', 200, 3)).toBe(night('scandinavia', 200, 0));
    expect(night('scandinavia', 10, 3, B.focus.cap)).toBeLessThanOrEqual(B.focus.cap);
  });
  it('donde no hace frío no hay ventaja, y no gasta azar', () => {
    for (const r in REGIONS) { const s = start(r, 10), rng = s.rng; expect(seasonOf(dayOf(s))).toBe('winter'); expect(frost(s, 'keep') > 0).toBe(REGIONS[r]!.cold > 0); expect(frost(s, 'vigil') > 0).toBe(REGIONS[r]!.cold > 1); expect(s.rng).toBe(rng); }
  });
});
