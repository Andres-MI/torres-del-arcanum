/** Pasado, rasgos y facilidades de cada mago (§23.5, §28). */
import type { GameState, Mage, Skill, TaskKind } from '../shared/types.ts';
import { B, PASTS, TASKS, TRAITS, type Trait } from './data.ts';
import { chance, clamp, dayOf, int, log, pick } from './core.ts';

const SKILLS: Skill[] = ['vigor', 'dexterity', 'talent', 'erudition', 'presence', 'scripts'];
/** Azar propio de cada mago: así su carácter no altera el resto de la partida. */
const dice = (s: GameState, m: Mage, salt = 0) => ({ rng: (Math.imul(s.seed ^ 0x5bd1e995, 31) + Math.imul(m.id, 0x9e3779b1) + Math.imul(salt, 0x85ebca6b)) | 0 }) as GameState;

/** Le da pasado, rasgos y facilidades. El texto de la pista casi siempre señala su mejor facilidad; alguna vez engaña. */
export function shape(s: GameState, m: Mage): void {
  const d = dice(s, m), p = B.persona, up = pick(d, SKILLS), down = pick(d, SKILLS.filter((k) => k !== up));
  const about = chance(d, p.honest) ? up : pick(d, SKILLS.filter((k) => k !== up));
  const traits = [pick(d, Object.keys(TRAITS))];
  if (chance(d, p.second)) traits.push(pick(d, Object.keys(TRAITS).filter((t) => t !== traits[0] && !TRAITS[t]!.not?.includes(traits[0]!))));
  m.past = { origin: pick(d, Object.keys(PASTS)), hint: `${about}.${int(d, 0, 2)}`, up, down, traits, seen: 1, sure: false };
}
const traitsOf = (m: Mage, seen: boolean): Trait[] => (seen ? m.past.traits.slice(0, m.past.seen) : m.past.traits).map((t) => TRAITS[t]!);
type Factor = 'eats' | 'meditate' | 'travel' | 'learn' | 'accident' | 'visit';
/** Producto de un efecto en todos sus rasgos. Con `seen` solo cuentan los que ya se conocen, para no destapar el resto en pantalla. */
export const factor = (m: Mage, f: Factor, seen = false): number => traitsOf(m, seen).reduce((t, x) => t * (x[f] ?? 1), 1);
export const bonus = (m: Mage, f: 'health' | 'gloom' | 'exam' | 'stomach' | 'teach', seen = false): number => traitsOf(m, seen).reduce((t, x) => t + (x[f] ?? 0), 0);
/** Lo que rinde de más o de menos en una tarea por sí mismo, esté donde esté. */
export const own = (m: Mage, kind: TaskKind, seen = false): number => traitsOf(m, seen).reduce((t, x) => t * (x.task?.[kind] ?? 1) * (x.skill?.[TASKS[kind].skill!] ?? 1), 1);
/** Multiplicador de una tarea contando la franja, el invierno y quién trabaja a su lado. */
export function knack(m: Mage, kind: TaskKind, slot: number, winter: boolean, mates: Mage[], seen = false): number {
  const self = traitsOf(m, seen).reduce((t, x) => t * (x.slot?.[slot] ?? 1) * (winter ? x.winter ?? 1 : 1) * (mates.length ? x.company ?? 1 : x.alone ?? 1), own(m, kind, seen));
  const [lo, hi] = B.persona.mates as [number, number];
  return self * clamp(mates.reduce((t, o) => traitsOf(o, seen).reduce((q, x) => q * (x.others ?? 1), t), 1), lo, hi);
}
/** Rapidez con la que aprende una habilidad. */
export const aptitude = (m: Mage, k: Skill): number => factor(m, 'learn') * (k === m.past.up ? B.persona.up : k === m.past.down ? B.persona.down : 1);

const revealDay = (m: Mage): number => m.joinedDay + B.persona.revealFrom + (m.id * 7) % B.persona.revealSpread;
/** Con el trato se descubre lo que no contó al llegar, y de vez en cuando hace algo muy suyo. */
export function closePersona(s: GameState): void {
  const day = dayOf(s);
  for (const m of s.mages) {
    const p = m.past;
    if (p.seen < p.traits.length && day >= revealDay(m)) log(s, 2, 'mage.trait', { name: m.name, trait: p.traits[p.seen++]! });
    if (!p.sure && day - m.joinedDay >= B.persona.sureDays) { p.sure = true; log(s, 2, 'mage.gift', { name: m.name, skill: p.up }); }
    const d = dice(s, m, day + 1);
    if (!m.trip && !m.illness && chance(d, B.persona.aside)) log(s, 1, 'mage.aside', { name: m.name, trait: pick(d, p.traits.slice(0, p.seen)) });
  }
}
/** Magos de partidas anteriores: a los veteranos ya se les conoce. */
export function remember(s: GameState, m: Mage): void {
  if (m.past as Mage['past'] | undefined) return;
  shape(s, m);
  const p = (m as Mage).past;
  if (dayOf(s) >= revealDay(m as Mage)) p.seen = p.traits.length;
  p.sure = dayOf(s) - (m as Mage).joinedDay >= B.persona.sureDays;
}
