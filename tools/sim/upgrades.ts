/**
 * Compara las dos mejoras de cada edificio: cuánto vale cada una al año, en oro, frente a no poner ninguna.
 * Uso: npm run balance. Cada pareja se prueba en dos situaciones, porque ninguna debe ganar siempre ni perder por mucho.
 */
import { add, dayOf } from '../../src/engine/core.ts';
import { advance, newGame } from '../../src/engine/game.ts';
import { createMage } from '../../src/engine/mages.ts';
import { addCreature, worth } from '../../src/engine/herd.ts';
import { runSlot } from '../../src/engine/tasks.ts';
import { B, CREATURES, PRODUCTS, UPGRADES } from '../../src/engine/data.ts';
import { upgradesFor } from '../../src/engine/build.ts';
import type { GameState, Mage, Skill, Task } from '../../src/shared/types.ts';

const YEAR = 360, SEEDS = 4;
/** Lo que vale una franja de un mago corriente: picar piedra. Una página copiada se valora para que copiar rinda un 30 % más. */
const SLOT = 11, PAGE = 3.4;
/** El pergamino se hace para no comprarlo: se valora para que el taller rinda como la copia. */
let crafting = false;
const price = (p: string, stars = 0) => (crafting && p === 'parchment' ? 17.5 : PRODUCTS[p]!.price * B.market.sell) * (stars ? stars * B.market.quality : 1);
const stock = (s: GameState) => Object.entries(s.store).reduce((t, [p, l]) => t + l.reduce((q, x) => q + x.qty * price(p, x.stars), 0), 0);
const SUPPLY = ['wood', 'stone', 'iron', 'water', 'crystal', 'dust', 'hide', 'wool', 'parchment', 'ink', 'quill', 'flask', 'galls', 'hay', 'herbs', 'cereal', 'seeds', 'flour', 'bread', 'meat', 'fish', 'fruit', 'vegetable', 'legume', 'eggs', 'honey', 'milk'];

/** Escuela igual para todos: mismos magos, sanos, sin rasgos y con almacén de sobra. */
function school(seed: number, level: number, people: number, building: string, upgrade?: string): GameState {
  const s = newGame({ school: 'Balanza', seed, orientation: 'scribes' });
  for (const [id, b] of Object.entries(s.buildings)) { b.level = id === 'garden' ? 0 : 1; b.work = null; }
  Object.assign(s.buildings[building]!, { level }, upgrade ? { upgrade } : {});
  s.buildings.warehouse!.level = 4; s.schoolLevel = 1;
  while (s.mages.length < people) createMage(s, 'mage', true, [25, 30]);
  s.mages.length = people; s.gold = 1e6;
  for (const m of s.mages) { m.past.traits = []; m.birthDay = dayOf(s) - 30 * YEAR; fit(m); }
  return s;
}
const fit = (m: Mage) => { for (const k in m.skills) m.skills[k as Skill] = 60; m.focus = 80; m.health = 100; m.illness = null; };
const refill = (s: GameState) => { s.store = {}; for (const p of SUPPLY) add(s, p, PRODUCTS[p]!.store === 'kitchen' ? 25 : 200); s.graves = []; s.event = null; s.gold = 1e6; };

/** Pociones distintas entre las que se reparte la venta. */
const KINDS = 5;
type Try = { days?: number; /** El trabajo ya está decidido: las franjas en vano no se aprovechan en otra cosa. */ fixed?: boolean; people?: number; tasks: (Task | null)[][]; steady?: boolean; begin?: (s: GameState) => void; each?: (s: GameState, day: number) => number; end?: (s: GameState) => number };
/** Valor anual: lo producido, más las franjas que quedan libres para otra cosa. */
function run(seed: number, level: number, building: string, upgrade: string | undefined, x: Try): number {
  const s = school(seed, level, x.people ?? 12, building, upgrade), days = x.days ?? YEAR, made: Record<string, number> = {}, paid: Record<string, number> = {}; let sum = 0;
  crafting = building === 'workshop';
  for (let d = 0; d < 60; d++) { refill(s); s.mages.forEach(fit); advance(s, 4); } // empieza en primavera
  refill(s); x.begin?.(s);
  for (let d = 0; d < days; d++) {
    refill(s); if (x.steady !== false) s.mages.forEach(fit);
    s.mages.forEach((m, i) => { m.schedule = [...(x.tasks[i % x.tasks.length] ?? [null, null, null, null])] as Mage['schedule']; });
    const was = stock(s), pages = s.books.reduce((t, b) => t + b.pages, 0); let worked = 0, asked = 0;
    if (x.fixed) advance(s, 4); else for (let k = 0; k < 4; k++) {
      const before = s.mages.map((m) => m.done.length); asked += s.mages.filter((m) => m.schedule[s.tick % 4]).length;
      if (k < 3) { advance(s, 1); worked += s.mages.reduce((t, m, i) => t + m.done.length - (before[i] ?? 0), 0); }
      else { const keep = structuredClone(s); advance(s, 1); worked += lastSlot(keep); }
    }
    for (const p in s.store) if (PRODUCTS[p]!.crafted && PRODUCTS[p]!.store === 'cellar') { const l = s.store[p]!; made[p] = (made[p] ?? 0) + l.reduce((t, q) => t + q.qty, 0); paid[p] = (paid[p] ?? 0) + l.reduce((t, q) => t + q.qty * price(p, q.stars), 0); }
    sum += stock(s) - was + (s.books.reduce((t, b) => t + b.pages, 0) - pages) * PAGE + (x.fixed ? 0 : asked - worked) * SLOT + (x.each?.(s, d) ?? 0);
  }
  // Vender mucho de lo mismo baja su precio (§10): se descuenta lo que se perdería vendiéndolo todo cada día.
  for (const p in made) sum -= paid[p]! * (1 - Math.max(B.market.glutFloor, 1 - ((made[p]! / days) * PRODUCTS[p]!.price) / KINDS / B.market.glutFade / B.market.glut));
  return ((sum + (x.end?.(s) ?? 0)) * YEAR) / days;
}
/** La última franja borra la cuenta del día al cerrarse: se mide aparte. */
function lastSlot(s: GameState): number { const n = s.mages.map((m) => m.done.length); runSlot(s); return s.mages.reduce((t, m, i) => t + m.done.length - n[i]!, 0); }

const all = (t: Task): (Task | null)[] => (t.kind === 'distill' ? [null, t, t, null] : [t, t, t, t]);
/** `n` magos en lo mismo todo el día. El primero es el Archimago, que no copia. */
const crew = (n: number, t: Task): Try['tasks'] => Array.from({ length: 16 }, (_, i) => (i && i <= n ? all(t) : [null, null, null, null]));
const COPY: Task = { kind: 'copy', arg: 'healing:1' };
const fresh = (s: GameState) => { s.books = s.books.filter((b) => b.pages >= b.total && b.spell !== 'healing'); return 0; };
type Case = [string, (level: number) => Try];
const places = (t: Task, per: number, more: Partial<Try> = {}): Case[] => [['pocos', (n) => ({ tasks: crew(per * n, t), days: 60, ...more })], ['muchos', (n) => ({ tasks: crew((per + 1) * n, t), days: 60, ...more })]];
const garden = (crop: string): Try => ({ fixed: true, tasks: crew(2, { kind: 'garden' }), begin: (s) => { s.plots = Array.from({ length: s.buildings.garden!.level }, () => ({ crop, phase: 'empty', progress: 0, days: 0, cared: 0, caredToday: false, bonus: 0 })) as GameState['plots']; } });
const herd = (kinds: string[], share: number): Try => ({
  fixed: true, tasks: crew(3 + kinds.length, { kind: 'tend' }), days: YEAR,
  begin: (s) => { s.creatures = []; const n = Math.floor(s.buildings.pens!.level * B.capacity.pens * share); for (let i = 0; i < n; i++) { const k = kinds[i % kinds.length]!; addCreature(s, k, i % 4 < 3 ? 'f' : 'm', dayOf(s) - CREATURES[k]!.adult - i * 3); } },
  end: (s) => s.creatures.reduce((t, c) => t + worth(s, c), 0),
});
/** Lo que cuesta un brote: cinco magos caen a la vez. Cada día de cama son dos franjas, y una muerte, lo que da un mago en un año. */
function outbreak(level: number, upgrade: string | undefined, healers: number, hurt: number, seeds: number): number {
  let cost = 0;
  for (let k = 1; k <= seeds; k++) {
    const s = school(k, level, 12, 'infirmary', upgrade); s.buildings.dormitory!.level = 2;
    s.mages.slice(7).forEach((m) => { m.health = hurt; }); const ids = s.mages.slice(1, 1 + healers).map((m) => m.id);
    for (let d = 0; d < 70; d++) {
      refill(s); for (const m of s.mages) m.schedule = (ids.includes(m.id) ? all({ kind: 'heal' }) : [null, null, null, null]) as Mage['schedule'];
      advance(s, 4); const ill = s.mages.filter((m) => m.illness).length; cost += ill * 2 * SLOT; if (!ill) break;
    }
    cost += (12 - s.mages.length) * 2 * SLOT * YEAR;
  }
  return cost / seeds;
}
const CASES: Record<string, Case[]> = {
  library: places(COPY, 2, { each: fresh }), laboratory: places({ kind: 'distill', arg: 'healthPotion' }, 1), mill: places({ kind: 'grind', arg: 'dust' }, 1), workshop: places({ kind: 'craft', arg: 'parchment' }, 2),
  kitchen: [['poca cocina', () => ({ people: 16, tasks: crew(0, COPY).map((_, i) => (i === 0 ? [null, { kind: 'cook', arg: 'bread' }, null, null] : [null, null, null, null])) as Try['tasks'], days: 90 })], ['mucha cocina', () => ({ people: 16, tasks: Array.from({ length: 16 }, (_, i) => (i < 2 ? [null, { kind: 'cook', arg: 'bread' }, { kind: 'cook', arg: 'bread' }, null] : [null, null, null, null])) as Try['tasks'], days: 90 })]],
  garden: [['cereal', () => garden('cereal')], ['hierbas', () => garden('herbs')]],
  pens: [['cabras y sapos', () => herd(['mossGoat', 'singingToad'], 1)], ['aves', () => herd(['emberHen', 'mistGoose', 'lunarMoth'], 1)]],
};
/** Lo que no se puede medir con una tarea: se calcula con las reglas. */
const byRule: Record<string, (level: number) => [string, number, number][]> = {
  // Caben más magos (solo sirve si se llenan las camas) o rinden más los que hay.
  dormitory: (n) => { const work = 2 * SLOT * YEAR, food = 3 * B.market.buy * YEAR, size = B.capacity.dormitory * n; return [['camas de sobra', 0, size * 0.7 * work * (UPGRADES.woolBeds!.sleep! - 1)], ['camas llenas', UPGRADES.bunks!.room! * n * (work - food), size * work * (UPGRADES.woolBeds!.sleep! - 1)]]; },
  // Franjas de meditación que se ahorran, según lo que ya aporte la escuela.
  meditationHall: () => (['al empezar', 'escuela hecha'] as const).map((t, late) => { const from = late ? 1.25 : 0.25, list = Array.from({ length: 8 }, (_, i) => from + i * 0.25), need = (x: number, f: number) => Math.ceil(Math.max(0, 3 - x) / f - 1e-9); return [t, list.reduce((q, x) => q + need(x, 1) - need(x, UPGRADES.cushions!.meditate!), 0), list.reduce((q, x) => q + need(x, 1) - need(x + UPGRADES.hourglass!.calm!, 1), 0)].map((v) => (typeof v === 'number' ? (v / list.length) * 12 * SLOT * YEAR : v)) as [string, number, number]; }),
  // Comer lo más barato, o aprender el oficio cada noche (media de cuatro años).
  refectory: () => [8, 24].map((n) => { let v = 45, gain = 0; for (let d = 0; d < 4 * YEAR; d++) { v += UPGRADES.readings!.study! * (1 - v / 100); let base = 45; base = Math.min(v, base); gain += ((0.98 * (v - base)) / 100 / 1.0) * 2 * SLOT; } return [`${n} magos`, n * 1.6 * B.market.buy * YEAR, (n * gain) / 4]; }),
  // Ahorrarse ampliar el almacén (repartido en cuatro años) o vender algo más caro.
  warehouse: (n) => { const more = ((B.capacity.materialsBase + B.capacity.materials * n) * (UPGRADES.shelves!.stock! - 1)) / B.capacity.materials, level = 500 * B.building.costGrowth ** n + 200 * 11 * B.market.buy * B.building.matGrowth ** n, sales = 8 * n * 2 * SLOT * YEAR * 0.7; return [['compra mucho', (more * level) / 4, sales * 0.6 * (UPGRADES.scales!.sell! - 1)], ['vende mucho', (more * level * 0.5) / 4, sales * (UPGRADES.scales!.sell! - 1)]]; },
};

export type Row = { building: string; level: number; when: string; a: number; b: number };
export function compare(building: string, level: number, seeds = SEEDS): Row[] {
  const rule = byRule[building]; if (rule) return rule(level).map(([when, a, b]) => ({ building, level, when, a, b }));
  const [a, b] = upgradesFor(building) as [string, string];
  // Dos brotes al año, con un sanador o con dos.
  if (building === 'infirmary') return ([1, 2] as const).map((n) => { const save = (u: string) => [50, 25].reduce((t, hurt) => t + outbreak(level, undefined, n, hurt, seeds * 40) - outbreak(level, u, n, hurt, seeds * 40), 0); return { building, level, when: n > 1 ? 'dos sanadores' : 'un sanador', a: save(a), b: save(b) }; });
  return CASES[building]!.map(([when, x]) => { const mean = (u?: string) => { let t = 0; for (let k = 1; k <= seeds; k++) t += run(k, level, building, u, x(level)); return t / seeds; }, none = mean(); return { building, level, when, a: mean(a) - none, b: mean(b) - none }; });
}
if (process.argv[1]?.endsWith('upgrades.ts')) {
  const only = process.argv[2]?.split(',') ?? [...Object.keys(byRule), ...Object.keys(CASES), 'infirmary'];
  for (const id of only) for (const level of [1, 2, 3]) {
    const rows = compare(id, level), [a, b] = upgradesFor(id) as [string, string], A = rows.reduce((t, r) => t + r.a, 0) / rows.length, C = rows.reduce((t, r) => t + r.b, 0) / rows.length;
    console.log(`${id} ${level}: ${a} ${Math.round(A)} / ${b} ${Math.round(C)} = ${(A / C).toFixed(2)}   ${rows.map((r) => `[${r.when}: ${Math.round(r.a)} / ${Math.round(r.b)}]`).join(' ')}`);
  }
}
