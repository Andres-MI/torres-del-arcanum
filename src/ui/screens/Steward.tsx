import { useState } from 'react';
import type { Game } from '../App.tsx';
import { AREAS, canLead, canServe, handsOf, stewardOf } from '../../engine/steward.ts';
import { B } from '../../engine/data.ts';
import { AREA, WEIGHT } from '../es.ts';
import { Figure } from '../sprites/Figure.tsx';

/** Nombrar al mayordomo y darle instrucciones. */
export function Steward({ s, act }: Pick<Game, 's' | 'act'>) {
  const [choosing, setChoosing] = useState(false), boss = stewardOf(s), st = s.steward, gold = B.steward.gold.toLocaleString('es');
  const list = s.mages.filter((m) => canLead(m) && m !== boss).sort((a, b) => b.skills.presence - a.skills.presence);
  const candidates = <>{list.length ? <ul className="study">{list.map((m) => <li key={m.id}><div><b>{m.name}</b><small>Presencia {Math.round(m.skills.presence)}. Puede llevar a {handsOf(m)} magos.</small></div><button disabled={s.gold < B.steward.gold} onClick={() => { if (act({ type: 'nameSteward', mageId: m.id })) setChoosing(false); }}>Nombrar</button></li>)}</ul> : <p className="note">Ahora mismo no hay nadie que pueda serlo. Tiene que ser un mago sin especialidad que esté en la escuela.</p>}
    {s.gold < B.steward.gold && <p className="warn">Hacen falta {gold} de oro y ahora no alcanza.</p>}</>;
  if (!st || !boss) return <><p>El mayordomo reparte cada noche las tareas del día siguiente entre los magos que le encargues. Si pasas 12 horas sin entrar, se ocupa también de los demás: que coman, que alguien cuide a los enfermos y a las criaturas, y que descanse quien se quede sin maná.</p>
    <p>Nombrar a alguien cuesta {gold} de oro, y el cargo le ocupa la mitad del día. Las decisiones importantes siguen siendo cosa tuya: ni construye, ni elige qué se planta, ni empieza un grimorio que no hayas elegido.</p>{candidates}</>;
  const cap = handsOf(boss), others = s.mages.filter((m) => canServe(s, m)), set = (hands: number[]) => act({ type: 'orderSteward', hands });
  const more = others.filter((m) => !m.specialty && !st.hands.includes(m.id)).map((m) => m.id);
  return <>
    <div className="boss"><Figure look={boss.look} label="" /><div><b>{boss.name}</b><p className="note">Lleva a {st.hands.length} de {cap} magos. {cap < others.length ? 'Con más Presencia podrá con más, y administrar la sube.' : 'Puede con todos.'}</p></div></div>
    {boss.trip || boss.illness?.level === 'critical' ? <p className="warn">Ahora no puede trabajar, así que cada uno seguirá con lo último que tenía.</p> : !boss.schedule.some((t) => t?.kind === 'manage') && <p className="warn">En su horario no tiene ningún rato para administrar, y por eso no está repartiendo tareas. Puedes dárselo en Trabajos.</p>}
    <h3>A qué dedica a la gente</h3>
    <div className="areas">{AREAS.map((a) => <div key={a} role="group" aria-label={AREA[a][0]}><div><b>{AREA[a][0]}</b><small>{AREA[a][1]}</small></div><div className="weights">{WEIGHT.map((w, i) => <button key={w} aria-pressed={st.weights[a] === i} onClick={() => act({ type: 'orderSteward', area: a, weight: i })}>{w}</button>)}</div></div>)}</div>
    <p className="note">Decidas lo que decidas, los enfermos y las criaturas van siempre primero.</p>
    <label className="check"><input type="checkbox" checked={st.shop} onChange={(e) => act({ type: 'orderSteward', shop: e.target.checked })} /><span>Puede comprar comida, pienso, semillas y material de copia. Deja siempre {B.steward.reserve} de oro sin tocar, salvo que falte la cena o lleves 12 horas sin pasar por aquí.</span></label>
    <h3>Magos a su cargo</h3>
    <div className="row"><button disabled={!more.length || st.hands.length >= cap} onClick={() => set([...st.hands, ...more].slice(0, cap))}>Encargarle todos los que pueda</button><button disabled={!st.hands.length} onClick={() => set([])}>Ninguno</button></div>
    <div className="crew">{others.map((m) => { const on = st.hands.includes(m.id); return <label key={m.id} className="check"><input type="checkbox" checked={on} disabled={!on && st.hands.length >= cap} onChange={() => set(on ? st.hands.filter((id) => id !== m.id) : [...st.hands, m.id])} /><span>{m.name}{m.specialty && <small> Tiene una especialidad, y el mayordomo no la aprovecharía.</small>}</span></label>; })}</div>
    <p className="note">Si cambias tú la tarea de alguien, dejará de estar a su cargo. Y si ve a un mago sin nada que hacer en todo el día, le buscará trabajo por su cuenta.</p>
    <div className="row"><button onClick={() => setChoosing(!choosing)}>Nombrar a otro</button><button className="danger" onClick={() => act({ type: 'nameSteward', mageId: null })}>Relevar</button></div>
    {choosing && candidates}
  </>;
}
