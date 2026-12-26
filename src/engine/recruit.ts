/** Primer día: la escuela está vacía y se eligen sus cinco magos, puesto a puesto. El tiempo no corre hasta que están todos. */
import type { GameState, Mage, Rank, Skill, Task } from '../shared/types.ts';
import { TASKS } from './data.ts';
import { add, hasBook, levelOf, log } from './core.ts';
import { pantry } from './trade.ts';
import { createMage } from './mages.ts';
import { own } from './persona.ts';
import { canCopy, taskError } from './tasks.ts';
import { updateScore } from './score.ts';
import { openGoals } from './goals.ts';
import { openAlbum } from './album.ts';

/** Puesto que se busca: rango y la habilidad que más pide. El aprendiz no pide ninguna. */
export type Role = { id: 'boss' | 'talent' | 'vigor' | 'third' | 'apprentice'; rank: Rank; skill: Skill | null };
export const ROLES = 5;
export function roleOf(s: GameState, round: number): Role {
  const third: Skill = s.orientation === 'herbalists' ? 'erudition' : 'dexterity';
  return ([{ id: 'boss', rank: 'archmage', skill: 'presence' }, { id: 'talent', rank: 'mage', skill: 'talent' }, { id: 'vigor', rank: 'mage', skill: 'vigor' }, { id: 'third', rank: 'mage', skill: third }, { id: 'apprentice', rank: 'apprentice', skill: null }] as Role[])[round]!;
}
const OTHER: Record<string, Skill> = { talent: 'erudition', vigor: 'dexterity', dexterity: 'vigor', erudition: 'talent' };
const AGES: Record<Rank, [number, number]> = { archmage: [45, 59], mage: [20, 45], apprentice: [14, 18] };

/** Trae a los candidatos de un puesto. Dos encajan y otro destaca en algo distinto. */
export function invite(s: GameState, round: number): void {
  const role = roleOf(s, round), n = role.id === 'boss' ? 2 : 3, from = s.mages.length;
  for (let i = 0; i < n; i++) createMage(s, role.rank, role.rank !== 'apprentice', AGES[role.rank], role.rank === 'mage' ? (i === 2 ? OTHER[role.skill!] : role.skill!) : undefined);
  s.hiring = { round, pool: s.mages.splice(from) };
}
export const bestSkill = (m: Mage): Skill => (Object.keys(m.skills) as Skill[]).reduce((a, b) => (m.skills[b] > m.skills[a] ? b : a));
/** A quién elegiría el anterior director. */
export function favourite(s: GameState): Mage {
  const { round, pool } = s.hiring!, k = roleOf(s, round).skill, v = (m: Mage) => m.skills[k ?? bestSkill(m)];
  return pool.reduce((a, b) => (v(b) > v(a) ? b : a));
}
/** Tareas que ya puede hacer hoy, de la que mejor se le daría a la que peor. En invierno ni se siembra ni conviene ir al bosque. */
export function prospects(s: GameState, m: Mage): { task: Task; skill: Skill; value: number }[] {
  if (m.rank === 'archmage') return [{ task: { kind: 'lead' }, skill: 'presence', value: m.skills.presence }];
  const book = ['architecture', 'healing', 'growth'].find((id) => !hasBook(s, id, 1));
  const list: Task[] = [...(book && canCopy(m, 1) ? [{ kind: 'copy', arg: `${book}:1` } as Task] : []), ...(s.creatures.length ? [{ kind: 'tend' } as Task] : []), { kind: 'chop' }, { kind: 'mine', arg: 'stone' }, { kind: 'fish' }];
  return list.filter((t) => !taskError(s, m, t)).map((task) => { const skill = TASKS[task.kind].skill!; return { task, skill, value: Math.round(m.skills[skill] * own(m, task.kind, true)) }; }).sort((a, b) => b.value - a.value).slice(0, 3);
}
/** Lo que aún no puede hacer y se le daría bien: falta el edificio o el material. */
export const promise = (s: GameState, m: Mage): 'library' | 'laboratory' | 'herbs' | null =>
  m.rank !== 'mage' ? null : bestSkill(m) === 'talent' && !levelOf(s, 'library') ? 'library' : bestSkill(m) === 'erudition' ? (levelOf(s, 'laboratory') ? 'herbs' : 'laboratory') : null;

/** Contrata a un candidato con su primera tarea por la mañana y dos meditaciones. Sin `id`, el director anterior elige a todos los que faltan. */
export function hire(s: GameState, id: number | null, task?: Task): string | null {
  if (!s.hiring) return 'bad-argument';
  if (id === null) { while (s.hiring) { const m = favourite(s); hire(s, m.id, prospects(s, m)[0]!.task); } return null; }
  const m = s.hiring.pool.find((x) => x.id === id), t: Task | undefined = m?.rank === 'archmage' ? { kind: 'lead' } : task;
  if (!m || !t || t.kind === 'meditate') return 'bad-argument';
  const e = taskError(s, m, t);
  if (e) return e;
  m.schedule = [{ ...t }, { ...t }, { kind: 'meditate' }, { kind: 'meditate' }];
  s.mages.push(m);
  const next = s.hiring.round + 1;
  if (next < ROLES) invite(s, next); else {
    s.hiring = null;
    // La despensa se deja a la medida de las tareas que se acaban de repartir.
    for (const x of pantry(s)) add(s, x.product, x.missing);
    openSchool(s);
  }
  return null;
}
/** Abre las puertas: puntos, metas, libro y primera línea de la crónica. */
export function openSchool(s: GameState): void {
  updateScore(s);
  openGoals(s);
  openAlbum(s);
  log(s, 3, 'school.founded', { school: s.school });
}
