/** Cierre del día, en el orden de GDD §3. */
import type { GameState, Mage, TaskKind } from '../shared/types.ts';
import { B, BUILDINGS, CROPS, PRODUCTS, REGIONS, TASKS } from './data.ts';
import { MONTH, YEAR, ageOf, archmage, authority, averageFocus, beds, boon, chance, charm, clamp, dayOf, favor, frost, isLent, levelOf, log, perk, seasonOf, spell, take, usable, whole } from './core.ts';
import { birthday, createMage, crown, maxHealth, settle } from './mages.ts';
import { cure } from './tasks.ts';
import { tradeOf } from './trades.ts';
import { bonus, closePersona, factor } from './persona.ts';
import { closeHerd } from './herd.ts';
import { journey } from './travel.ts';
import { checkAlbum } from './album.ts';
import { checkGoals } from './goals.ts';
import { closeWorld } from './world.ts';
import { closeFeasts } from './feasts.ts';
import { dailyEvents } from './events.ts';
import { sceneOf } from './scenes.ts';
import { closeSteward } from './steward.ts';
import { updateScore } from './score.ts';

const foods = (group: string): string[] => Object.keys(PRODUCTS).filter((p) => PRODUCTS[p]!.food === group);
const ALL_FOOD = Object.keys(PRODUCTS).filter((p) => PRODUCTS[p]!.food);

/** Tarea que más franjas ocupa; en empate, la primera del día (§5.5). Cuenta el horario aunque falte material para hacerla: así se sabe de antemano qué comerá. */
export function mainTask(m: Mage): TaskKind | null {
  const planned = m.schedule.flatMap((t) => (t ? [t.kind] : [])), list = planned.length ? planned : m.done;
  let best: TaskKind | null = null, n = 0;
  for (const k of list) { const c = list.filter((x) => x === k).length; if (c > n) { n = c; best = k; } }
  return best;
}
export function dietOf(m: Mage): string {
  const k = mainTask(m), group = k ? TASKS[k].diet : 'bread';
  return m.rank === 'apprentice' && group === 'bread' ? 'porridge' : group;
}
/** Lo que conviene darle hoy: en Cuaresma, la carne se cambia por legumbre. */
export const mealOf = (s: GameState, m: Mage): string => { const d = dietOf(m); return d === 'meat' && isLent(dayOf(s)) ? 'legume' : d; };

function eat(s: GameState, m: Mage): boolean {
  if (m.illness?.level === 'critical') return false;
  if (m.trip) return journey(s, m);
  if (m.fasting === dayOf(s)) return true;
  const h = B.health, group = dietOf(m), lent = isLent(dayOf(s));
  const have = (p: string) => usable(s, p) >= 1;
  // En Cuaresma, pescado o legumbre en lugar de carne.
  let food = (group === 'meat' && lent ? [...foods('fish'), ...foods('legume')] : foods(group)).find(have), proper = true;
  if (!food) {
    proper = false;
    food = ALL_FOOD.filter(have).sort((a, b) => (lent ? Number(a === 'meat') - Number(b === 'meat') : 0) || usable(s, b) - usable(s, a))[0];
  }
  if (!food) { m.health -= h.starve; log(s, 2, 'mage.starving', { name: m.name }); return false; }
  // La despensa fría ahorra parte de lo que se tiraba.
  take(s, food, whole(s, 'larder', 1 - perk(s, 'kitchen', 'save')));
  if (lent && food === 'meat') m.focus = Math.max(0, m.focus - B.school.lentMeat);
  if (food === 'mushroom' && !bonus(m, 'stomach') && chance(s, B.gather.poison)) { m.health -= B.gather.poisonHealth; log(s, 2, 'mage.poisoned', { name: m.name }); }
  // El glotón repite; si no queda nada, se va a la cama pensando en ello.
  for (let i = factor(m, 'eats'); i > 1; i--) { const more = ALL_FOOD.filter(have).sort((a, b) => usable(s, b) - usable(s, a))[0]; if (more) take(s, more, 1); else m.focus = Math.max(0, m.focus - 1); }
  // El Magíster come por dos.
  if (m.rank === 'archmage' && s.offices[s.region]!.holder === 0) take(s, food, 1);
  if (!proper && (bonus(m, 'stomach') || perk(s, 'refectory', 'diet'))) proper = true;
  if (!proper) { m.health -= h.wrongDiet; m.focus = clamp(m.focus - h.wrongDietFocus, 0, 100); }
  if (s.schoolLevel >= 3) for (const p of s.schoolLevel >= 4 ? ['bread', 'cheese'] : ['bread']) if (!take(s, p, 1)) { m.health -= h.wrongDiet; proper = false; }
  return proper;
}

/** Meditaciones que aporta la escuela (§5.3). */
export function schoolMeditation(s: GameState): number {
  const f = B.focus;
  const r = f.building * (levelOf(s, 'meditationHall') + levelOf(s, 'stoneGarden') + Math.max(0, levelOf(s, 'tower') - 1))
    + f.prime * spell(s, 'prime') + f.enlightened * s.mages.filter((m) => m.enlightened).length + (archmage(s)?.done.includes('lead') ? f.lead : 0)
    + (s.mages.some((m) => m.done.includes('stargaze')) ? B.advanced.stars * (1 + levelOf(s, 'observatory')) : 0);
  return Math.min(f.rMax, r + boon(s, 'deeds') + favor(s, 'calm') + perk(s, 'meditationHall', 'calm') + Math.min(B.charm.calmMax, charm(s) * B.charm.calm));
}
export function focusStep(focus: number, meditations: number): number {
  const f = B.focus;
  if (meditations >= 3) return Math.max(focus, Math.min(f.cap, focus + (meditations >= 4 ? f.gainHigh : f.gainMid)));
  if (meditations >= 2) return focus + clamp(50 - focus, -f.drift, f.drift);
  return Math.max(0, focus - (meditations >= 1 ? f.lossLow : f.lossNone));
}
function focus(s: GameState): void {
  const r = schoolMeditation(s), vigil = frost(s, 'vigil'), uneasy = s.mages.some((m) => m.done.includes('necromancy'));
  for (const m of s.mages) if (!m.trip) {
    const before = m.focus;
    m.focus = focusStep(m.focus, m.done.filter((k) => k === 'meditate').length * factor(m, 'meditate') * perk(s, 'meditationHall', 'meditate', 1) + r);
    // Las noches largas de las regiones más frías. No empuja a la iluminación: se queda en el tope.
    if (vigil && m.focus < B.focus.cap && m.schedule[3]?.kind === 'meditate' && m.done.includes('meditate')) m.focus = Math.min(B.focus.cap, m.focus + vigil);
    if (m.focus < before) m.focus = Math.max(0, m.focus - bonus(m, 'gloom'));
    if (uneasy && m.specialty !== 'necromancer' && !m.enlightened) m.focus = Math.max(0, m.focus - B.advanced.unease);
    if (!levelOf(s, 'refectory')) m.focus = Math.max(0, m.focus - B.focus.noRefectory);
  }
  if (averageFocus(s) < B.focus.leaveBelow) {
    for (const m of [...s.mages]) if (m.rank !== 'archmage' && chance(s, B.focus.leaveChance)) {
      s.mages.splice(s.mages.indexOf(m), 1);
      log(s, 3, 'mage.left', { name: m.name });
    }
  }
}

function health(s: GameState, m: Mage, fed: boolean): void {
  // El tope es el de mañana: quien cumple años no amanece por encima de él.
  const h = B.health, day = dayOf(s), max = maxHealth(m, day + 1);
  if (!m.trip && s.mages.length > beds(s)) m.health -= h.crowded;
  if (seasonOf(day) === 'winter' && !levelOf(s, 'hearth')) m.health -= h.coldWinter * REGIONS[s.region]!.cold;
  if (seasonOf(day) === 'winter' && m.robeUntil <= day) m.health--;
  if (s.graves.length >= B.capacity.mausoleum * Math.max(1, levelOf(s, 'mausoleum'))) m.health -= h.fullMausoleum;
  if (fed && !m.illness) m.health += h.recover + levelOf(s, 'infirmary') + perk(s, 'dormitory', 'recover');
  if (m.illness) {
    m.illness.days++;
    if (m.illness.level !== 'critical') {
      m.health -= h[m.illness.level].loss * perk(s, 'infirmary', 'sick', 1);
      for (const k in m.skills) { const q = k as keyof Mage['skills']; m.skills[q] = Math.max(0, m.skills[q] - B.sickSkillLoss); }
    }
    const nurse = m.trip ? 0 : perk(s, 'infirmary', 'nurse');
    if (nurse && m.health > 0 && chance(s, nurse)) cure(s, m);
  }
  m.health = Math.min(m.health, max);
  const ratio = m.health / max, was = m.illness?.level;
  if (m.health <= 0 || (was === 'critical' && ratio < h.mild.below + 0.1 && m.illness!.days >= h.critical.days)) return die(s, m, 'illness');
  const age = ageOf(m, day);
  if (age > h.oldAge && chance(s, (age - h.oldAge) * h.oldAgeStep)) return die(s, m, 'age');
  const level = ratio < h.critical.below ? 'critical' : ratio < h.severe.below ? 'severe' : ratio < h.mild.below ? 'mild' : null;
  const order = { mild: 1, severe: 2, critical: 3 };
  if (level && (!was || order[level] > order[was])) {
    m.illness = { level, days: 0 };
    log(s, level === 'mild' ? 2 : 3, `mage.ill.${level}`, { name: m.name });
  } else if (m.illness && (ratio >= h.mild.below + 0.1 || (was !== 'critical' && m.illness.days >= h[was as 'mild' | 'severe'].days))) cure(s, m);
}
export function die(s: GameState, m: Mage, cause: string): void {
  const scene = sceneOf(s, m, 'death');
  s.mages.splice(s.mages.indexOf(m), 1);
  const age = ageOf(m, dayOf(s));
  s.graves.push({ name: m.name, day: dayOf(s), age, enlightened: m.enlightened });
  log(s, 3, `mage.death.${cause}`, { name: m.name, age }, scene);
  if (m.rank === 'archmage') s.successionBy = dayOf(s) + 2;
}
function enlighten(s: GameState): void {
  const f = B.focus;
  for (const m of s.mages) {
    if (m.enlightened || m.rank === 'apprentice' || m.focus < f.cap) continue;
    m.focus = chance(s, f.enlightenChance) ? m.focus + 1 : f.cap;
    if (m.focus >= 100) { m.enlightened = true; m.focus = 100; log(s, 3, 'mage.enlightened', { name: m.name }, sceneOf(s, m, 'light')); }
  }
}

function spoil(s: GameState): void {
  const day = dayOf(s), keep = frost(s, 'keep');
  // Con frío hay noches en que la comida no envejece.
  if (keep && day % keep === 0) for (const p in s.store) if (PRODUCTS[p]!.food && PRODUCTS[p]!.store === 'kitchen') for (const l of s.store[p]!) if (l.expires !== null) l.expires++;
  for (const p in s.store) {
    const gone = s.store[p]!.filter((l) => l.expires !== null && l.expires <= day);
    if (!gone.length) continue;
    s.store[p] = s.store[p]!.filter((l) => !gone.includes(l));
    const qty = Math.round(gone.reduce((t, l) => t + l.qty, 0));
    if (qty) log(s, 1, 'store.spoiled', { product: p, qty });
  }
  for (const b of s.books) if (b.pages >= b.total) b.condition = Math.max(0, b.condition - B.copy.decayPerYear / YEAR);
  for (const b of s.books.filter((x) => x.condition <= 0)) { s.books.splice(s.books.indexOf(b), 1); log(s, 3, 'book.lost', { spell: b.spell, level: b.level }); }
}
function grow(s: GameState): void {
  if (seasonOf(dayOf(s)) !== 'winter' || perk(s, 'garden', 'allYear')) for (const p of s.plots) if (p.phase === 'growing') {
    p.days++; if (p.caredToday) p.cared++;
    if (p.days >= CROPS[p.crop!]!.days) { p.phase = 'harvest'; p.progress = 0; log(s, 2, 'garden.ready', { product: p.crop! }); }
  }
  for (const p of s.plots) p.caredToday = false;
  if (dayOf(s) % (MONTH * 3) === MONTH * 2 - 1) s.forest = 100; // víspera de cada estación
}

export const upkeepOf = (s: GameState): number =>
  (1 - boon(s, 'works')) * Object.entries(s.buildings).reduce((t, [id, b]) => t + (BUILDINGS[id]!.freeUpkeep ? 0 : b.level * B.building.upkeep * (s.schoolLevel - 1) ** 2), 0);

function works(s: GameState): void {
  for (const [id, b] of Object.entries(s.buildings)) {
    if (!b.work || --b.work.daysLeft > 0) continue;
    const up = b.work.upgrade;
    if (up) { b.upgrade = up; b.work = null; log(s, 3, 'building.improved', { building: id, upgrade: up }); continue; }
    b.level = b.work.to; b.work = null; b.condition = 100;
    if (id === 'garden') while (s.plots.length < b.level) s.plots.push(newPlot());
    log(s, 3, 'building.done', { building: id, level: b.level });
  }
}
export const newPlot = (): GameState['plots'][number] => ({ crop: null, phase: 'empty', progress: 0, days: 0, cared: 0, caredToday: false, bonus: 0 });

function calendar(s: GameState): void {
  const day = dayOf(s), v = B.village;
  for (const m of [...s.mages]) {
    if ((day - m.birthDay) % YEAR === 0) birthday(m, day);
    const sum = Object.values(m.skills).reduce((a, b) => a + b, 0);
    if (m.rank === 'apprentice' && (day - m.joinedDay >= 3 * YEAR || sum >= 200)) { m.rank = 'mage'; log(s, 3, 'mage.promoted', { name: m.name }); }
    if (!m.settled && m.done.length) settle(s, m);
    if (m.robeUntil <= day && take(s, 'robe', 1)) m.robeUntil = day + B.school.robeDays;
  }
  s.villagers = v.base + authority(s) * v.presence + charm(s) * B.charm.villagers;
  if (day % 7 === 0 && day > 0) s.gold += Math.round(s.villagers * v.tax * (1 + 0.1 * spell(s, 'offering')) * (1 + favor(s, 'tithe')) * (s.tithePenaltyUntil > day ? 0 : 1));
  if (day % MONTH === MONTH - 1) monthly(s);
  if (s.successionBy !== null && day >= s.successionBy) {
    const heir = s.mages.filter((m) => m.rank === 'mage').sort((a, b) => b.skills.presence - a.skills.presence)[0] ?? s.mages[0];
    if (heir) crown(s, heir);
  }
  const hall = levelOf(s, 'apprenticeHall'), welcome = day >= s.recruitBlockedUntil && s.mages.length < beds(s) && averageFocus(s) >= B.recruit.minFocus;
  if (hall && welcome && day - s.lastApprenticeDay >= B.school.hallDays[hall - 1]!) {
    s.lastApprenticeDay = day;
    const m = createMage(s, 'apprentice', false, [14, 18]);
    log(s, 3, 'apprentice.arrived', { name: m.name, origin: m.past.origin });
  }
  if (day - s.lastRecruitDay >= B.recruit.everyDays && day >= s.recruitBlockedUntil && s.mages.length < beds(s) && averageFocus(s) >= B.recruit.minFocus) {
    s.lastRecruitDay = day;
    const m = createMage(s, 'mage', false, [18, 40]);
    log(s, 3, 'mage.arrived', { name: m.name, origin: m.past.origin });
  }
}
function monthly(s: GameState): void {
  const wages = Math.min(s.gold, s.guards * B.guards.wage);
  if (wages < s.guards * B.guards.wage) { s.guards = 0; log(s, 2, 'guards.left'); }
  s.gold -= wages;
  const due = upkeepOf(s);
  if (s.gold >= due) { s.gold -= due; return; }
  log(s, 3, 'upkeep.unpaid', { gold: due });
  for (const [id, b] of Object.entries(s.buildings)) if (b.level > 0 && !BUILDINGS[id]!.freeUpkeep) {
    b.condition -= B.building.upkeepUnpaid * (1 - 0.25 * spell(s, 'preservation'));
    if (b.condition <= 0) {
      b.level--; b.condition = 100;
      if (!b.level) { delete b.upgrade; delete b.ornament; delete b.roof; if (b.work?.upgrade) b.work = null; }
      log(s, 3, 'building.lost', { building: id, level: b.level });
    }
  }
}

export function closeDay(s: GameState): void {
  const fed = new Map(s.mages.map((m) => [m.id, eat(s, m)]));
  focus(s);
  for (const m of [...s.mages]) health(s, m, fed.get(m.id)!);
  enlighten(s);
  spoil(s);
  grow(s);
  closeHerd(s);
  works(s);
  calendar(s);
  closePersona(s);
  closeWorld(s);
  dailyEvents(s);
  closeFeasts(s);
  updateScore(s);
  const study = perk(s, 'refectory', 'study');
  if (study) for (const m of s.mages) if (!m.trip) {
    const kind = mainTask(m), k = (kind && TASKS[kind].skill) || 'erudition'; // cada cual lee de su oficio
    m.skills[k] = Math.min(100, m.skills[k] + study * (1 - m.skills[k] / 100));
  }
  checkGoals(s);
  checkAlbum(s);
  const managed = s.mages.some((m) => m.done.includes('manage'));
  for (const m of s.mages) {
    const next: Mage['streak'] = {};
    for (const kind of m.done) { const k = tradeOf({ kind }); next[k] = (m.streak[k] ?? 0) + 1; }
    m.streak = next; m.done = [];
  }
  closeSteward(s, managed);
}
