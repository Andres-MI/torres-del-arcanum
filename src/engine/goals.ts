/** Tablero de metas: siempre hay tres, a corto, medio y largo plazo (§30). No caducan ni se pierden. */
import type { GameState, Goal, Skill } from '../shared/types.ts';
import { B, BUILDINGS, CREATURES, PRODUCTS, SPELLS } from './data.ts';
import { add, averageFocus, beds, dayOf, freeSites, hasBook, int, levelOf, log, pick, seasonOf, usable } from './core.ts';
import { bookFor, needsSite } from './build.ts';
import { PLAYER } from './world.ts';

export type Term = 0 | 1 | 2;
type Draft = { arg?: string; target: number };
type Def = { term: Term; /** Propuestas que tienen sentido ahora. */ offer: (s: GameState) => Draft[]; now: (s: GameState, g: Goal) => number; /** Cuenta desde que se propuso. */ since?: boolean };
const count = (key: string) => (s: GameState) => s.tally[key] ?? 0;
const when = (ok: boolean, ...d: Draft[]): Draft[] => (ok ? d : []);
const done = (s: GameState) => s.books.filter((b) => b.pages >= b.total);
const adults = (s: GameState, kind: string) => s.creatures.filter((c) => c.kind === kind && dayOf(s) - c.born >= CREATURES[kind]!.adult).length;
const decorated = (s: GameState) => Object.values(s.buildings).filter((b) => b.ornament).length;
const improved = (s: GameState) => Object.values(s.buildings).filter((b) => b.upgrade).length;
const best = (s: GameState, k: Skill) => Math.max(0, ...s.mages.map((m) => m.skills[k]));
export const foodDays = (s: GameState): number => (s.mages.length ? Math.floor(Object.keys(PRODUCTS).filter((p) => PRODUCTS[p]!.food).reduce((t, p) => t + usable(s, p), 0) / s.mages.length) : 0);
/** Lo que se puede fabricar en casa y cuánto pedir. */
const MAKES: [string, string, number][] = [['wood', '', 200], ['stone', '', 150], ['bread', 'kitchen', 80], ['cheese', 'kitchen', 12], ['flour', 'mill', 120], ['parchment', 'workshop', 15], ['ink', 'workshop', 15], ['healthPotion', 'laboratory', 20], ['focusElixir', 'laboratory', 4], ['robe', 'weavery', 10], ['fish', '', 50]];
const next = (n: number, step: number) => (Math.floor(n / step) + 1) * step;

export const GOALS: Record<string, Def> = {
  tasks: { term: 0, offer: (s) => when(s.mages.length > 0, { target: s.mages.length }), now: (s, g) => (s.mages.every((m) => m.trip || m.schedule.some(Boolean)) ? g.target : s.mages.filter((m) => m.trip || m.schedule.some(Boolean)).length) },
  make: { term: 0, since: true, offer: (s) => MAKES.filter(([, b]) => !b || levelOf(s, b)).map(([arg, , target]) => ({ arg, target })), now: (s, g) => s.tally[`make.${g.arg}`] ?? 0 },
  harvest: { term: 0, since: true, offer: (s) => when(seasonOf(dayOf(s)) === 'spring' || seasonOf(dayOf(s)) === 'summer', { target: Math.max(1, s.plots.length) }), now: count('garden.harvest') },
  pantry: { term: 0, offer: (s) => when(foodDays(s) < 15, { target: 20 }), now: foodDays },
  mana: { term: 0, offer: (s) => when(averageFocus(s) < 65, { target: 70 }), now: (s) => Math.floor(averageFocus(s)) },
  healthy: { term: 0, offer: (s) => when(s.mages.some((m) => m.illness), { target: 1 }), now: (s) => Number(!s.mages.some((m) => m.illness)) },
  visit: { term: 0, since: true, offer: (s) => when(s.mages.filter((m) => m.rank === 'mage').length > 2, { target: 1 }), now: count('trip.visit') },
  trade: { term: 0, since: true, offer: () => [{ target: 3 }], now: count('trade') },
  build: { term: 1, offer: (s) => Object.keys(BUILDINGS).filter((id) => !BUILDINGS[id]!.advanced && !levelOf(s, id) && (!needsSite(s, id) || freeSites(s).length)).map((arg) => ({ arg, target: 1 })), now: (s, g) => levelOf(s, g.arg!) },
  raise: { term: 1, offer: (s) => Object.keys(BUILDINGS).filter((id) => { const n = levelOf(s, id); return n > 0 && n < BUILDINGS[id]!.max && BUILDINGS[id]!.days < 100 && hasBook(s, 'architecture', bookFor(id, n + 1)); }).map((arg) => ({ arg, target: levelOf(s, arg) + 1 })), now: (s, g) => levelOf(s, g.arg!) },
  copy: { term: 1, offer: (s) => when(levelOf(s, 'library') > 0, ...Object.keys(SPELLS).flatMap((id) => { const n = [1, 2].find((k) => k <= SPELLS[id]!.levels && !hasBook(s, id, k)); return n ? [{ arg: `${id}:${n}`, target: 1 }] : []; })), now: (s, g) => { const [id, n] = g.arg!.split(':') as [string, string]; return Number(hasBook(s, id, Number(n))); } },
  herd: { term: 1, offer: (s) => when(levelOf(s, 'pens') > 0, ...['emberHen', 'mistGoose', 'mossGoat', 'stoneOx', 'lunarMoth'].filter((k) => adults(s, k) < 6).map((arg) => ({ arg, target: arg === 'stoneOx' ? 4 : 8 }))), now: (s, g) => adults(s, g.arg!) },
  friend: { term: 1, offer: (s) => when(!s.rivals.some((r) => r.region === s.region && r.attitude >= 70), { target: 70 }), now: (s) => Math.floor(Math.max(0, ...s.rivals.filter((r) => r.region === s.region).map((r) => r.attitude))) },
  skill: { term: 1, offer: (s) => (['vigor', 'dexterity', 'talent', 'erudition', 'presence'] as Skill[]).filter((k) => best(s, k) < 85).map((arg) => ({ arg, target: Math.max(50, next(best(s, arg) + 4, 5)) })), now: (s, g) => Math.floor(best(s, g.arg as Skill)) },
  feast: { term: 1, since: true, offer: () => [{ target: 1 }], now: count('feast.done') },
  improve: { term: 1, offer: (s) => when(s.gold > 6000 && improved(s) < 12, { target: improved(s) + 1 }), now: improved },
  adorn: { term: 1, offer: (s) => when(decorated(s) < 20, { target: decorated(s) + 3 }), now: decorated },
  level: { term: 2, offer: (s) => when(s.schoolLevel < 4, { target: s.schoolLevel + 1 }), now: (s) => s.schoolLevel },
  magister: { term: 2, offer: (s) => when(s.offices[s.region]?.holder !== PLAYER && s.schoolLevel > 1, { target: 1 }), now: (s) => Number(s.offices[s.region]?.holder === PLAYER) },
  enlighten: { term: 2, since: true, offer: (s) => when(averageFocus(s) > 70 && s.mages.some((m) => !m.enlightened), { target: 1 }), now: count('mage.enlightened') },
  people: { term: 2, offer: (s) => when(s.mages.length < 40, { target: Math.max(s.mages.length + 3, Math.min(next(s.mages.length + 2, 5), beds(s))) }), now: (s) => s.mages.length },
  books: { term: 2, offer: (s) => when(levelOf(s, 'library') > 0 && done(s).length < 35, { target: next(done(s).length + 2, 5) }), now: (s) => done(s).length },
  rare: { term: 2, offer: (s) => [3, 4].filter((n) => done(s).filter((b) => b.level === n - 1).length > 1 && done(s).filter((b) => b.level === n).length < (n === 3 ? 7 : 6)).map((n) => ({ arg: String(n), target: done(s).filter((b) => b.level === n).length + 1 })), now: (s, g) => done(s).filter((b) => b.level === Number(g.arg)).length },
  wonder: { term: 2, offer: (s) => when(hasBook(s, 'architecture', 1), ...Object.keys(BUILDINGS).filter((id) => BUILDINGS[id]!.advanced && !levelOf(s, id) && freeSites(s).length).map((arg) => ({ arg, target: 1 }))), now: (s, g) => levelOf(s, g.arg!) },
};
/** Avance de una meta, de 0 a su objetivo. */
export const progress = (s: GameState, g: Goal): number => Math.max(0, Math.min(g.target, GOALS[g.id]!.now(s, g) - g.from));
const name = (id: string, arg?: string) => (arg ? `${id}:${arg}` : id);

/** Propone una meta que aún no esté cumplida y que no se haya visto hace poco. Tiene su propio azar: no altera la partida. */
function propose(s: GameState, term: Term): Goal {
  const d = { rng: (Math.imul(s.seed ^ 0x3c6ef372, 33) + Math.imul(s.tick + 1, 0x9e3779b1) + Math.imul(s.recentGoals.length + term * 7 + (s.tally['goal.done'] ?? 0) * 31 + (s.tally['goal.swap'] ?? 0) * 101, 0x85ebca6b)) | 0 };
  const all: Goal[] = Object.entries(GOALS).filter(([, x]) => x.term === term).map(([id, x]) => x.offer(s).map((o): Goal => ({ id, ...o, from: x.since ? x.now(s, { id, ...o, from: 0, day: 0 }) : 0, day: dayOf(s) })).filter((g) => progress(s, g) < g.target)).filter((l) => l.length).map((l) => { const fresh = l.filter((g) => !s.recentGoals.includes(name(g.id, g.arg))); return pick(d, fresh.length ? fresh : l); });
  const fresh = all.filter((g) => !s.recentGoals.includes(name(g.id, g.arg)) && !s.recentGoals.slice(-2).some((r) => r.split(':')[0] === g.id));
  // La primera de todas enseña a repartir el trabajo.
  const g = (term === 0 && !s.recentGoals.length && all.find((x) => x.id === 'tasks')) || (all.length ? pick(d, fresh.length ? fresh : all) : { id: 'make', arg: 'wood', target: 200, from: s.tally['make.wood'] ?? 0, day: dayOf(s) });
  const prizes = B.goals.prizes[term]!;
  if (prizes.length) { const [product, qty] = pick(d, prizes) as [string, number]; g.prize = { product, qty: Math.max(1, qty + int(d, -1, 1)) }; }
  s.recentGoals = [...s.recentGoals, name(g.id, g.arg)].slice(-9);
  return g;
}
export function openGoals(s: GameState): void { for (const t of [0, 1, 2] as Term[]) s.goals[t] ??= propose(s, t); }
/** Da por cumplidas las metas alcanzadas y pone otras en su lugar. */
export function checkGoals(s: GameState): void {
  s.goals.forEach((g, t) => {
    if (progress(s, g) < g.target) return;
    const prestige = B.goals.prestige[t]!;
    s.prestige += prestige;
    log(s, t ? 3 : 2, 'goal.done', { goal: g.id, ...(g.arg ? { arg: g.arg } : {}), target: g.target, prestige, ...(g.prize ? { prize: g.prize.product, qty: g.prize.qty } : {}) });
    if (g.prize) add(s, g.prize.product, g.prize.qty);
    s.goals[t] = propose(s, t as Term);
  });
}
/** Días que faltan para poder cambiar una meta por otra; 0 si ya se puede. */
export const swapWait = (s: GameState, term: number): number => Math.max(0, (s.goalSwaps[term] ?? -B.goals.swapDays) + B.goals.swapDays - dayOf(s));
export function swapGoal(s: GameState, term: number): string | null {
  if (!s.goals[term]) return 'bad-argument';
  if (swapWait(s, term)) return 'swap-later';
  s.tally['goal.swap'] = (s.tally['goal.swap'] ?? 0) + 1;
  s.goalSwaps[term] = dayOf(s); s.goals[term] = propose(s, term as Term);
  return null;
}
