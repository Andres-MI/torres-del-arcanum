/** Ejecución de las tareas de una franja (§6-§10). */
import type { GameState, Mage, Task, TaskKind } from '../shared/types.ts';
import { B, CREATURES, CROPS, GATHERING, RECIPES, REGIONS, SEASONS, SPELLS, TASKS } from './data.ts';
import { SLOTS, add, boon, chance, clamp, dayOf, freeRoom, hasBook, levelOf, log, moonOf, perk, random, seasonOf, spell, take, usable, whole } from './core.ts';
import { addCreature, maybeRare, tend } from './herd.ts';
import { aptitude, bonus, factor, knack } from './persona.ts';
import { JOBS, isTrade, jobKey, ranked, teachersOf, tradeOf } from './trades.ts';
import { canWork, effort, focusFactor, maxHealth, train } from './mages.ts';

const buildingBonus = (s: GameState, id: string | undefined): number => (1 + B.building.bonus * (Math.max(1, id ? levelOf(s, id) : 1) - 1)) * (id ? perk(s, id, 'work', 1) : 1);

/** ¿Puede este mago tener esta tarea en su horario? Devuelve el motivo si no. */
export function taskError(s: GameState, m: Mage, t: Task): string | null {
  const def = TASKS[t.kind];
  if (!def) return 'unknown-task';
  if (def.archmageOnly && m.rank !== 'archmage') return 'archmage-only';
  if (t.kind === 'manage' && s.steward?.mageId !== m.id) return 'steward-only';
  if (m.rank === 'apprentice' && !def.apprentice) return 'not-for-apprentices';
  if (m.rank === 'archmage' && t.kind === 'copy') return 'archmage-cannot-copy';
  if (def.specialty && m.specialty !== def.specialty) return 'needs-specialist';
  // Un oficio vale si puede hacer al menos una de sus tareas.
  if (isTrade(t.kind)) { const list = JOBS[t.kind].map((j) => taskError(s, m, j)); return list.includes(null) ? null : list[0]!; }
  // Los grifos también se cuidan, aunque no haya criadero.
  if (def.building && levelOf(s, def.building) < 1 && !(t.kind === 'tend' && levelOf(s, 'stable'))) return 'missing-building';
  if (def.args && !def.args.includes(t.arg ?? '')) return 'bad-argument';
  if (t.kind === 'copy') {
    const [id, n] = (t.arg ?? '').split(':'), level = Number(n);
    if (!id || !SPELLS[id] || !(level >= 1 && level <= SPELLS[id].levels)) return 'bad-argument';
  }
  return null;
}
/** Requisitos del copista por nivel (§8.1). */
export const canCopy = (m: Mage, level: number): boolean => {
  const c = B.copy, i = level - 1, k = m.skills;
  return k.talent >= c.talent[i]! && k.talent + k.dexterity > c.talentDexterity[i]! && k.erudition >= c.erudition[i]!;
};

/** Cuántos magos caben a la vez en una tarea. */
export function capOf(s: GameState, kind: TaskKind): number {
  const def = TASKS[kind], more = def.building ? perk(s, def.building, 'slots') : 0;
  return def.slots ? def.slots + more : def.perLevel ? (def.perLevel + more) * levelOf(s, def.building!) : Infinity;
}
export function runSlot(s: GameState): void {
  const slot = s.tick % SLOTS, day = dayOf(s), busy: Record<string, number> = {};
  const winter = seasonOf(day) === 'winter';
  let desks = 0;
  const jobs = s.mages.map((m) => [m, m.schedule[slot]] as const).filter(([m, t]) => t && canWork(m, day) && !taskError(s, m, t)) as [Mage, Task][];
  const pupils = jobs.filter(([, t]) => t.kind === 'class').map(([m]) => m), masters = teachersOf(s, pupils);
  for (const j of jobs) if (j[1].kind === 'class') j[1] = { kind: masters.includes(j[0]) ? 'teach' : 'learn' };
  const gatherers = jobs.filter(([, t]) => t.kind === 'gather').length;
  // Los que enseñan van antes: sin maestro se aprende mucho menos.
  jobs.sort((a, b) => Number(b[1].kind === 'teach') - Number(a[1].kind === 'teach'));
  const teachers = jobs.filter(([, t]) => t.kind === 'teach').slice(0, levelOf(s, 'classroom')).map(([m]) => m);
  for (const [m, plan] of jobs) for (const t of isTrade(plan.kind) ? ranked(s, m, plan.kind) : [plan]) {
    const def = TASKS[t.kind], cap = capOf(s, t.kind);
    const key = def.building && def.perLevel && def.building !== 'classroom' ? def.building : t.kind;
    if ((busy[key] ?? 0) >= cap) continue;
    const k = perk(s, 'dormitory', 'sleep', 1) * knack(m, t.kind, slot, winter, jobs.filter(([o, x]) => o !== m && tradeOf(x) === tradeOf(t)).map(([o]) => o));
    if (t.kind === 'learn') learn(m, teachers);
    else if (!perform(s, m, t, k, gatherers, t.kind === 'copy' ? desks++ : 0)) continue;
    busy[key] = (busy[key] ?? 0) + 1;
    train(m, t.kind, def.skill);
    m.done.push(t.kind);
    break;
  }
}

/** Devuelve false si no pudo trabajar (sin material, sin parcela…). */
function perform(s: GameState, m: Mage, t: Task, k: number, gatherers: number, desk: number): boolean {
  switch (t.kind) {
    case 'lead': case 'manage': case 'meditate': case 'teach': return true;
    case 'stargaze': return s.tick % SLOTS >= 2; // los astros se ven de noche
    case 'summon': return summon(s, m, t.arg!, k);
    case 'necromancy': return necromancy(s, m, k);
    case 'gather': return gather(s, m, k, gatherers);
    case 'garden': return garden(s, m, k, t.arg);
    case 'tend': return tend(s, m, k);
    case 'copy': return copy(s, m, t.arg!, k, desk);
    case 'restore': return restore(s, m);
    case 'heal': return heal(s, m, k);
    case 'chop': return produce(s, m, t, k, 'wood');
    case 'fish': return produce(s, m, t, k, 'fish');
    default: return produce(s, m, t, k, t.arg!);
  }
}

function produce(s: GameState, m: Mage, t: Task, k: number, product: string): boolean {
  const def = TASKS[t.kind], r = RECIPES[product]!;
  if (r.erudition && m.skills.erudition < r.erudition) return false;
  let amount = r.out * effort(m, def.skill!) * k * buildingBonus(s, def.building) * (t.kind === 'distill' ? 1 + boon(s, 'recipes') : 1);
  const needs = r.alt && Object.entries(r.alt).every(([p, q]) => usable(s, p) >= q) ? r.alt : r.in;
  if (needs) {
    // Con pocos ingredientes se hace solo la parte que dan de sí.
    for (const [p, q] of Object.entries(needs)) amount = Math.min(amount, (usable(s, p) / q) * r.out);
    if (amount <= 1e-6) return false;
    for (const [p, q] of Object.entries(needs)) take(s, p, (amount / r.out) * q);
  }
  const stars = t.kind === 'distill' ? Math.max(1, Math.min(5, Math.round((m.skills.erudition + m.skills.talent) / 40))) : 0;
  const n = whole(s, product, amount);
  // El filtro sube una estrella a parte de las pociones.
  const fine = stars && stars < 5 ? Math.min(n, whole(s, 'filter', n * perk(s, 'laboratory', 'stars'))) : 0;
  if (fine) add(s, product, fine, stars + 1);
  if (n && stars) s.tally[`stars.${product}`] = Math.max(s.tally[`stars.${product}`] ?? 0, fine ? stars + 1 : stars);
  if (n) { if (n > fine) add(s, product, n - fine, stars); s.tally[`make.${product}`] = (s.tally[`make.${product}`] ?? 0) + n; }
  return true;
}

/** Invocar: el esfuerzo se acumula hasta que aparece la criatura; el cristal se paga entonces (§9.3). */
function summon(s: GameState, m: Mage, kind: string, k: number): boolean {
  const a = B.advanced, def = CREATURES[kind]!, crystal = Math.ceil(def.price / a.summonCrystal), day = dayOf(s);
  const cost = Object.entries({ crystal, ...def.ritual });
  if (freeRoom(s, kind) < 1 || levelOf(s, 'summoningCircle') < (def.circle ?? 1) || cost.some(([p, q]) => usable(s, p) < q)) return false;
  if (chance(s, a.odd)) { m.health -= a.oddHealth; log(s, 2, 'summon.odd', { name: m.name }); return true; }
  const n = Math.min(whole(s, `summon.${kind}`, (a.summonValue / def.price) * effort(m, 'talent') * k * buildingBonus(s, 'summoningCircle')), freeRoom(s, kind));
  for (let i = 0; i < n && cost.every(([p, q]) => usable(s, p) >= q); i++) {
    for (const [p, q] of cost) take(s, p, q);
    maybeRare(s, addCreature(s, kind, chance(s, 0.5) ? 'f' : 'm', day - def.adult, { fedToday: true }));
    log(s, 2, 'summon.done', { name: m.name, kind });
  }
  return true;
}
/** Los difuntos del mausoleo talan y pican. Inquieta a los vivos: ver focus() en daily.ts. */
function necromancy(s: GameState, m: Mage, k: number): boolean {
  const a = B.advanced, dead = Math.min(s.graves.length, a.deadPerLevel * levelOf(s, 'necroTower'));
  if (!dead || !take(s, 'crystal', a.deadCrystal)) return false;
  const work = dead * effort(m, 'erudition') * k;
  for (const [p, q] of [['wood', a.deadWood], ['stone', a.deadStone]] as const) { const n = whole(s, p, q * work); if (n) add(s, p, n); }
  return true;
}

function gather(s: GameState, m: Mage, k: number, gatherers: number): boolean {
  const g = B.gather, day = dayOf(s), season = seasonOf(day), i = SEASONS.indexOf(season), moon = moonOf(day);
  const finds = g.base * effort(m, 'dexterity') * k * (s.forest / 100) * (1 + boon(s, 'finds'));
  const n = Math.floor(finds) + (chance(s, finds % 1) ? 1 : 0);
  const table = GATHERING.filter((f) => f.weights[i]! > 0 && (!f.moon || f.moon === moon));
  const sum = table.reduce((a, f) => a + f.weights[i]!, 0);
  for (let j = 0; j < n; j++) {
    let r = random(s) * sum;
    const f = table.find((x) => (r -= x.weights[i]!) < 0) ?? table[0]!;
    const q = whole(s, `gather.${f.product}`, f.amount ?? 1);
    if (q) { add(s, f.product, q); s.tally[`find.${f.product}`] = (s.tally[`find.${f.product}`] ?? 0) + q; }
    if (f.moon) log(s, 2, 'gather.rare', { name: m.name, product: f.product });
  }
  s.forest = Math.max(g.min, s.forest - g.drain);
  if (chance(s, (gatherers > 1 ? g.accidentGroup : g.accident) * factor(m, 'accident'))) {
    m.health -= season === 'winter' ? g.accidentWinter : g.accidentHealth;
    log(s, 2, 'gather.accident', { name: m.name });
  }
  return true;
}

/** Con `arg` trabaja en esa parcela, o en el prado si es "hay"; sin él, en la que más lo necesite. */
function garden(s: GameState, m: Mage, k: number, arg?: string): boolean {
  const g = B.garden, day = dayOf(s), season = seasonOf(day), work = effort(m, 'vigor') * k;
  if (arg === 'hay') {
    if (season === 'winter') return false;
    const n = whole(s, 'hay', g.hayPerSlot * work);
    if (n) add(s, 'hay', n);
    return true;
  }
  const able = (i: number): number => {
    const p = s.plots[i];
    if (!p?.crop) return 0;
    if (p.phase === 'harvest') return 4;
    if (p.phase === 'growing') return p.caredToday ? 0 : 3;
    if (!CROPS[p.crop]!.seasons.includes(season) && !perk(s, 'garden', 'allYear')) return 0;
    return p.phase === 'sowing' ? 2 : usable(s, 'seeds') >= g.sowSeeds ? 1 : 0;
  };
  const options = arg === undefined ? s.plots.map((_, i) => i) : [Number(arg)];
  const i = options.filter(able).sort((a, b) => able(b) - able(a))[0];
  // Si los bancales no piden nada, se siega, pero solo el heno que se van a comer.
  if (i === undefined) return arg === undefined && usable(s, 'hay') < B.trades.hayDays * s.creatures.reduce((t, c) => t + (CREATURES[c.kind]!.feed.hay ?? 0), 0) ? garden(s, m, k, 'hay') : false;
  const p = s.plots[i]!, crop = CROPS[p.crop!]!;
  if (p.phase === 'growing') { p.caredToday = true; return true; }
  if (p.phase === 'empty') { take(s, 'seeds', g.sowSeeds); p.phase = 'sowing'; p.progress = 0; }
  p.progress += work;
  if (p.phase === 'sowing' && p.progress >= g.sowSlots) Object.assign(p, { phase: 'growing', progress: 0, days: 0, cared: 0, bonus: crop.seasons.includes(season) ? 0 : perk(s, 'garden', 'allYear', 1) - 1 });
  else if (p.phase === 'harvest' && p.progress >= g.harvestSlots) {
    const oxen = s.creatures.filter((c) => c.kind === 'stoneOx' && day - c.born >= CREATURES.stoneOx!.adult).length;
    const care = p.days ? p.cared / p.days : 1;
    const qty = Math.round(crop.yield * (0.5 + 0.5 * care) * (1 + 0.15 * spell(s, 'growth') + p.bonus + perk(s, 'garden', 'yield') + g.oxBonus * Math.min(g.oxMax, oxen)));
    const seeds = Math.round(qty * (crop.seedShare ?? 0));
    if (seeds) add(s, 'seeds', seeds);
    const kept = add(s, p.crop!, qty - seeds);
    s.tally[`crop.${p.crop}`] = (s.tally[`crop.${p.crop}`] ?? 0) + 1;
    log(s, 2, 'garden.harvest', { product: p.crop!, qty: kept });
    Object.assign(p, { phase: 'empty', progress: 0, days: 0, cared: 0, bonus: 0 });
  }
  return true;
}

/** Aprender: todas las habilidades, hasta 5 menos que el mejor maestro presente, o 40 sin maestro (§5.2). */
function learn(m: Mage, teachers: Mage[]): void {
  const c = B.school;
  for (const q in m.skills) {
    const k = q as keyof Mage['skills'], v = m.skills[k], top = Math.max(c.learnAlone, ...teachers.map((t) => t.skills[k] - c.learnGap - bonus(t, 'teach')));
    if (v < top) m.skills[k] = Math.min(top, v + c.learn * aptitude(m, k) * (1 - v / 100));
  }
}
/** Velocidad al copiar de otra escritura (§8.1). */
export const scriptFactor = (s: GameState, m: Mage, source: string): number =>
  m.script === source ? 1 : 0.3 + (0.7 * clamp(m.skills.scripts + 10 * spell(s, 'tongues'), 0, 100)) / 100;
/** Los niveles altos no se copian de memoria: el original está en otra escuela. El IV no sale nunca de la suya. */
export const mustTravel = (s: GameState, id: string, level: number): boolean =>
  level >= B.travel.masterFrom || (level >= B.travel.foreignFrom && !s.originals.includes(`${id}:${level}`) && !s.books.some((b) => b.spell === id && b.level === level));

function copy(s: GameState, m: Mage, arg: string, k: number, desk: number): boolean {
  const c = B.copy, [id, n] = arg.split(':') as [string, string], level = Number(n);
  if (!canCopy(m, level) || (level > 1 && !hasBook(s, id, level - 1)) || mustTravel(s, id, level)) return false;
  let book = s.books.find((b) => b.spell === id && b.level === level);
  if (book && book.pages >= book.total) return false;
  if (!book && s.books.length >= B.capacity.library * levelOf(s, 'library')) return false;
  const script = scriptFactor(s, m, REGIONS[s.region]!.script);
  // En la Vigilia, cada luciérnaga mayor alumbra un escritorio.
  const light = s.tick % SLOTS === 3 && desk < s.creatures.filter((k) => k.kind === 'firefly' && dayOf(s) - k.born >= CREATURES.firefly!.adult).length ? 1 + B.school.firefly : 1;
  const total = c.pages[level - 1]!, left = total - (book?.pages ?? 0);
  let pages = Math.min(left, c.pagesPerSlot * effort(m, 'talent') * k * buildingBonus(s, 'library') * script * light * (1 + boon(s, 'library')));
  for (const p of ['parchment', 'ink', 'quill'] as const) pages = Math.min(pages, (usable(s, p) / c[p]) * c.perPages);
  if (pages <= 1e-6) return false;
  for (const p of ['parchment', 'ink', 'quill'] as const) take(s, p, (pages / c.perPages) * c[p]);
  if (!book) { book = { spell: id, level, pages: 0, total, condition: 100 }; s.books.push(book); }
  book.pages += pages;
  if (book.total - book.pages < 1e-6) {
    book.pages = book.total;
    if (s.orders.library === jobKey({ kind: 'copy', arg })) delete s.orders.library;
    log(s, 3, 'book.done', { name: m.name, spell: id, level });
  }
  return true;
}

function restore(s: GameState, m: Mage): boolean {
  const book = s.books.filter((b) => b.pages >= b.total && b.condition <= 100 - B.copy.restore).sort((a, b) => a.condition - b.condition)[0];
  if (!book || usable(s, 'parchment') < 1 || usable(s, 'ink') < 1) return false;
  take(s, 'parchment', 1); take(s, 'ink', 1);
  book.condition = Math.min(100, book.condition + B.copy.restore * focusFactor(m.focus));
  return true;
}

export const healerSkill = (s: GameState, m: Mage): number =>
  (0.5 * m.skills.erudition + 0.3 * m.skills.talent + 0.2 * m.skills.dexterity) * (1 + 0.25 * spell(s, 'healing'));

function heal(s: GameState, m: Mage, k: number): boolean {
  const h = B.health, day = dayOf(s);
  const patient = s.mages.filter((p) => p !== m && p.illness && !p.trip).sort((a, b) => a.health / maxHealth(a, day) - b.health / maxHealth(b, day))[0];
  if (!patient) return false;
  const e = healerSkill(s, m);
  if (e > h.healerMin) {
    patient.health = Math.min(maxHealth(patient, day), patient.health + h.healerHeal);
    if (chance(s, (e * k) / h.cureDivisor)) cure(s, patient);
  } else if (chance(s, h.healerHarm)) {
    patient.health -= h.healerHeal;
    log(s, 2, 'heal.harm', { name: m.name, patient: patient.name });
  }
  return true;
}
/** Curado: vuelve al menos al umbral de la salud normal, para no recaer al día siguiente. */
export function cure(s: GameState, m: Mage): void {
  m.illness = null;
  m.health = Math.max(m.health, Math.ceil(maxHealth(m, dayOf(s)) * B.health.mild.below) + 2);
  log(s, 2, 'mage.cured', { name: m.name });
}
