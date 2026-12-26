import { describe, expect, it } from 'vitest';
import type { GameState } from '../src/shared/types.ts';
import { add, charm, dayOf, usable } from '../src/engine/core.ts';
import { B } from '../src/engine/data.ts';
import { closeDay, schoolMeditation } from '../src/engine/daily.ts';
import { FEASTS, FEAST_IDS, closeFeasts, costOf, nextDay } from '../src/engine/feasts.ts';
import { advance, apply, newGame, sellPrice, upgrade } from '../src/engine/game.ts';
import { addCreature } from '../src/engine/herd.ts';
import { fairWare } from '../src/engine/world.ts';
import { FEAST, FAVOR, line } from '../src/ui/es.ts';

/** Escuela con de todo, en la víspera del anuncio de una fecha. */
function eve(id: string, seed = 5): GameState {
  const s = newGame({ school: 'P', seed, orientation: 'scribes' }); s.gold = 20000; s.tick = (FEASTS[id]!.day - B.feasts.notice) * 4;
  s.buildings.kitchen!.level = 4; s.buildings.dormitory!.level = 2; s.buildings.pens!.level = 2;
  for (const p of ['meat', 'eggs', 'bread', 'wood', 'crystal', 'cereal']) { s.store[p] = []; add(s, p, 200); }
  for (const m of s.mages) { m.focus = 50; m.health = 50; }
  s.graves.push({ name: 'Bertran', day: 1, age: 70, enlightened: false }); s.mages[1]!.specialty = 'necromancer';
  addCreature(s, 'stoneOx', 'm', -400); closeFeasts(s); return s;
}
const hold = (s: GameState) => { s.tick = s.feast!.day * 4; closeFeasts(s); };

describe('Fechas señaladas', () => {
  it('se anuncian con doce días, dentro del año y sin pisarse', () => {
    const days = FEAST_IDS.map((id) => FEASTS[id]!.day);
    days.forEach((d, i) => expect(i ? d - days[i - 1]! : d).toBeGreaterThan(B.feasts.notice));
    expect(days.at(-1)).toBeLessThan(360); expect(nextDay('carnival', 60)).toBe(414); expect(nextDay('carnival', 54)).toBe(54);
    const s = newGame({ school: 'P', seed: 1, orientation: 'herbalists' }); s.tick = 40 * 4; advance(s, 4 * 2); expect(s.feast).toBeNull(); advance(s, 4); expect(s.feast).toEqual({ id: 'carnival', day: 54, choice: null });
  });
  it('cada manera de celebrar se paga una vez, hace algo y tiene texto', () => {
    expect(Object.keys(FEAST).sort()).toEqual([...FEAST_IDS].sort());
    for (const id of FEAST_IDS) {
      expect(Object.keys(FEAST[id]!.options)).toEqual(Object.keys(FEASTS[id]!.options));
      for (const o of Object.keys(FEASTS[id]!.options)) {
        const s = eve(id), had = Object.fromEntries(costOf(s, id, o).map(([p, n]) => [p, (p === 'gold' ? s.gold : usable(s, p)) - n]));
        expect(apply(s, { type: 'celebrate', option: o }), `${id}.${o}`).toEqual({ ok: true });
        for (const p in had) expect(p === 'gold' ? s.gold : usable(s, p), `${id}.${o} ${p}`).toBe(had[p]);
        expect(apply(s, { type: 'celebrate', option: o }).ok).toBe(false);
        const { chronicle: _, tally: __, feast: ___, ...before } = structuredClone(s); hold(s); const { chronicle, tally, feast, ...after } = s; before.tick = after.tick;
        expect(after, `${id}.${o}`).not.toEqual(before); expect(feast).toBeNull(); expect(tally[`feast.${id}`]).toBe(1);
        const e = chronicle.find((x) => x.key === `feast.${id}.${o}`)!; expect(line(e), `${id}.${o}`).not.toMatch(/undefined|[{}]|Alguien|^$/);
      }
    }
    for (const [key, data] of [['feast.open', { feast: 'fair', days: 12 }], ['feast.passed', { feast: 'souls' }], ['feast.fair.contest', { none: 1 }], ['feast.fair.contest', { kind: 'griffin', place: 3, prestige: 0, gold: 0 }], ['feast.easter.doors', { full: 1 }], ['feast.souls.vigil', { n: 0 }]] as const) expect(line({ tick: 0, key, weight: 2, data: data as never })).not.toMatch(/undefined|[{}]/);
    expect(Object.keys(FAVOR).sort()).toEqual(['calm', 'sell', 'tithe']);
  });
  it('dejarla pasar no cuesta nada, ni siquiera azar', () => {
    for (const id of FEAST_IDS) for (const none of [true, false]) {
      const s = eve(id); if (none) expect(apply(s, { type: 'celebrate', option: 'none' }).ok).toBe(true);
      const { chronicle: _, tally: __, feast: ___, tick: ____, ...before } = structuredClone(s); hold(s); const { chronicle: a, tally: b, feast: c, tick: d, ...after } = s; expect(after).toEqual(before); expect(b['feast.done']).toBeUndefined();
    }
  });
  it('la costumbre se repite cada año, salvo que falte oro o comida', () => {
    const s = eve('carnival'); expect(apply(s, { type: 'custom', feast: 'carnival', option: 'masks' }).ok).toBe(true);
    s.feast = null; closeFeasts(s); expect((s as GameState).feast!.choice).toBe('masks'); hold(s);
    s.tick += 330 * 4; s.feast = null; s.gold = 700; for (let i = 0; i < 25; i++) { closeFeasts(s); s.tick += 4; if ((s as GameState).feast?.id === 'carnival') break; }
    expect(s.feast).toMatchObject({ id: 'carnival', choice: null }); expect(s.gold).toBe(700);
    s.gold = 5000; closeFeasts(s); expect(s.feast!.choice).toBe('masks'); expect(s.gold).toBe(4700);
    expect(apply(s, { type: 'custom', feast: 'carnival', option: null }).ok).toBe(true); expect(s.customs).toEqual({}); expect(apply(s, { type: 'custom', feast: 'x', option: null }).ok).toBe(false);
  });
  it('las ventajas pasajeras cuentan y se acaban', () => {
    const s = eve('stars'); s.schoolLevel = 2; const r = schoolMeditation(s); apply(s, { type: 'celebrate', option: 'wish' }); hold(s); expect(schoolMeditation(s)).toBeCloseTo(r + B.feasts.calm);
    s.tick += (B.feasts.favorDays + 1) * 4; closeFeasts(s); expect(s.favor).toBeNull(); expect(schoolMeditation(s)).toBeCloseTo(r);
    const f = eve('fair'), p = sellPrice(f, 'iron'); f.favor = { kind: 'sell', until: 1e6 }; expect(sellPrice(f, 'iron')).toBeCloseTo(p * 1.15);
    const c = charm(f); for (const id of FEAST_IDS) f.tally[`feast.${id}`] = 1; apply(f, { type: 'swapGoal', term: 0 }); expect(charm(f)).toBe(c + 3);
  });
  it('en el concurso puntúan el cuidado y la rareza', () => {
    const wins = (care: number, rare: boolean) => { let n = 0; for (let seed = 0; seed < 60; seed++) { const s = eve('fair', seed); Object.assign(s.creatures.at(-1)!, { care, health: 100, rare }); apply(s, { type: 'celebrate', option: 'contest' }); hold(s); if (s.chronicle.some((e) => e.key === 'feast.fair.contest' && e.data.place === 1)) n++; } return n; };
    const bad = wins(0.3, false), good = wins(1, false), rare = wins(1, true); expect(bad).toBeLessThan(10); expect(good).toBeGreaterThan(20); expect(good).toBeLessThan(55); expect(rare).toBe(60);
  });
  it('la feria cae en San Miguel con el producto anunciado', () => {
    const s = newGame({ school: 'P', seed: 9, orientation: 'scribes' }); s.tick = 268 * 4; const p = fairWare(s, 268); closeDay(s); expect(s.fair).toEqual({ product: p, until: 268 + B.market.fairDays });
    expect(new Set(Array.from({ length: 30 }, (_, y) => fairWare(s, y * 360 + 268))).size).toBeGreaterThan(5);
  });
  it('las partidas de antes se ponen al día', () => {
    const s = newGame({ school: 'P', seed: 2, orientation: 'scribes' }); s.tick = 45 * 4;
    for (const k of ['feast', 'customs', 'favor'] as const) delete (s as Partial<GameState>)[k]; upgrade(s); advance(s, 4); expect(s.feast).toMatchObject({ id: 'carnival' }); expect(dayOf(s)).toBe(46);
  });
});
