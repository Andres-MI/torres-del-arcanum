/** Fechas señaladas (§34). Se anuncian con tiempo, se elige cómo celebrarlas y dejarlas pasar no tiene castigo. */
import type { Favor, GameState, Mage, Skill } from '../shared/types.ts';
import { B } from './data.ts';
import { YEAR, add, beds, clamp, dayOf, int, levelOf, log, pick, take, usable } from './core.ts';
import { isAdult } from './herd.ts';
import { createMage, maxHealth } from './mages.ts';
import { foodDays } from './goals.ts';
import { mood } from './world.ts';

const F = B.feasts;
type Data = Record<string, string | number>;
/** Precio de una celebración: `gold` y productos, por escuela o por persona en casa. */
type Option = { cost?: Record<string, number>; each?: Record<string, number>; can?: (s: GameState) => boolean; run: (s: GameState, dice: { rng: number }) => Data | void };
const home = (s: GameState): Mage[] => s.mages.filter((m) => !m.trip);
/** Nadie llega a iluminarse por una cena: hasta el tope de siempre. */
const mana = (m: Mage, n: number) => { m.focus = n < 0 ? Math.max(0, m.focus + n) : Math.max(m.focus, Math.min(B.focus.cap, m.focus + n)); };
const heal = (s: GameState, m: Mage, n: number) => { m.health = Math.max(m.health, Math.min(maxHealth(m, dayOf(s) + 1), m.health + n)); };
const learn = (m: Mage, k: Skill, n: number) => { m.skills[k] = clamp(m.skills[k] + n, 0, 100); };
const grant = (s: GameState, kind: Favor['kind'], days: number) => { s.favor = { kind, until: dayOf(s) + days + 1 }; };
const oxen = (s: GameState) => s.creatures.filter((c) => c.kind === 'stoneOx' && isAdult(s, c) && c.ill === undefined).length;
const showable = (s: GameState) => s.creatures.filter((c) => isAdult(s, c) && c.ill === undefined);
/** Lo que valora el jurado de la feria, de 0 a 100. */
export const beauty = (c: GameState['creatures'][number]): number => Math.min(100, c.care * 55 + c.health * 0.2 + (c.rare ? 30 : 0));

export const FEASTS: Record<string, { day: number; options: Record<string, Option> }> = {
  carnival: { day: 54, options: {
    meal: { each: { meat: 2 }, run: (s) => { for (const m of home(s)) mana(m, 8); } },
    masks: { cost: { gold: 300 }, run: (s) => { for (const r of s.rivals) if (r.region === s.region) mood(r, 5); } } } },
  easter: { day: 95, options: {
    meal: { each: { eggs: 3 }, run: (s) => { for (const m of home(s)) { heal(s, m, 15); mana(m, 4); } } },
    doors: { cost: { gold: 400 }, can: (s) => s.mages.length < beds(s), run: (s): Data => { if (s.mages.length >= beds(s)) { s.gold += 400; return { full: 1 }; } return { name: createMage(s, 'apprentice', false, [14, 18]).name }; } } } },
  midsummer: { day: 173, options: {
    fire: { cost: { wood: 60 }, run: (s, d): Data => { for (const m of home(s)) mana(m, 10); const m = home(s).length ? pick(d, home(s)) : null; if (m) m.health = Math.max(1, m.health - 5); return m ? { name: m.name } : {}; } },
    herbs: { run: (s, d) => { const n = home(s).length; for (const m of home(s)) mana(m, -6); const rare = pick(d, ['mandrake', 'moonflower']), qty = Math.ceil(n / 3); add(s, 'herbs', n * 3); if (qty) { add(s, rare, qty); s.tally[`find.${rare}`] = (s.tally[`find.${rare}`] ?? 0) + qty; } return { herbs: n * 3, product: rare, qty }; } } } },
  stars: { day: 219, options: {
    watch: { run: (s) => { const n = levelOf(s, 'observatory') ? 2 : 1; for (const m of home(s)) { learn(m, 'erudition', n); mana(m, -3); } return { n }; } },
    wish: { cost: { crystal: 20 }, run: (s) => grant(s, 'calm', F.favorDays) } } },
  vintage: { day: 248, options: {
    pick: { run: (s) => { const n = home(s).length; for (const m of home(s)) { mana(m, -5); learn(m, 'vigor', 1); } s.gold += n * F.wage; add(s, 'fruit', n * 6); return { gold: n * F.wage, fruit: n * 6 }; } },
    oxen: { can: (s) => oxen(s) > 0, run: (s) => { const gold = Math.min(8, oxen(s)) * F.oxWage; s.gold += gold; return { gold }; } } } },
  fair: { day: 268, options: {
    stall: { cost: { gold: 200 }, run: (s) => grant(s, 'sell', B.market.fairDays) },
    contest: { cost: { gold: 50 }, can: (s) => showable(s).length > 0, run: (s, d): Data => {
      const c = showable(s).sort((a, b) => beauty(b) - beauty(a))[0];
      if (!c) { s.gold += 50; return { none: 1 }; }
      const place = 1 + [int(d, 30, 90), int(d, 25, 75)].filter((x) => x > beauty(c)).length, [prestige, gold] = F.contest[place - 1]! as [number, number];
      s.prestige += prestige; s.gold += gold; return { kind: c.kind, place, prestige, gold }; } } } },
  souls: { day: 301, options: {
    vigil: { cost: { gold: 100 }, run: (s) => { const n = Math.min(12, 4 + 2 * s.graves.length); for (const m of home(s)) mana(m, n); return { n: s.graves.length }; } },
    ask: { can: (s) => s.graves.length > 0 && s.mages.some((m) => m.specialty === 'necromancer' && !m.trip), run: (s, d) => { for (const m of home(s)) { learn(m, 'erudition', 2); mana(m, -6); } return { name: s.graves.length ? pick(d, s.graves).name : '' }; } } } },
  christmas: { day: 354, options: {
    dinner: { each: { meat: 2, bread: 2 }, run: (s) => { for (const m of home(s)) { mana(m, 10); heal(s, m, 10); } } },
    village: { cost: { cereal: 150 }, run: (s) => grant(s, 'tithe', F.favorDays) } } },
};
export const FEAST_IDS = Object.keys(FEASTS);
/** Próximo día, de hoy en adelante, en que cae una fecha. */
export const nextDay = (id: string, from: number): number => { const d = FEASTS[id]!.day; return from + (((d - from) % YEAR) + YEAR) % YEAR; };
const coming = (from: number): { id: string; day: number } => FEAST_IDS.map((id) => ({ id, day: nextDay(id, from) })).sort((a, b) => a.day - b.day)[0]!;
export const costOf = (s: GameState, id: string, option: string): [string, number][] => {
  const o = FEASTS[id]!.options[option]!;
  return [...Object.entries(o.cost ?? {}), ...Object.entries(o.each ?? {}).map(([p, n]): [string, number] => [p, n * home(s).length])];
};
/** Motivo por el que no se puede celebrar así, o null. */
export function feastError(s: GameState, option: string): string | null {
  const f = s.feast;
  if (!f) return 'no-feast';
  if (f.choice) return 'feast-chosen';
  if (option === 'none') return null;
  const o = FEASTS[f.id]!.options[option];
  if (!o) return 'bad-argument';
  if (o.can && !o.can(s)) return 'feast-needs';
  return costOf(s, f.id, option).some(([p, n]) => (p === 'gold' ? s.gold : usable(s, p)) < n) ? 'cannot-afford' : null;
}
/** Se paga al decidir y se celebra el día que toca. */
export function celebrate(s: GameState, option: string): string | null {
  const e = feastError(s, option);
  if (e) return e;
  if (option !== 'none') for (const [p, n] of costOf(s, s.feast!.id, option)) { if (p === 'gold') s.gold -= n; else take(s, p, n); }
  s.feast!.choice = option;
  return null;
}
/** Deja dicho qué hacer cada año en una fecha, o nada. */
export function setCustom(s: GameState, id: string, option: string | null): string | null {
  if (!FEASTS[id] || (option !== null && option !== 'none' && !FEASTS[id].options[option])) return 'bad-argument';
  if (option === null) delete s.customs[id]; else s.customs[id] = option;
  return null;
}
/** La costumbre se cumple sola si no deja a la escuela sin oro ni cena. */
function byCustom(s: GameState): void {
  const f = s.feast, want = f && s.customs[f.id];
  if (!f || f.choice || !want || feastError(s, want)) return;
  const gold = want === 'none' ? 0 : costOf(s, f.id, want).find(([p]) => p === 'gold')?.[1] ?? 0;
  if (want === 'none' || ((!gold || s.gold - gold >= F.reserve) && foodDays(s) >= F.foodDays)) celebrate(s, want);
}
/** Cierre del día. Tiene azar propio: el de la partida solo se toca si llega alguien nuevo. */
export function closeFeasts(s: GameState): void {
  const day = dayOf(s);
  if (s.favor && day >= s.favor.until) s.favor = null;
  byCustom(s);
  if (s.feast && day >= s.feast.day) {
    const { id, choice } = s.feast;
    s.feast = null;
    if (choice && choice !== 'none') {
      const data = FEASTS[id]!.options[choice]!.run(s, { rng: (Math.imul(s.seed ^ 0x2545f491, 0x9e3779b1) + Math.imul(day + 1, 0x85ebca6b)) | 0 }) ?? {};
      s.tally['feast.done'] = (s.tally['feast.done'] ?? 0) + 1; s.tally[`feast.${id}`] = (s.tally[`feast.${id}`] ?? 0) + 1;
      log(s, 2, `feast.${id}.${choice}`, data);
    } else if (!choice) log(s, 1, 'feast.passed', { feast: id });
  }
  if (!s.feast && s.mages.length) {
    const n = coming(day + 1);
    if (n.day - day <= F.notice) { s.feast = { ...n, choice: null }; byCustom(s); if (!s.feast.choice) log(s, 2, 'feast.open', { feast: n.id, days: n.day - day }); }
  }
}
