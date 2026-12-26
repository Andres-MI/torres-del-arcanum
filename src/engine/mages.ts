/** Generación de magos, aspecto, habilidades y multiplicadores (§5, §6). */
import type { GameState, Mage, Rank, Sex, Skill, TaskKind } from '../shared/types.ts';
import { sceneOf } from './scenes.ts';
import { B, LOOKS, NAMES, PASTS, REGIONS } from './data.ts';
import { aptitude, bonus, shape } from './persona.ts';
import { tradeOf } from './trades.ts';
import { YEAR, ageOf, chance, dayOf, int, log, pick, random } from './core.ts';

const SKILLS: Skill[] = ['vigor', 'dexterity', 'talent', 'erudition', 'presence', 'scripts'];
const GREY_AGE = 55;

/** Elige figura: encaja en sexo y edad, tira a su mejor habilidad y evita repetir figura y color con otro mago vivo. */
export function chooseFigure(s: GameState, m: Mage, stage: 'recruit' | 'settled' | 'archmage'): string {
  const age = ageOf(m, dayOf(s));
  const fits = Object.entries(LOOKS.figures).filter(([, f]) => f.stage === stage && (f.sex === 'any' || f.sex === m.sex) && age >= (f.minAge ?? 0) && age <= (f.maxAge ?? 999));
  const best = Math.max(...SKILLS.map((k) => m.skills[k]));
  let top = fits[0]![0], score = -Infinity;
  for (const [id, f] of fits) {
    const others = s.mages.filter((o) => o !== m && o.look.figure === id);
    const v = random(s) + (f.skill ? m.skills[f.skill] / best : 0) - 0.7 * others.length - (others.some((o) => o.look.cloth === m.look.cloth) ? 3 : 0);
    if (v > score) { score = v; top = id; }
  }
  return top;
}

/** Cada mago destaca en una habilidad, su vocación; un copista nato llega al mínimo del nivel I (§4, §8.1). */
export function createMage(s: GameState, rank: Rank, settled: boolean, ages: [number, number], vocation?: Skill): Mage {
  const names = NAMES[s.region]!, sex: Sex = chance(s, 0.5) ? 'm' : 'f', day = dayOf(s);
  // En la pantalla se les llama por el nombre de pila: mientras quede uno libre, no hay dos iguales. Tampoco dos paisanos.
  const heard = s.mages.map((m) => m.name.split(' de ')), spare = (list: string[], i: 0 | 1) => { const l = list.filter((x) => !heard.some((h) => h[i] === x)); return l.length ? l : list; };
  let name = '';
  for (let i = 0; i < 20 && (!name || s.mages.some((m) => m.name === name)); i++) name = `${pick(s, spare(names[sex], 0))} de ${pick(s, spare(names.places, 1))}`;
  const skills = Object.fromEntries(SKILLS.map((k) => [k, int(s, 10, 40)])) as Record<Skill, number>;
  if (rank === 'mage') {
    const v = vocation ?? pick(s, ['vigor', 'dexterity', 'talent', 'erudition'] as const);
    skills[v] = int(s, 42, 55);
    if (v === 'talent') skills.dexterity = Math.max(skills.dexterity, 39);
  }
  if (rank === 'archmage') skills.presence = int(s, 30, 50);
  const age = int(s, ...ages), hairs = Object.keys(LOOKS.hair).filter((h) => h !== 'cano');
  // Prefiere un color de túnica que nadie lleve.
  const cloths = Object.keys(LOOKS.cloth), free = cloths.filter((c) => !s.mages.some((m) => m.look.cloth === c));
  const m: Mage = {
    id: s.nextId++, name, sex, script: REGIONS[s.region]!.script, rank,
    birthDay: day - age * YEAR - int(s, 0, YEAR - 1), joinedDay: day, skills,
    focus: B.start.focus, health: 100, illness: null, enlightened: false,
    schedule: [null, null, null, null], done: [], streak: {}, settled, isolatedUntil: 0, robeUntil: day + B.school.robeDays,
    look: { figure: '', cloth: pick(s, free.length ? free : cloths), hair: age >= GREY_AGE ? 'cano' : pick(s, hairs), skin: pick(s, Object.keys(LOOKS.skin)) },
    past: undefined!,
  };
  shape(s, m);
  m.skills[PASTS[m.past.origin]!.skill] += B.persona.origin;
  // Quien lleva una vida entera en la escuela no guarda secretos.
  if (rank === 'archmage') Object.assign(m.past, { seen: m.past.traits.length, sure: true });
  m.health = maxHealth(m, day);
  m.look.figure = chooseFigure(s, m, rank === 'archmage' ? 'archmage' : settled ? 'settled' : 'recruit');
  s.mages.push(m);
  return m;
}
/** El recluta recibe su primer oficio: figura definitiva, con los mismos colores (§2). */
export function settle(s: GameState, m: Mage): void {
  m.settled = true;
  m.look.figure = chooseFigure(s, m, 'settled');
  log(s, 2, 'mage.settled', { name: m.name });
}
export function crown(s: GameState, m: Mage): void {
  m.rank = 'archmage'; m.settled = true;
  m.look.figure = chooseFigure(s, m, 'archmage');
  s.successionBy = null;
  log(s, 3, 'archmage.new', { name: m.name }, sceneOf(s, m, 'crown'));
}
export function birthday(m: Mage, day: number): void {
  if (ageOf(m, day) >= GREY_AGE) m.look.hair = 'cano';
}

export const maxHealth = (m: Mage, day: number): number => {
  const a = ageOf(m, day);
  return (a <= 40 ? 100 : a <= 50 ? 90 : a <= 60 ? 80 : a <= 70 ? 65 : 50) + bonus(m, 'health');
};
export const skillFactor = (main: number, dexterity: number): number => 0.3 + (1.4 * (0.7 * main + 0.3 * dexterity)) / 100;
export const focusFactor = (focus: number): number => 0.5 + focus / 100;
export const healthFactor = (m: Mage): number => (!m.illness ? 1 : m.illness.level === 'critical' ? 0 : B.health[m.illness.level].work);
export const effort = (m: Mage, skill: Skill): number => skillFactor(m.skills[skill], m.skills.dexterity) * focusFactor(m.focus) * healthFactor(m);
export const canWork = (m: Mage, day: number): boolean => m.illness?.level !== 'critical' && m.isolatedUntil <= day && !m.trip;

export function train(m: Mage, kind: TaskKind, skill: Skill | null): void {
  if (!skill) return;
  const spec = Math.min(B.streakMax, 1 + B.streakStep * (m.streak[tradeOf({ kind })] ?? 0));
  const gain = (k: Skill, f: number) => { m.skills[k] = Math.min(100, m.skills[k] + B.skillGain * f * aptitude(m, k) * (1 - m.skills[k] / 100) * spec); };
  gain(skill, 1);
  // La Presencia solo sube con Dirigir y Enseñar, y no arrastra a la Destreza (§5.2).
  if (skill !== 'dexterity' && skill !== 'presence') gain('dexterity', 0.5);
}
