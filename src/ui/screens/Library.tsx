import type { Game } from '../App.tsx';
import { levelOf } from '../../engine/core.ts';
import { SPELLS } from '../../engine/data.ts';
import { B } from '../../engine/data.ts';
import { canCopy, mustTravel } from '../../engine/tasks.ts';
import { ROMAN, SKILL, SPELL } from '../es.ts';

/** Para qué sirve cada grimorio. */
const USE: Record<string, string> = { prime: 'Sube el maná de toda la escuela.', healing: 'Mejora a los sanadores.', growth: 'Más cosecha.', preservation: 'Los edificios sin mantener se estropean menos.', architecture: 'Permite ampliar edificios.', presence: 'Atrae aldeanos, que pagan tributo.', offering: 'Más tributo por aldeano.', tongues: 'Permite trabajar con otras escrituras.' };
export function Library({ s, go }: Game) {
  const lib = levelOf(s, 'library'), need = (n: number) => `${SKILL.talent} ${B.copy.talent[n - 1]}, ${SKILL.talent} más ${SKILL.dexterity} ${B.copy.talentDexterity[n - 1]}${B.copy.erudition[n - 1] ? `, ${SKILL.erudition} ${B.copy.erudition[n - 1]}` : ''}`;
  return (
    <><h2>Grimorios</h2>
      {lib ? <p className="note">Se copian desde el horario de cada mago. Cada página gasta pergamino, tinta y pluma. Los niveles III y IV solo se copian viajando a una escuela que los tenga.</p> : <p>Aún no hay biblioteca. <button className="quiet" onClick={() => go('works')}>Ir a Obras</button></p>}
      <div className="grid">{Object.entries(SPELLS).map(([id, d]) => {
        const books = s.books.filter((b) => b.spell === id), next = Array.from({ length: d.levels }, (_, i) => i + 1).find((n) => !books.some((b) => b.level === n && b.pages >= b.total));
        return <article key={id} className="tile" data-off={!books.length || undefined}><h3>{SPELL[id]}</h3><p>{USE[id] ?? 'Más sitio dentro que fuera.'}</p>
          <ul className="books">{Array.from({ length: d.levels }, (_, i) => { const b = books.find((x) => x.level === i + 1), done = b && b.pages >= b.total; return <li key={i} data-done={done || undefined}><b>{ROMAN[i + 1]}</b>{done ? `${Math.round(b.condition)} %` : b ? `${Math.floor(b.pages)}/${b.total} pág.` : 'Sin copiar'}</li>; })}</ul>
          {next && mustTravel(s, id, next) && <p className="busy">El original está en otra escuela. <button className="quiet" onClick={() => go('world')}>Buscarla en Mundo</button></p>}
          {next && <p className="note">Nivel {ROMAN[next]}: {need(next)}. {s.mages.some((m) => m.rank === 'mage' && canCopy(m, next)) ? '' : 'Nadie llega todavía.'}</p>}</article>; })}</div></>
  );
}
