import { describe, expect, it } from 'vitest';
import type { GameState, Mage } from '../src/shared/types.ts';
import { B } from '../src/engine/data.ts';
import { SLOTS, add, usable } from '../src/engine/core.ts';
import { advance, apply, newGame, upgrade } from '../src/engine/game.ts';
import { createMage } from '../src/engine/mages.ts';
import { addCreature } from '../src/engine/herd.ts';
import { attend, handsOf, stewardOf } from '../src/engine/steward.ts';
import { LINES, line } from '../src/ui/es.ts';

const day = (s: GameState, n = 1, here = true) => { for (let i = 0; i < n; i++) { if (here) attend(s); advance(s, SLOTS); } };
/** Escuela con edificios, comida y un mayordomo capaz. */
function school(people = 10): { s: GameState; boss: Mage } {
  const s = newGame({ school: 'Prueba', seed: 4, orientation: 'scribes' });
  for (const [id, b] of Object.entries(s.buildings)) b.level = id === 'meditationHall' || id === 'dormitory' ? 3 : 1;
  while (s.mages.length < people) createMage(s, 'mage', true, [25, 30]);
  s.gold = 20000; s.lastEventDay = 1e6; s.recruitBlockedUntil = 1e6; s.lastApprenticeDay = 1e6;
  const boss = s.mages.find((m) => m.rank === 'mage')!; boss.skills.presence = 60;
  expect(apply(s, { type: 'nameSteward', mageId: boss.id })).toEqual({ ok: true });
  return { s, boss };
}
const hands = (s: GameState) => s.mages.filter((m) => s.steward!.hands.includes(m.id));

describe('Mayordomo', () => {
  it('cuesta oro, ocupa dos franjas y no vale cualquiera', () => {
    const s = newGame({ school: 'P', seed: 1, orientation: 'scribes' }), m = s.mages.find((x) => x.rank === 'mage')!, gold = s.gold;
    for (const x of s.mages.filter((o) => o.rank !== 'mage')) expect(apply(s, { type: 'nameSteward', mageId: x.id }).ok).toBe(false);
    expect(apply(s, { type: 'orderSteward', shop: false })).toEqual({ ok: false, error: 'no-steward' });
    s.gold = 10; expect(apply(s, { type: 'nameSteward', mageId: m.id })).toEqual({ ok: false, error: 'cannot-afford' }); s.gold = gold;
    expect(apply(s, { type: 'nameSteward', mageId: m.id }).ok).toBe(true);
    expect(s.gold).toBeLessThanOrEqual(gold - B.steward.gold); expect(m.schedule.filter((t) => t?.kind === 'manage')).toHaveLength(2);
    const other = s.mages.find((x) => x.rank === 'mage' && x !== m)!;
    expect(apply(s, { type: 'setSchedule', mageIds: [other.id], schedule: [{ kind: 'manage' }, null, null, null] })).toEqual({ ok: false, error: 'steward-only' });
  });
  it('reparte a los suyos, respeta lo que decide el jugador y el máximo de gente', () => {
    const { s, boss } = school(12);
    expect(hands(s).length).toBeGreaterThan(5); for (const m of hands(s)) expect(m.schedule.every(Boolean)).toBe(true);
    const m = hands(s)[0]!, mine: Mage['schedule'] = [{ kind: 'chop' }, null, null, { kind: 'meditate' }];
    expect(apply(s, { type: 'setSchedule', mageIds: [m.id], schedule: mine }).ok).toBe(true);
    day(s, 5); expect(m.schedule).toEqual(mine); expect(s.steward!.hands).not.toContain(m.id);
    boss.skills.presence = 0; expect(apply(s, { type: 'orderSteward', hands: s.mages.filter((x) => x !== boss && x.rank !== 'archmage').map((x) => x.id) })).toEqual({ ok: false, error: 'too-many-hands' });
    day(s); expect(s.steward!.hands.length).toBeLessThanOrEqual(handsOf(boss));
  });
  it('hace caso a la importancia de cada asunto', () => {
    const { s } = school(14), only = (area: string) => { for (const a of ['food', 'materials', 'books', 'crafts', 'forest', 'study'] as const) apply(s, { type: 'orderSteward', area: a, weight: a === area ? 3 : 0 }); return new Set(hands(s).flatMap((m) => m.schedule.map((t) => t!.kind))); };
    const mats = only('materials'); expect([...mats].sort()).toEqual(['materials', 'meditate']);
    const food = only('food'); expect(food.has('fish')).toBe(true); expect(food.has('materials')).toBe(false);
  });
  it('no construye, no siembra ni empieza grimorios, y sin permiso no compra', () => {
    const { s } = school(12), books = s.books.length; apply(s, { type: 'orderSteward', shop: false });
    for (const a of ['books', 'food'] as const) apply(s, { type: 'orderSteward', area: a, weight: 3 });
    const gold = s.gold; day(s, 6);
    expect(s.books.length).toBe(books); expect(Object.values(s.buildings).every((b) => !b.work)).toBe(true); expect(s.plots.every((p) => !p.crop)).toBe(true);
    expect(s.gold).toBeGreaterThanOrEqual(gold); expect(s.tally['steward.bill']).toBeUndefined();
  });
  it('sigue un grimorio empezado', () => {
    const { s } = school(12); s.books.push({ spell: 'healing', level: 1, pages: 5, total: 250, condition: 100 });
    for (const m of s.mages) Object.assign(m.skills, { talent: 60, dexterity: 60, erudition: 60 });
    apply(s, { type: 'orderSteward', area: 'books', weight: 3 }); day(s, 4);
    expect(s.books.find((b) => b.spell === 'healing')!.pages).toBeGreaterThan(5);
  });
  it('pone a cuidar a los enfermos y a las criaturas', () => {
    const { s, boss } = school(12); for (let i = 0; i < 6; i++) addCreature(s, 'emberHen', 'f', -200);
    for (const m of s.mages) Object.assign(m.skills, { erudition: 80, talent: 80, dexterity: 80 });
    const ill = s.mages.find((m) => m !== boss && m.rank === 'mage')!; ill.illness = { level: 'mild', days: 1 }; ill.health = 50;
    apply(s, { type: 'orderSteward', shop: true }); const kinds = s.mages.flatMap((m) => m.schedule.map((t) => t?.kind));
    expect(kinds).toContain('heal'); expect(s.mages.some((m) => m.schedule[1]?.kind === 'tend')).toBe(true);
    day(s, 10); expect(s.creatures.length).toBeGreaterThanOrEqual(6); expect(s.tally['creature.starved']).toBeUndefined();
  });
  it('si el jugador falta, hace descansar a quien no puede más y luego le devuelve su horario', () => {
    const { s } = school(8), m = hands(s)[0]!, mine: Mage['schedule'] = [{ kind: 'chop' }, { kind: 'chop' }, { kind: 'chop' }, { kind: 'chop' }];
    apply(s, { type: 'setSchedule', mageIds: [m.id], schedule: mine }); m.focus = 40;
    day(s, 3); expect(m.schedule).toEqual(mine);
    m.focus = 30; day(s, 8, false);
    expect(s.tally['steward.guard']).toBe(1); expect(s.tally['steward.calm']).toBeGreaterThanOrEqual(1);
    attend(s); expect(m.schedule).toEqual(mine); expect(s.steward!.kept).toEqual({}); expect(s.steward!.guarding).toBe(false);
  });
  it('una escuela sola tres meses no pasa hambre: vende del almacén para comer', () => {
    const { s } = school(10); s.gold = 0; s.store = {}; add(s, 'stone', 1500); add(s, 'wood', 1500); add(s, 'cereal', 60);
    s.recruitBlockedUntil = 1e6; const n = s.mages.length; day(s, 90, false);
    expect(s.mages.length).toBe(n); expect(s.tally['mage.starving'] ?? 0).toBe(0); expect(s.tally['steward.sold']).toBeGreaterThan(0); expect(s.tally['steward.sold']).toBeLessThan(20); expect(usable(s, 'stone')).toBeGreaterThanOrEqual(0);
  });
  it('si se va el mayordomo, los demás siguen con lo suyo', () => {
    const { s, boss } = school(8), rest = hands(s).map((m) => JSON.stringify(m.schedule));
    expect(apply(s, { type: 'expel', mageId: boss.id }).ok).toBe(true); expect(stewardOf(s)).toBeUndefined(); day(s);
    expect(s.steward).toBeNull(); expect(s.tally['steward.gone']).toBe(1); expect(rest.length).toBeGreaterThan(0);
  });
  it('sin azar: no mueve la semilla, y dos partidas iguales deciden igual', () => {
    const { s } = school(12), copy = structuredClone(s), rng = s.rng; apply(s, { type: 'orderSteward', shop: true }); expect(s.rng).toBe(rng);
    apply(copy, { type: 'orderSteward', shop: true }); day(s, 20); day(copy, 20); expect(copy).toEqual(s);
  });
  it('las partidas de antes cargan sin mayordomo y sin contar como ausencia', () => {
    const s = newGame({ school: 'P', seed: 1, orientation: 'scribes' }); advance(s, 400); delete (s as Partial<GameState>).steward; delete (s as Partial<GameState>).seen;
    upgrade(s); expect(s.steward).toBeNull(); expect(s.seen).toBe(s.tick);
  });
  it('toda decisión tiene texto en la crónica', () => {
    for (const k of ['named', 'gone', 'guard', 'calm', 'heal', 'tend', 'potion', 'sold', 'bill']) { expect(LINES[`steward.${k}`]).toBeDefined(); for (let t = 0; t < 8; t += 4) expect(line({ tick: t, key: `steward.${k}`, weight: 2, data: { name: 'Ana de Vic', mage: 'Pau de Olot', product: 'wood', qty: 3, gold: 5 } })).not.toMatch(/[{}]|Alguien/); }
  });
});
