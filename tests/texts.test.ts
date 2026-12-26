import { describe, expect, it } from 'vitest';
import { BUILDINGS, PASTS, TRAITS } from '../src/engine/data.ts';
import { EVENTS } from '../src/engine/events.ts';
import { BUILDING, HINT, ORIGIN, TRAIT, line } from '../src/ui/es.ts';

const say = (key: string, data: Record<string, string | number> = {}, tick = 3) => line({ tick, key, weight: 2, data: { name: 'Oria', ...data } });
describe('Textos', () => {
  it('no falta ninguno', () => {
    expect(Object.keys(ORIGIN).sort()).toEqual(Object.keys(PASTS).sort()); expect(Object.keys(TRAIT).sort()).toEqual(Object.keys(TRAITS).sort()); expect(Object.keys(BUILDING).sort()).toEqual(Object.keys(BUILDINGS).sort());
    for (const h of Object.values(HINT)) expect(h).toHaveLength(3);
    for (const trait of Object.keys(TRAITS)) for (const k of ['mage.trait', 'mage.aside']) expect(say(k, { trait })).toMatch(/Oria/);
    for (const [kind, e] of Object.entries(EVENTS)) for (const o of ['', ...e.options.map((x) => `.${x.id}`)]) expect(say(`event.${kind}${o}`, { spell: 'prime', level: 3 }), `${kind}${o}`).not.toMatch(/undefined|[{}]/);
  });
  it('la llegada cuenta de dónde viene y las frases van rotando', () => {
    expect(say('mage.arrived', { origin: 'mill' })).toContain(ORIGIN.mill);
    expect(new Set([3, 7, 11].map((t) => say('mage.arrived', {}, t))).size).toBe(3);
  });
});
