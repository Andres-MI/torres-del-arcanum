/**
 * Mayordomo (§32): reparte cada día las tareas de los magos a su cargo y, si el jugador falta, evita desgracias.
 * No hace crecer la escuela: ni construye, ni planta, ni empieza grimorios, y solo vende para que haya cena.
 * No usa azar: con la misma partida decide siempre lo mismo.
 */
import type { Area, GameState, Mage, Schedule, Skill, Steward, Task } from '../shared/types.ts';
import { B, CREATURES, CROPS, PRODUCTS, RECIPES, TASKS } from './data.ts';
import { SLOTS, dayOf, isLent, levelOf, log, perk, room, seasonOf, take, usable } from './core.ts';
import { canWork, effort, healthFactor, maxHealth, skillFactor } from './mages.ts';
import { factor, knack } from './persona.ts';
import { toTrade, tradeOf } from './trades.ts';
import { canCopy, capOf, healerSkill, mustTravel, taskError } from './tasks.ts';
import { dietOf, schoolMeditation } from './daily.ts';
import { buyPrice, sellPrice } from './world.ts';
import { buy, sell } from './trade.ts';

export const AREAS: Area[] = ['food', 'materials', 'books', 'crafts', 'forest', 'study'];
const MED: Task = { kind: 'meditate' }, MANAGE: Task = { kind: 'manage' };
const R = B.steward;

/** A cuántos magos puede llevar. */
export const handsOf = (m: Mage): number => Math.floor(R.hands + m.skills.presence / R.presence);
export const stewardOf = (s: GameState): Mage | undefined => (s.steward ? s.mages.find((m) => m.id === s.steward!.mageId && m.rank === 'mage') : undefined);
/** El jugador lleva demasiado sin aparecer. */
export const isAway = (s: GameState): boolean => s.tick - s.seen >= R.awayTicks;
export const canLead = (m: Mage): boolean => m.rank === 'mage' && !m.trip && !m.specialty;
/** Puede estar a su cargo: ni el Archimago ni él mismo. */
export const canServe = (s: GameState, m: Mage): boolean => m.rank !== 'archmage' && m.id !== s.steward?.mageId;

export function appoint(s: GameState, id: number | null): string | null {
  if (id === null) { if (!s.steward) return 'bad-argument'; dismiss(s); return null; }
  const m = s.mages.find((x) => x.id === id);
  if (!m || !canLead(m) || s.steward?.mageId === id) return 'bad-argument';
  if (s.gold < R.gold) return 'cannot-afford';
  const old = s.steward; if (old) dismiss(s);
  s.gold -= R.gold;
  s.steward = { mageId: id, hands: (old?.hands ?? []).filter((h) => h !== id).slice(0, handsOf(m)), weights: old?.weights ?? { ...R.weights }, shop: old?.shop ?? true, kept: {}, spent: 0, guarding: false };
  m.schedule = [MANAGE, MANAGE, MED, MED].map((t) => ({ ...t })) as Schedule;
  log(s, 3, 'steward.named', { name: m.name });
  arrange(s);
  return null;
}
function dismiss(s: GameState): void {
  giveBack(s);
  const m = s.mages.find((x) => x.id === s.steward!.mageId);
  if (m) m.schedule = m.schedule.map((t) => (t?.kind === 'manage' ? null : t)) as Schedule;
  s.steward = null;
}
export function instruct(s: GameState, c: { hands?: number[]; area?: Area; weight?: number; shop?: boolean }): string | null {
  const st = s.steward, m = stewardOf(s);
  if (!st || !m) return 'no-steward';
  if (c.hands) {
    if (new Set(c.hands).size !== c.hands.length || c.hands.some((id) => { const x = s.mages.find((o) => o.id === id); return !x || !canServe(s, x); })) return 'bad-argument';
    if (c.hands.length > handsOf(m)) return 'too-many-hands';
  }
  if (c.area !== undefined && (!AREAS.includes(c.area) || ![0, 1, 2, 3].includes(c.weight!))) return 'bad-argument';
  if (c.hands) { st.hands = [...c.hands]; for (const id of c.hands) delete st.kept[id]; }
  if (c.area !== undefined) st.weights[c.area] = c.weight!;
  if (c.shop !== undefined) st.shop = c.shop;
  arrange(s);
  return null;
}
/** Lo que el jugador decide a mano manda: ese mago deja de estar a su cargo. */
export function release(s: GameState, ids: number[]): void {
  if (!s.steward) return;
  s.steward.hands = s.steward.hands.filter((id) => !ids.includes(id));
  for (const id of ids) delete s.steward.kept[id];
}
/** Devuelve su horario a quienes cambió durante una ausencia. */
function giveBack(s: GameState): void {
  const st = s.steward!;
  for (const m of s.mages) if (st.kept[m.id]) m.schedule = st.kept[m.id]!;
  st.kept = {}; st.guarding = false;
}
/** El jugador está delante. */
export function attend(s: GameState): void {
  const st = s.steward, away = isAway(s);
  s.seen = s.tick;
  if (!st || !away) return;
  giveBack(s); bill(s);
}
function bill(s: GameState): void {
  const st = s.steward!, m = stewardOf(s);
  if (st.spent >= 1 && m) log(s, 1, 'steward.bill', { name: m.name, gold: Math.round(st.spent) });
  st.spent = 0;
}

/** Cierre del día. `worked`: hoy ha administrado al menos una franja. */
export function closeSteward(s: GameState, worked: boolean): void {
  if (!s.steward) return;
  const m = stewardOf(s);
  if (!m) { dismiss(s); log(s, 3, 'steward.gone'); return; }
  if (dayOf(s) % 30 === 29) bill(s);
  if (worked) arrange(s);
}

type Job = { task: Task; seats: number; skill: Skill };
/** Reparte los trabajos de mañana. */
export function arrange(s: GameState): void {
  const st = s.steward!, boss = stewardOf(s)!, day = dayOf(s), away = isAway(s);
  const free = (m: Mage) => canWork(m, day + 1) && !m.trip;
  st.hands = st.hands.filter((id) => s.mages.some((m) => m.id === id && canServe(s, m)));
  // A quien no hace nada en todo el día se lo queda, si le caben más.
  for (const m of s.mages) if (st.hands.length < handsOf(boss) && canServe(s, m) && !m.trip && !st.hands.includes(m.id) && m.schedule.every((t) => !t)) st.hands.push(m.id);
  st.hands.length = Math.min(st.hands.length, handsOf(boss));
  const mine = s.mages.filter((m) => st.hands.includes(m.id) && free(m)), rest = s.mages.filter((m) => !mine.includes(m) && free(m));
  const open = new Set(mine), plan = new Map<Mage, Job>();
  if (away) calm(s, st, boss, rest);
  duties(s, st, boss, open, away ? rest.filter((m) => m !== boss && m.rank !== 'archmage' && !st.kept[m.id]) : [], plan);
  share(s, st, rest, open, plan);
  // Las meditaciones se reparten por franjas para que quepan todos en la sala.
  const sala = capOf(s, 'meditate'), seated = Array.from({ length: SLOTS }, (_, i) => rest.filter((m) => m.schedule[i]?.kind === 'meditate').length);
  for (const m of mine) m.schedule = timetable(s, m, plan.get(m)?.task ?? MED, seated, sala).map(toTrade) as Schedule;
  provision(s, st, boss, away, [...plan.values()]);
}

/** Franjas de meditación que necesita para que no le baje el maná. */
function rests(s: GameState, m: Mage): number {
  const n = Math.ceil((3 - schoolMeditation(s)) / (factor(m, 'meditate') * perk(s, 'meditationHall', 'meditate', 1)) - 1e-9);
  return Math.max(1, Math.min(m.focus < R.tired ? 3 : 2, n));
}
function timetable(s: GameState, m: Mage, t: Task, seated: number[], sala: number): Schedule {
  if (t.kind === 'meditate') { seated.forEach((_, i) => seated[i]!++); return [MED, MED, MED, MED].map((x) => ({ ...x })) as Schedule; }
  const out: Schedule = [t, t, t, t].map((x) => ({ ...x })) as Schedule, good = (i: number) => knack(m, t.kind, i, false, [], true);
  // Descansa cuando peor rinde, y a igualdad, al final del día. En Cénit se da de comer a las criaturas.
  const order = [3, 2, 1, 0].filter((i) => seated[i]! < sala && !(t.kind === 'tend' && i === 1)).sort((a, b) => good(a) - good(b));
  for (const i of order.slice(0, rests(s, m))) { out[i] = { ...MED }; seated[i]!++; }
  return out;
}

/** Enfermos y criaturas van antes que cualquier reparto. */
function duties(s: GameState, st: Steward, boss: Mage, open: Set<Mage>, spare: Mage[], plan: Map<Mage, Job>): void {
  const give = (m: Mage, task: Task, skill: Skill) => {
    if (open.delete(m)) { plan.set(m, { task, seats: 1, skill }); return; }
    lend(s, st, boss, m, task.kind === 'tend' ? [task, task, MED, MED] : [task, task, task, MED]);
    log(s, 2, `steward.${task.kind}`, { name: boss.name, mage: m.name });
  };
  const on = (kind: Task['kind']) => s.mages.filter((m) => !open.has(m) && !plan.has(m) && canWork(m, dayOf(s) + 1) && m.schedule.some((t) => t?.kind === kind));
  const pool = (t: Task) => [...open, ...spare.filter((m) => !st.kept[m.id])].filter((m) => !taskError(s, m, t));
  const ill = s.mages.filter((m) => m.illness && !m.trip).length, heal: Task = { kind: 'heal' };
  for (let n = on('heal').length; n < Math.min(ill, capOf(s, 'heal')); n++) {
    const m = pool(heal).filter((x) => !x.illness && healerSkill(s, x) > B.health.healerMin).sort((a, b) => healerSkill(s, b) - healerSkill(s, a))[0];
    if (!m) break;
    give(m, heal, 'erudition');
  }
  const tend: Task = { kind: 'tend' }, reach = (m: Mage) => Math.floor(B.creatures.perKeeper * skillFactor(m.skills.dexterity, m.skills.dexterity) * healthFactor(m));
  let left = s.creatures.length - on('tend').filter((m) => m.schedule[1]?.kind === 'tend').reduce((t, m) => t + reach(m), 0);
  while (left > 0) {
    const m = pool(tend).sort((a, b) => reach(b) * knack(b, 'tend', 1, false, [], true) - reach(a) * knack(a, 'tend', 1, false, [], true))[0];
    if (!m) break;
    give(m, tend, 'dexterity'); left -= Math.max(1, reach(m));
  }
}

/** Trabajos posibles de cada asunto, con los sitios que quedan. */
function jobs(s: GameState, area: Area, others: Mage[], learners: number): Job[] {
  const day = dayOf(s) + 1, season = seasonOf(day), out: Job[] = [];
  const seats = (t: Task) => { const cap = capOf(s, t.kind), trade = tradeOf(t); return cap - Math.max(...[0, 1, 2, 3].map((i) => others.filter((m) => m.schedule[i] && tradeOf(m.schedule[i]) === trade).length)); };
  const offer = (kind: Task['kind'], arg?: string, most = Infinity) => {
    const task: Task = arg === undefined ? { kind } : { kind, arg }, n = Math.min(most, seats(task));
    if (n > 0) out.push({ task, seats: n, skill: TASKS[kind].skill ?? 'erudition' });
  };
  const stocked = (p: string, times = 4) => Object.entries(RECIPES[p]!.in ?? {}).every(([q, n]) => usable(s, q) >= n * times);
  if (area === 'food') {
    const beds = s.plots.filter((p) => p.crop && (p.phase === 'growing' || p.phase === 'harvest' || ((p.phase === 'sowing' || usable(s, 'seeds') >= B.garden.sowSeeds) && (CROPS[p.crop]!.seasons.includes(season) || perk(s, 'garden', 'allYear'))))).length;
    if (season !== 'winter' || perk(s, 'garden', 'allYear')) offer('garden', undefined, Math.ceil(beds / 2) - others.filter((m) => m.schedule.some((t) => t?.kind === 'garden')).length);
    if (stocked('bread') && room(s, 'bread') > 40 && usable(s, 'bread') < s.mages.length * B.trades.breadDays) offer('cook', 'bread', 1);
    if (levelOf(s, 'mill') && usable(s, 'cereal') > 100 && usable(s, 'flour') < 60) offer('grind', 'flour', 1);
    if (room(s, 'fish') > 40) offer('fish');
  } else if (area === 'materials') {
    const low = [['wood', 'chop'], ['stone', 'mine']].filter(([p]) => room(s, p!) > 60).sort((a, b) => usable(s, a[0]!) - usable(s, b[0]!));
    // Cuando hay uno muy por debajo del otro, primero ese.
    const [a, b] = low, only = a && b && usable(s, b[0]!) > 2 * usable(s, a[0]!) + 200;
    for (const [p, kind] of only ? [a!] : low) offer(kind as 'chop' | 'mine', kind === 'mine' ? p : undefined);
    if (room(s, 'crystal') > 20) offer('mine', 'crystal', 1);
  } else if (area === 'books') {
    if (s.books.some((b) => b.pages >= b.total && b.condition < R.restoreBelow) && usable(s, 'parchment') >= 1 && usable(s, 'ink') >= 1) offer('restore', undefined, 1);
    for (const b of s.books) if (b.pages < b.total && !mustTravel(s, b.spell, b.level)) offer('copy', `${b.spell}:${b.level}`);
    // Lo que el jugador haya fijado sí se empieza.
    const chosen = s.orders.library?.replace(/^copy:/, '');
    if (chosen && s.orders.library !== 'restore' && !out.some((j) => j.task.arg === chosen)) offer('copy', chosen);
  } else if (area === 'crafts') {
    const worn = s.mages.filter((m) => m.robeUntil < day + 60).length;
    if (worn > usable(s, 'robe') && (usable(s, 'wool') >= 3 || usable(s, 'silk') >= 2)) offer('weave', 'robe', 1);
    if (room(s, 'healthPotion') > 5) for (const p of ['focusElixir', 'healthPotion', 'growthTonic', 'beastSalve']) if (stocked(p, 2)) { offer('distill', p); break; }
    const low = ['parchment', 'ink', 'flask'].filter((p) => stocked(p) && usable(s, p) < R.enough).sort((a, b) => usable(s, a) - usable(s, b))[0];
    if (low) offer('craft', low);
  } else if (area === 'forest') {
    if (season !== 'winter' && s.forest > R.forest) offer('gather', undefined, Math.ceil(s.mages.length / 8));
  } else {
    offer('learn');
    if (learners) offer('teach');
  }
  return out;
}
/** Cada mago va al asunto que va más corto de gente para la importancia que tiene, y dentro de él, quien mejor lo haga. */
function share(s: GameState, st: Steward, rest: Mage[], open: Set<Mage>, plan: Map<Mage, Job>): void {
  const winter = seasonOf(dayOf(s) + 1) === 'winter', filled: Partial<Record<Area, number>> = {}, taken = new Map<string, number>();
  const others = [...rest], best = new Map([...open].map((m) => [m, Math.max(...(['vigor', 'dexterity', 'talent', 'erudition'] as const).map((k) => effort(m, k)))]));
  const fits = (m: Mage, t: Task) => !taskError(s, m, t) && (t.kind !== 'copy' || canCopy(m, Number(t.arg!.split(':')[1]))) && (t.kind !== 'learn' || m.rank === 'apprentice') && (!t.arg || m.skills.erudition >= (RECIPES[t.arg]?.erudition ?? 0));
  const score = (m: Mage, j: Job) => {
    if (j.task.kind === 'learn') return 2;
    const e = effort(m, j.skill), was = m.schedule.some((t) => t && tradeOf(t) === tradeOf(j.task));
    return e * (0.5 + 0.5 * (e / best.get(m)!)) * knack(m, j.task.kind, 1, winter, [], true) * (was ? R.habit : 1);
  };
  const key = (t: Task) => (t.kind === 'learn' || t.kind === 'teach' ? t.kind : tradeOf(t));
  while (open.size) {
    let done = false;
    const learners = [...plan.values()].filter((j) => j.task.kind === 'learn').length + others.filter((m) => m.schedule.some((t) => t?.kind === 'learn' || (t?.kind === 'class' && m.rank === 'apprentice'))).length;
    for (const area of AREAS.filter((a) => st.weights[a] > 0).sort((a, b) => (filled[a] ?? 0) / st.weights[a] - (filled[b] ?? 0) / st.weights[b])) {
      let top = 0, who: Mage | undefined, job: Job | undefined;
      for (const j of jobs(s, area, others, learners)) {
        const n = taken.get(key(j.task)) ?? 0;
        if (n >= j.seats) continue;
        // Dos trabajos del mismo asunto se van alternando.
        for (const m of open) if (fits(m, j.task)) { const v = score(m, j) / (1 + 0.15 * n); if (v > top) { top = v; who = m; job = j; } }
      }
      if (!who || !job) continue;
      open.delete(who); plan.set(who, job); taken.set(key(job.task), (taken.get(key(job.task)) ?? 0) + 1); filled[area] = (filled[area] ?? 0) + 1; done = true;
      break;
    }
    if (!done) break; // al resto no hay nada que darle: medita
  }
}

/** Cambia por un tiempo el horario de quien no está a su cargo. Se le devuelve al volver el jugador. */
function lend(s: GameState, st: Steward, boss: Mage, m: Mage, list: (Task | null)[]): void {
  if (!st.guarding) { st.guarding = true; log(s, 2, 'steward.guard', { name: boss.name }); }
  st.kept[m.id] ??= m.schedule;
  m.schedule = structuredClone(list) as Schedule;
}
/** En una ausencia, quien tiene el maná por los suelos descansa hasta reponerse. */
function calm(s: GameState, st: Steward, boss: Mage, rest: Mage[]): void {
  for (const m of rest) if (m !== boss) {
    const kept = st.kept[m.id], only = m.schedule.filter((t) => t?.kind === 'meditate').length === 3;
    if (kept && only && m.focus >= R.rested) { m.schedule = kept; delete st.kept[m.id]; }
    else if (!kept && m.focus < R.weary && !(only || m.schedule.every((t) => t?.kind === 'meditate'))) {
      lend(s, st, boss, m, [m.schedule.find((t) => t && t.kind !== 'meditate') ?? null, MED, MED, MED]);
      log(s, 2, 'steward.calm', { name: boss.name, mage: m.name });
    }
  }
}

const foods = (g: string): string[] => Object.keys(PRODUCTS).filter((p) => PRODUCTS[p]!.food === g);
/** Compra lo que falte sin tocar la reserva. En una ausencia, o si no hay cena, la reserva deja de importar y se vende del almacén lo justo para comer. */
function provision(s: GameState, st: Steward, boss: Mage, away: boolean, plan: Job[]): void {
  const here = s.mages.filter((m) => !m.trip), day = dayOf(s) + 1, need: Record<string, number> = {};
  const rations = Object.keys(PRODUCTS).reduce((t, p) => t + (PRODUCTS[p]!.food ? usable(s, p) : 0), 0), hunger = rations < here.length * 2;
  const get = (p: string, qty: number, keep: number) => {
    const n = Math.min(Math.ceil(qty), room(s, p), Math.floor((s.gold - keep) / buyPrice(s, p))), before = s.gold;
    if (n > 0 && !buy(s, p, n)) st.spent += before - s.gold;
  };
  const eats = (g: string, n: number) => { need[g] = (need[g] ?? 0) + n; };
  for (const m of here) { const g = dietOf(m); eats(g === 'meat' && isLent(day) ? 'fish' : g, factor(m, 'eats')); }
  if (s.schoolLevel >= 3) eats('bread', here.length);
  if (s.schoolLevel >= 4) eats('cheese', here.length);
  if ((hunger || away) && s.gold < here.length * R.purse) {
    for (const p of ['stone', 'wood', 'flask', 'rune', 'crystal', 'healthPotion']) {
      const lack = here.length * R.purse * 3 - s.gold, n = Math.min(Math.floor(usable(s, p)), Math.ceil(lack / sellPrice(s, p)));
      if (lack > 0 && n > 0 && !sell(s, p, n)) log(s, 2, 'steward.sold', { name: boss.name, product: p, qty: n });
    }
  }
  if (st.shop || away) for (const [g, n] of Object.entries(need)) {
    const p = foods(g).sort((a, b) => PRODUCTS[a]!.price - PRODUCTS[b]!.price)[0]!, have = foods(g).reduce((t, x) => t + usable(s, x), 0);
    if (have < n * 2) get(p, n * Math.min(R.foodDays, PRODUCTS[p]!.shelf! - 1) - have, hunger || away ? 0 : R.reserve);
  }
  if (st.shop || away) {
    const feed: Record<string, number> = {};
    for (const c of s.creatures) for (const [p, q] of Object.entries(CREATURES[c.kind]!.feed)) feed[p] = (feed[p] ?? 0) + q;
    for (const [p, q] of Object.entries(feed)) if (usable(s, p) < q * 3) get(p, q * R.feedDays, away ? 0 : R.reserve);
  }
  if (st.shop) {
    const desks = plan.filter((j) => j.task.kind === 'copy').length;
    if (desks) for (const p of ['parchment', 'ink', 'quill'] as const) if (usable(s, p) < desks * 4 * B.copy[p]) get(p, desks * 12 * B.copy[p], R.reserve);
    if (plan.some((j) => j.task.kind === 'garden') && usable(s, 'seeds') < B.garden.sowSeeds * 2) get('seeds', B.garden.sowSeeds * 3, R.reserve);
  }
  // Una poción a quien está grave, si la hay.
  for (const m of here) if (m.illness && m.illness.level !== 'mild' && take(s, 'healthPotion', 1)) {
    m.health = Math.min(maxHealth(m, day), m.health + 20); log(s, 2, 'steward.potion', { name: boss.name, mage: m.name });
  }
}
