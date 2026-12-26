import type { Game } from '../App.tsx';
import { levelOf } from '../../engine/core.ts';
import { SPELLS } from '../../engine/data.ts';
import { B } from '../../engine/data.ts';
import { canCopy, mustTravel } from '../../engine/tasks.ts';
import { holders } from '../../engine/world.ts';
import { REGION, ROMAN, SKILL, SPELL, rivalName } from '../es.ts';

/** Para qué sirve cada grimorio. */
const USE: Record<string, string> = { prime: 'Sube el maná de toda la escuela.', healing: 'Mejora a los sanadores.', growth: 'Más cosecha.', preservation: 'Los edificios sin mantener se estropean menos.', architecture: 'Permite ampliar edificios.', presence: 'Atrae aldeanos, que pagan tributo.', offering: 'Más tributo por aldeano.', tongues: 'Permite trabajar con otras escrituras.' };
export function Library({ s, go }: Game) {
  const lib = levelOf(s, 'library'), need = (n: number) => `${SKILL.talent} ${B.copy.talent[n - 1]}, ${SKILL.talent} más ${SKILL.dexterity} ${B.copy.talentDexterity[n - 1]}${B.copy.erudition[n - 1] ? `, ${SKILL.erudition} ${B.copy.erudition[n - 1]}` : ''}`;
  const all = Object.values(SPELLS).reduce((t, d) => t + d.levels, 0), have = s.books.filter((b) => b.pages >= b.total).length;
  return (
    <><h2>Grimorios <small>{have} de {all}</small></h2>
      {lib ? <p className="note">Se copian desde el horario de cada mago. Cada página gasta pergamino, tinta y pluma. Los niveles I y II se copian en casa. En cada región hay tres originales de nivel III y para el resto hay que viajar fuera. Cada nivel IV lo guardan dos escuelas de otras regiones, que hacen un examen antes de prestarlo.</p> : <p>Aún no hay biblioteca. <button className="quiet" onClick={() => go('works')}>Ir a Obras</button></p>}
      <div className="grid">{Object.entries(SPELLS).map(([id, d]) => {
        const books = s.books.filter((b) => b.spell === id), next = Array.from({ length: d.levels }, (_, i) => i + 1).find((n) => !books.some((b) => b.level === n && b.pages >= b.total));
        return <article key={id} className="tile" data-off={!books.length || undefined}><h3>{SPELL[id]}</h3><p>{USE[id] ?? 'Agranda por dentro lo que por fuera sigue igual.'}</p>
          <ul className="books">{Array.from({ length: d.levels }, (_, i) => { const b = books.find((x) => x.level === i + 1), done = b && b.pages >= b.total; return <li key={i} data-done={done || undefined}><b>{ROMAN[i + 1]}</b>{done ? `${Math.round(b.condition)} %` : b ? `${Math.floor(b.pages)}/${b.total} pág.` : 'Sin copiar'}</li>; })}</ul>
          {next && mustTravel(s, id, next) && <p className="busy">{next === 4 ? 'Lo guardan: ' : 'Hay original en: '}{holders(s, `${id}:${next}`).slice(0, 3).map((r) => `${rivalName(r.kind, r.place)} (${r.region === s.region ? 'nuestra región' : REGION[r.region]})`).join(', ')}. <button className="quiet" onClick={() => go('world')}>Ir a Mundo</button></p>}
          {next === 3 && s.originals.includes(`${id}:3`) && <p className="busy">Tenemos un original del III: se puede copiar en casa.</p>}
          {next && <p className="note">Nivel {ROMAN[next]}: {need(next)}. {s.mages.some((m) => m.rank === 'mage' && canCopy(m, next)) ? '' : 'Todavía no llega nadie.'}</p>}</article>; })}</div></>
  );
}
