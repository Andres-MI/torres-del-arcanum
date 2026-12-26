/** Escenas (§35): lo que se recuerda de una persona en sus momentos grandes. Van dentro de la crónica y no cambian nada de la partida. */
import type { GameState, Mage, Scene, Skill } from '../shared/types.ts';
import { B } from './data.ts';
import { SLOTS, YEAR, dayOf } from './core.ts';

/** Quien lleva tiempo aquí, dirige o ha llegado lejos. */
const known = (m: Mage, years: number): boolean => m.rank === 'archmage' || m.enlightened || !!m.specialty || years >= B.scenes.years;
/** Hay que llamarla antes de que la persona salga de la lista. Devuelve `undefined` si no toca escena. */
export function sceneOf(s: GameState, m: Mage, kind: Scene['kind']): Scene | undefined {
  const day = dayOf(s), years = Math.floor((day - m.joinedDay) / YEAR), past = s.chronicle.filter((e) => e.scene?.kind === kind);
  // En una mala racha no se despide a cada uno con un discurso.
  if (kind === 'death' && (!known(m, years) || (m.rank !== 'archmage' && past.some((e) => day - Math.floor(e.tick / SLOTS) < B.scenes.gap)))) return undefined;
  const traits = m.past.traits.slice(0, m.past.seen), used = past.map((e) => e.scene!.trait), last = (t: string) => used.lastIndexOf(t);
  const books = s.chronicle.filter((e) => e.key === 'book.done' && e.data.name === m.name && e.tick >= m.joinedDay * SLOTS), book = books.at(-1);
  const task = m.schedule.find((t) => t && t.kind !== 'meditate'), before = s.chronicle.filter((e) => e.scene?.kind === 'death' && e.scene.rank === 'archmage').at(-1);
  return {
    kind, look: { ...m.look }, rank: m.rank, years, founder: m.joinedDay === 0, enlightened: m.enlightened,
    // De los rasgos que se le conocen, el que haga más que no sale.
    trait: [...traits].sort((a, b) => last(a) - last(b))[0] ?? m.past.traits[0]!,
    skill: (Object.keys(m.skills) as Skill[]).sort((a, b) => m.skills[b] - m.skills[a])[0]!,
    books: books.length, ...(book ? { book: `${book.data.spell}:${book.data.level}` } : {}), ...(task ? { task: { ...task } } : {}),
    people: s.mages.length, lit: s.mages.filter((x) => x.enlightened).length + s.graves.filter((g) => g.enlightened).length, ...(kind === 'crown' && before ? { before: String(before.data.name) } : {}),
  };
}
