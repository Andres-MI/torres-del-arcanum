import { describe, expect, it } from 'vitest';
import { advance, apply, newGame, upgrade } from '../src/engine/game.ts';
import { BUILDINGS, UPGRADES } from '../src/engine/data.ts';
import { add, beds, charm, penRoom, usable } from '../src/engine/core.ts';
import { checkGoals, progress, swapWait } from '../src/engine/goals.ts';
import { ornamentsFor, upgradesFor } from '../src/engine/build.ts';
import { capOf } from '../src/engine/tasks.ts';

const start = () => newGame({ school: 'Prueba', seed: 7, orientation: 'scribes' });
const rich = () => { const s = start(); s.gold = 1e6; for (const b of Object.values(s.buildings)) b.level = Math.max(1, b.level); for (const p of ['wood', 'stone', 'iron', 'crystal']) add(s, p, 1e5); return s; };

describe('Metas', () => {
  it('hay siempre tres, sin cumplir, y la primera es repartir tareas', () => {
    const s = start();
    expect(s.goals).toHaveLength(3); expect(s.goals[0]!.id).toBe('tasks');
    for (let d = 0; d < 200; d++) { advance(s, 4); expect(s.goals).toHaveLength(3); for (const g of s.goals) expect(progress(s, g)).toBeLessThan(g.target); }
  });
  it('al cumplirla da prestigio y premio, y propone otra', () => {
    const s = start(), was = s.goals[1]!;
    s.goals[1] = { id: 'friend', target: 70, from: 0, day: 0, prize: { product: 'rune', qty: 3 } };
    s.rivals.find((r) => r.region === s.region)!.attitude = 80; checkGoals(s);
    expect(s.prestige).toBe(3); expect(s.goals[1]).not.toEqual(was); expect(s.goals[1]!.id).not.toBe('friend');
    expect(usable(s, 'rune') > 0).toBe(true); expect(s.chronicle.at(-1)!.key).toBe('goal.done');
  });
  it('se puede pedir otra, pero no dos seguidas en el mismo plazo', () => {
    const s = start(), was = s.goals[1]!;
    expect(apply(s, { type: 'swapGoal', term: 1 }).ok).toBe(true); expect(s.goals[1]).not.toEqual(was); expect(swapWait(s, 1)).toBeGreaterThan(0);
    expect(apply(s, { type: 'swapGoal', term: 1 }).ok).toBe(false); expect(apply(s, { type: 'swapGoal', term: 2 }).ok).toBe(true); expect(apply(s, { type: 'swapGoal', term: 9 }).ok).toBe(false);
  });
  it('proponer metas no cambia el azar de la partida', () => {
    const a = start(), b = start(); apply(b, { type: 'swapGoal', term: 0 }); expect(b.rng).toBe(a.rng);
  });
  it('una partida guardada de antes recibe su tablero', () => {
    const s = start() as Partial<ReturnType<typeof start>>; delete s.goals; delete s.tally; delete s.prestige; delete s.goalSwaps; delete s.recentGoals;
    const n = upgrade(s as ReturnType<typeof start>); expect(n.goals).toHaveLength(3); advance(n, 40);
  });
});

describe('Mejoras y adornos', () => {
  it('doce edificios tienen dos mejoras cada uno', () => {
    const with2 = Object.keys(BUILDINGS).filter((b) => upgradesFor(b).length); expect(with2).toHaveLength(12);
    for (const b of with2) expect(upgradesFor(b)).toHaveLength(2);
  });
  it('se pagan, tardan sus días y no suben de nivel; la segunda sustituye a la primera', () => {
    const s = rich(), n = beds(s), level = s.buildings.dormitory!.level, gold = s.gold;
    expect(apply(s, { type: 'improve', building: 'dormitory', upgrade: 'bunks' }).ok).toBe(true);
    expect(s.gold).toBe(gold - UPGRADES.bunks!.gold); expect(beds(s)).toBe(n); expect(apply(s, { type: 'build', building: 'dormitory' }).ok).toBe(false);
    advance(s, 4 * UPGRADES.bunks!.days); expect(s.buildings.dormitory!.upgrade).toBe('bunks'); expect(s.buildings.dormitory!.level).toBe(level); expect(beds(s)).toBe(n + level);
    add(s, 'wool', 300); expect(apply(s, { type: 'improve', building: 'dormitory', upgrade: 'woolBeds' }).ok).toBe(true); advance(s, 4 * UPGRADES.woolBeds!.days);
    expect(beds(s)).toBe(n); expect(apply(s, { type: 'improve', building: 'kitchen', upgrade: 'bunks' }).ok).toBe(false);
  });
  it('dan más puestos y más sitio', () => {
    const s = rich(), pens = penRoom(s), two = s.buildings.infirmary!;
    expect(capOf(s, 'copy')).toBe(2 * s.buildings.library!.level); s.buildings.library!.upgrade = 'doubleDesks'; expect(capOf(s, 'copy')).toBe(3 * s.buildings.library!.level);
    two.upgrade = 'secondHealer'; expect(capOf(s, 'heal')).toBe(2); s.buildings.pens!.upgrade = 'loft'; expect(penRoom(s)).toBeGreaterThan(pens);
  });
  it('los adornos piden prestigio sin gastarlo, dan encanto y se quitan gratis', () => {
    const s = rich();
    expect(apply(s, { type: 'adorn', building: 'kitchen', ornament: 'vane' }).ok).toBe(false); s.prestige = 40;
    expect(apply(s, { type: 'adorn', building: 'kitchen', ornament: 'vane' }).ok).toBe(true); expect(s.prestige).toBeGreaterThanOrEqual(40); expect(charm(s)).toBe(5);
    expect(apply(s, { type: 'adorn', building: 'kitchen', ornament: null }).ok).toBe(true); expect(charm(s)).toBe(0);
    expect(ornamentsFor('garden')).toEqual([]); expect(ornamentsFor('pens')).not.toContain('vane'); expect(apply(s, { type: 'adorn', building: 'pens', ornament: 'ivy' }).ok).toBe(false);
  });
  it('el tejado se pinta donde hay tejado', () => {
    const s = rich(); expect(apply(s, { type: 'paint', building: 'kitchen', roof: 'teal' }).ok).toBe(true); expect(s.buildings.kitchen!.roof).toBe('teal');
    expect(apply(s, { type: 'paint', building: 'pens', roof: 'teal' }).ok).toBe(false); expect(apply(s, { type: 'paint', building: 'kitchen', roof: 'pink' }).ok).toBe(false);
  });
  it('un edificio perdido pierde su mejora y su adorno', () => {
    const s = start(); advance(s, 4 * 29);
    Object.assign(s.buildings.library!, { level: 1, condition: 1, upgrade: 'newGlass', ornament: 'roses' }); s.schoolLevel = 4; s.gold = 0; advance(s, 4);
    expect(s.buildings.library).toEqual({ level: 0, condition: 100, work: null });
  });
});
