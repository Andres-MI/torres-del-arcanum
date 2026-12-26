/** Oficios: lo que el jugador reparte. En cada franja se convierten en una tarea concreta, la que más falta hace o la que se haya fijado. */
import type { GameState, Mage, Task, TaskKind, Trade } from '../shared/types.ts';
import { B, CREATURES, RECIPES, SPELLS, TASKS } from './data.ts';
import { dayOf, freeRoom, hasBook, levelOf, room, usable } from './core.ts';
import { canWork } from './mages.ts';
import { canCopy, mustTravel, taskError } from './tasks.ts';

const each = (kind: TaskKind): Task[] => TASKS[kind].args!.map((arg) => ({ kind, arg }));
/** Orden en el que se empiezan los grimorios si nadie dice otra cosa. */
const SHELF = ['architecture', 'growth', 'healing', 'prime', ...Object.keys(SPELLS)].filter((x, i, l) => l.indexOf(x) === i);
export const JOBS: Record<Trade, Task[]> = {
  materials: [{ kind: 'chop' }, ...each('mine')],
  kitchen: [...each('cook'), { kind: 'grind', arg: 'flour' }],
  workshop: [...each('craft'), { kind: 'grind', arg: 'dust' }, ...each('weave')],
  laboratory: each('distill'),
  library: [{ kind: 'restore' }, ...[1, 2, 3, 4].flatMap((n) => SHELF.filter((id) => SPELLS[id]!.levels >= n).map((id): Task => ({ kind: 'copy', arg: `${id}:${n}` })))],
  class: [{ kind: 'teach' }, { kind: 'learn' }],
  ritual: each('summon'),
};
export const TRADES = Object.keys(JOBS) as Trade[];
export const isTrade = (k: string): k is Trade => k in JOBS;
export const jobKey = (t: Task): string => (t.arg ? `${t.kind}:${t.arg}` : t.kind);
const HOME = Object.fromEntries(TRADES.flatMap((t) => JOBS[t].flatMap((j) => [[jobKey(j), t], ...(j.arg === 'dust' ? [] : [[j.kind, t]])]))) as Record<string, Trade>;
/** Oficio al que pertenece una tarea concreta, o ella misma si no se ha juntado con otras. */
export const tradeOf = (t: Task): TaskKind => HOME[jobKey(t)] ?? HOME[t.kind] ?? t.kind;
export const toTrade = (t: Task | null): Task | null => { const k = t && tradeOf(t); return !t ? null : t.kind === 'garden' ? { kind: 'garden' } : k === t.kind ? { ...t } : { kind: k! }; };

const inHand = (s: GameState, t: Task) => { const [id, n] = t.arg!.split(':') as [string, string]; return s.books.find((b) => b.spell === id && b.level === +n); };
/** ¿Se puede hacer ahora mismo, con lo que hay en el almacén? */
export function ready(s: GameState, m: Mage, t: Task): boolean {
  if (taskError(s, m, t)) return false;
  if (t.kind === 'restore') return s.books.some((b) => b.pages >= b.total && b.condition <= 100 - B.copy.restore) && usable(s, 'parchment') >= 1 && usable(s, 'ink') >= 1;
  if (t.kind === 'copy') {
    const [id, n] = t.arg!.split(':') as [string, string], b = inHand(s, t);
    return canCopy(m, +n) && (+n === 1 || hasBook(s, id, +n - 1)) && !mustTravel(s, id, +n) && (b ? b.pages < b.total : s.books.length < B.capacity.library * levelOf(s, 'library'))
      && (['parchment', 'ink', 'quill'] as const).every((p) => usable(s, p) > 0.01);
  }
  if (t.kind === 'summon') {
    const def = CREATURES[t.arg!]!, cost = { crystal: Math.ceil(def.price / B.advanced.summonCrystal), ...def.ritual };
    return freeRoom(s, t.arg!) >= 1 && levelOf(s, 'summoningCircle') >= (def.circle ?? 1) && Object.entries(cost).every(([p, q]) => usable(s, p) >= q);
  }
  const product = t.kind === 'chop' ? 'wood' : t.arg, r = product && RECIPES[product];
  if (!r) return true;
  const stocked = (x?: Record<string, number>) => Object.entries(x ?? {}).every(([p, q]) => usable(s, p) >= q);
  return m.skills.erudition >= (r.erudition ?? 0) && room(s, product) >= 1 && (stocked(r.in) || (!!r.alt && stocked(r.alt)));
}
/** Cuánto urge un trabajo cuando nadie ha fijado qué hacer: menos es antes, y null, que no se haga por cuenta propia. */
function urgency(s: GameState, m: Mage, t: Task): number | null {
  const W = B.trades, people = s.mages.length;
  if (t.kind === 'restore') return Math.min(...s.books.filter((b) => b.pages >= b.total).map((b) => b.condition)) < B.steward.restoreBelow ? 0 : 1000;
  if (t.kind === 'copy') {
    const b = inHand(s, t);
    // El mayordomo no empieza grimorios por su cuenta.
    if (!b) return s.steward?.hands.includes(m.id) ? null : 10 + JOBS.library.findIndex((j) => j.arg === t.arg);
    return 2 - b.pages / b.total;
  }
  if (t.kind === 'summon') {
    if (Object.entries(CREATURES[t.arg!]!.feed).some(([p, q]) => usable(s, p) < q * B.steward.feedDays)) return null;
    return s.creatures.filter((c) => c.kind === t.arg).length;
  }
  const p = t.kind === 'chop' ? 'wood' : t.arg!, stock = usable(s, p) / ((W.want as Record<string, number>)[p] ?? 1);
  switch (p) {
    case 'crystal': return usable(s, 'wood') < W.want.wood! / 2 || usable(s, 'stone') < W.want.stone! / 2 ? 100 : stock;
    case 'cheese': return -1; // la leche dura tres días
    case 'bread': return usable(s, p) < people * W.breadDays ? 0 : null;
    case 'flour': return stock < 1 && usable(s, 'cereal') > W.cereal ? 1 : null;
    // Solo se muele para la tinta o el tónico, que son quienes lo gastan.
    case 'dust': return usable(s, p) >= 1 ? null : stock;
    case 'robe': return s.mages.filter((x) => x.robeUntil < dayOf(s) + 60).length > usable(s, p) ? -1 : 100 + stock;
    case 'beastSalve': return s.creatures.length ? stock : 100 + stock;
    default: return stock;
  }
}
/** Tareas concretas que puede hacer ahora alguien en un oficio, por orden. Lo fijado va primero; si no se puede, no se queda parado. */
export function ranked(s: GameState, m: Mage, trade: Trade): Task[] {
  const fixed = s.orders[trade];
  return JOBS[trade].filter((t) => ready(s, m, t)).map((t) => ({ t, u: jobKey(t) === fixed ? -Infinity : urgency(s, m, t) }))
    .filter((x) => x.u !== null).sort((a, b) => (a.u === b.u ? 0 : a.u! - b.u!)).map((x) => x.t);
}
/** Quiénes dan clase: los que más saben, uno por nivel del aula, y solo si queda alguien para escuchar. */
export function teachersOf(s: GameState, group: Mage[]): Mage[] {
  const sum = (m: Mage) => Object.values(m.skills).reduce((a, b) => a + b, 0);
  return group.filter((m) => m.rank !== 'apprentice').sort((a, b) => sum(b) - sum(a)).slice(0, Math.min(levelOf(s, 'classroom'), group.length - 1));
}
/** Lo que haría hoy en esa franja, o null si no hay nada que hacer. */
export function current(s: GameState, m: Mage, t: Task | null, slot: number): Task | null {
  if (!t || !isTrade(t.kind)) return t;
  if (t.kind !== 'class') return ranked(s, m, t.kind)[0] ?? null;
  const group = s.mages.filter((x) => x === m || (x.schedule[slot]?.kind === 'class' && canWork(x, dayOf(s))));
  return { kind: teachersOf(s, group).includes(m) ? 'teach' : 'learn' };
}
/** Lo que se puede fijar en un oficio con los edificios que hay. */
export function choices(s: GameState, trade: Trade): Task[] {
  if (trade === 'class') return [];
  return JOBS[trade].filter((t) => {
    if (TASKS[t.kind].building && !levelOf(s, TASKS[t.kind].building!)) return false;
    if (t.kind !== 'copy') return t.kind !== 'summon' || levelOf(s, 'summoningCircle') >= (CREATURES[t.arg!]!.circle ?? 1);
    const [id, n] = t.arg!.split(':') as [string, string];
    return !hasBook(s, id, +n) && (+n === 1 || hasBook(s, id, +n - 1)) && !mustTravel(s, id, +n);
  });
}
/** Fija qué se hace en un oficio, o lo deja en automático. */
export function order(s: GameState, trade: Trade, job: string | null): string | null {
  if (!isTrade(trade)) return 'bad-argument';
  if (job === null) { delete s.orders[trade]; return null; }
  if (!choices(s, trade).some((t) => jobKey(t) === job)) return 'bad-argument';
  s.orders[trade] = job;
  return null;
}
/** Partidas de antes: el horario pasa a oficios y el grimorio elegido se conserva. */
export function convert(s: GameState): void {
  if (s.orders as unknown) return;
  s.orders = {};
  const lists = [...s.mages.map((m) => m.schedule), ...(s.hiring?.pool ?? []).map((m) => m.schedule), ...Object.values(s.steward?.kept ?? {})], book = lists.flat().find((t) => t?.kind === 'copy');
  for (const l of lists) l.forEach((t, i) => { l[i] = toTrade(t); });
  if (book) order(s, 'library', jobKey(book));
  for (const m of s.mages) { const old = Object.entries(m.streak); m.streak = {}; for (const [k, n] of old) { const t = tradeOf({ kind: k as TaskKind }); m.streak[t] = Math.max(m.streak[t] ?? 0, n!); } }
}
