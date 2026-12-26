import { describe, expect, it } from 'vitest';
import { GOALS } from '../src/engine/goals.ts';
import { B, BUILDINGS, ORNAMENTS, PASTS, ROOFS, TRAITS, UPGRADES } from '../src/engine/data.ts';
import { EVENTS } from '../src/engine/events.ts';
import { BUILDING, HABIT, HINT, ORIGIN, ORNAMENT, ROOF, TRAIT, UPGRADE, goalText, line } from '../src/ui/es.ts';

const say = (key: string, data: Record<string, string | number> = {}, tick = 3) => line({ tick, key, weight: 2, data: { name: 'Oria', ...data } });
describe('Textos', () => {
  it('no falta ninguno', () => {
    expect(Object.keys(ORIGIN).sort()).toEqual(Object.keys(PASTS).sort()); expect(Object.keys(TRAIT).sort()).toEqual(Object.keys(TRAITS).sort()); expect(Object.keys(BUILDING).sort()).toEqual(Object.keys(BUILDINGS).sort());
    for (const [k, h] of Object.entries(HINT)) { expect(h).toHaveLength(k === 'founder' ? B.persona.founders : B.persona.hints); expect(new Set(h).size).toBe(h.length); }
    expect(new Set(Object.values(ORIGIN)).size).toBe(Object.keys(ORIGIN).length); expect(Object.keys(HABIT).sort()).toEqual(Object.keys(TRAITS).sort());
    for (const trait of Object.keys(TRAITS)) for (const k of ['mage.trait', 'mage.aside']) expect(say(k, { trait })).toMatch(/Oria/);
    for (const [kind, e] of Object.entries(EVENTS)) for (const o of ['', ...e.options.map((x) => `.${x.id}`)]) expect(say(`event.${kind}${o}`, { spell: 'prime', level: 3 }), `${kind}${o}`).not.toMatch(/undefined|[{}]/);
  });
  it('mejoras, adornos y metas tienen nombre', () => {
    expect(Object.keys(UPGRADE).sort()).toEqual(Object.keys(UPGRADES).sort()); expect(Object.keys(ORNAMENT).sort()).toEqual(Object.keys(ORNAMENTS).sort()); expect(Object.keys(ROOF).sort()).toEqual(Object.keys(ROOFS.colors).sort());
    const arg: Record<string, string> = { make: 'wood', build: 'library', wonder: 'council', raise: 'library', copy: 'healing:1', herd: 'emberHen', skill: 'talent', rare: '3' };
    for (const id of Object.keys(GOALS)) for (const target of [1, 5]) { const t = goalText({ id, target, ...(arg[id] ? { arg: arg[id] } : {}) }); expect(t, id).not.toMatch(/undefined|Cumplir la meta/); expect(say('goal.done', { goal: id, target, prestige: 3, prize: 'rune', qty: 2, ...(arg[id] ? { arg: arg[id] } : {}) }), id).not.toMatch(/undefined/); }
    expect(say('building.improved', { building: 'kitchen', upgrade: 'bigOven' })).toBe('Ha terminado la obra en Cocina, que ahora tiene una mejora: horno grande.');
  });
  it('la llegada cuenta de dónde viene y las frases van rotando', () => {
    expect(say('mage.arrived', { origin: 'mill' })).toContain(ORIGIN.mill);
    expect(new Set([3, 7, 11].map((t) => say('mage.arrived', {}, t))).size).toBe(3);
  });
});
