import type { Game } from '../App.tsx';
import { levelOf } from '../../engine/core.ts';
import { SPELLS } from '../../engine/data.ts';
import { B } from '../../engine/data.ts';
import { canCopy, mustTravel } from '../../engine/tasks.ts';
import { holders } from '../../engine/world.ts';
import { Order } from './Orders.tsx';
import { REGION, ROMAN, SKILL, SPELL, rivalName } from '../es.ts';

/** Para qué sirve cada grimorio. */
const USE: Record<string, string> = { prime: 'Es el primero que se escribió, y tenerlo en casa sube el maná de toda la escuela.', healing: 'Enseña a curar mejor, así que los sanadores hacen más con el mismo tiempo.', growth: 'Con él las plantas crecen más fuertes y cada cosecha da más.', preservation: 'Hace que la comida aguante más tiempo, y que los edificios se estropeen menos si algún mes falta oro.', architecture: 'Explica cómo levantar edificios más grandes. Sin él no se pueden hacer algunas obras.', presence: 'Da autoridad a quien dirige la escuela, y eso atrae a más aldeanos que pagan tributo.', offering: 'Ayuda a pedir sin que se note, y cada aldeano paga algo más de tributo.', tongues: 'Facilita la lectura de otros alfabetos, así que se copia más deprisa lo que viene de fuera.' };
export function Library({ s, act, go }: Game) {
  const lib = levelOf(s, 'library'), need = (n: number) => `${B.copy.talent[n - 1]} de ${SKILL.talent}${B.copy.erudition[n - 1] ? `, ${B.copy.erudition[n - 1]} de ${SKILL.erudition}` : ''} y que ${SKILL.talent} y ${SKILL.dexterity} sumen ${B.copy.talentDexterity[n - 1]}`;
  const all = Object.values(SPELLS).reduce((t, d) => t + d.levels, 0), have = s.books.filter((b) => b.pages >= b.total).length;
  return (
    <><h2>Grimorios <small>{have} de {all}</small></h2>
      {lib ? <p className="note">Quien trabaja en la Biblioteca copia grimorios y restaura los viejos, siempre que no falten pergamino, tinta y plumas. Primero se acaba lo empezado, y si quieres un grimorio concreto puedes elegirlo abajo. Los niveles I y II se copian en casa. Los de nivel III hay que ir a buscarlos: en nuestra región hay tres originales, y los demás están fuera. Los de nivel IV solo los tienen dos escuelas de otras regiones, que antes de prestarlos hacen un examen.</p> : <p>Sin biblioteca no hay dónde copiar grimorios, que son lo que más hace crecer a una escuela. <button className="quiet" onClick={() => go('works')}>Ir a Obras</button></p>}
      {lib > 0 && <Order s={s} act={act} trade="library" />}
      <div className="grid">{Object.entries(SPELLS).map(([id, d]) => {
        const books = s.books.filter((b) => b.spell === id), next = Array.from({ length: d.levels }, (_, i) => i + 1).find((n) => !books.some((b) => b.level === n && b.pages >= b.total));
        return <article key={id} className="tile" data-off={!books.length || undefined}><h3>{SPELL[id]}</h3><p>{USE[id] ?? 'Agranda el sitio por dentro, aunque por fuera siga igual, y así cabe más.'}</p>
          <ul className="books">{Array.from({ length: d.levels }, (_, i) => { const b = books.find((x) => x.level === i + 1), done = b && b.pages >= b.total; return <li key={i} data-done={done || undefined}><b>{ROMAN[i + 1]}</b>{done ? `${Math.round(b.condition)} %` : b ? `${Math.floor(b.pages)}/${b.total} pág.` : 'Sin copiar'}</li>; })}</ul>
          {next && mustTravel(s, id, next) && <p className="busy">{next === 4 ? 'Lo guardan: ' : 'Hay original en: '}{holders(s, `${id}:${next}`).slice(0, 3).map((r) => `${rivalName(r.kind, r.place)} (${r.region === s.region ? 'nuestra región' : REGION[r.region]})`).join(', ')}. <button className="quiet" onClick={() => go('world')}>Ir a Mundo</button></p>}
          {next === 3 && s.originals.includes(`${id}:3`) && <p className="busy">Como tenemos un original del nivel III, se puede copiar sin salir de casa.</p>}
          {next && <p className="note">Para copiar el nivel {ROMAN[next]} hacen falta {need(next)}. {s.mages.some((m) => m.rank === 'mage' && canCopy(m, next)) ? '' : 'Por ahora nadie en la escuela llega a tanto.'}</p>}</article>; })}</div></>
  );
}
