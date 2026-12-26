import { useState } from 'react';
import type { Game } from '../App.tsx';
import type { Mage, Skill, Specialty } from '../../shared/types.ts';
import { SLOTS as PER_DAY, ageOf, dateOf, dayOf, usable } from '../../engine/core.ts';
import { mealOf } from '../../engine/daily.ts';
import { maxHealth } from '../../engine/mages.ts';
import { studyError } from '../../engine/game.ts';
import { B, SPECIALTIES } from '../../engine/data.ts';
import { BUILDING, ERROR, FOOD, ILL, MONTHS, HINT, ORIGIN, RANK, SKILL, SKILL_USE, SPECIALTY, TRAIT, tripLine } from '../es.ts';
import { Bar } from '../Bar.tsx';
import { Sheet } from '../Sheet.tsx';
import { Figure } from '../sprites/Figure.tsx';

const date = (day: number) => { const d = dateOf(day * PER_DAY); return `${d.day} de ${MONTHS[d.month - 1]} de ${d.year}`; };

export const title = (m: Mage) => { const g = m.sex === 'f' ? 1 : 0; return RANK[m.rank][g] + (m.specialty ? `, ${SPECIALTY[m.specialty][g].toLowerCase()}` : ''); };
/** Nombre de los rasgos que ya se le conocen. */
export const traitNames = (m: Mage) => m.past.traits.slice(0, m.past.seen).map((t) => TRAIT[t]![m.sex === 'f' ? 1 : 0]);
/** De dónde viene, cómo es y qué se le intuye. */
function Story({ m }: { m: Mage }) {
  const p = m.past, [skill, n] = p.hint.split('.') as [Skill, string];
  return <section className="story"><p>{ORIGIN[p.origin]} {HINT[skill]![Number(n)]}</p>
    <ul>{p.traits.slice(0, p.seen).map((t, i) => <li key={t}><b>{traitNames(m)[i]}.</b> {TRAIT[t]![2]}</li>)}{p.seen < p.traits.length && <li className="note">Nos parece que hay algo más que todavía no ha contado. Ya saldrá con el trato.</li>}</ul>
    <p className="note">{p.sure ? `Ya le conocemos bien: mejora deprisa en ${SKILL[p.up]} y le cuesta más ${SKILL[p.down]}.` : 'Todavía no sabemos en qué mejorará más deprisa. Lo que se cuenta de cada uno suele dar una pista, aunque no siempre es buena.'}</p></section>;
}
/** Ficha de un mago. */
export function Profile({ s, act, m, onClose }: Pick<Game, 's' | 'act'> & { m: Mage; onClose: () => void }) {
  const [leaving, setLeaving] = useState(false), day = dayOf(s), g = m.sex === 'f' ? 1 : 0;
  const potion = (id: string) => Math.floor(usable(s, id));
  return (
    <Sheet title={m.name} onClose={onClose}>
      <div className="card"><Figure look={m.look} scale={2} label={m.name} />
        <dl><dt>Rango</dt><dd>{title(m)}</dd><dt>Edad</dt><dd>{ageOf(m, day)} años</dd><dt>Nacimiento</dt><dd>{date(m.birthDay)}</dd><dt>Ingreso</dt><dd>{date(m.joinedDay)}</dd><dt>Hoy come</dt><dd>{FOOD[mealOf(s, m)]}</dd></dl></div>
      {m.enlightened && <p className="busy">Ha alcanzado la iluminación, y su calma ayuda a meditar a toda la escuela.</p>}
      {!m.enlightened && m.focus > B.focus.cap && <p className="busy">Va camino de la iluminación. Cada noche puede avanzar un punto o volver a {B.focus.cap}, según cómo se le dé, y si llega a 100 alcanzará la iluminación, que ya no se pierde.</p>}
      {m.trip && <p className="busy">{tripLine(s, m.trip)}</p>}
      {m.illness && <p className="warn">{ILL[m.illness.level]}, desde hace {m.illness.days} {m.illness.days === 1 ? 'día' : 'días'}. Se recuperará antes si alguien se encarga de sanar o si le das una poción.</p>}
      <Story m={m} />
      <div className="pair"><Bar label="Salud" value={m.health} max={maxHealth(m, day)} /><Bar label="Maná" value={m.focus} max={100} /></div>
      <div className="skills">{(Object.keys(SKILL) as Skill[]).map((k) => <div key={k}><Bar label={SKILL[k]} value={m.skills[k]} max={100} plain /><small>{SKILL_USE[k]}</small></div>)}</div>
      {!m.specialty && m.rank !== 'apprentice' && <details><summary>Estudiar una especialidad ({B.advanced.studyGold.toLocaleString('es')} oro, para siempre)</summary><ul className="study">{(Object.keys(SPECIALTIES) as Specialty[]).map((k) => { const d = SPECIALTIES[k], e = studyError(s, m, k); return <li key={k}><div><b>{SPECIALTY[k][g]}</b><small>{Object.entries(d.needs).map(([q, n]) => `${SKILL[q as Skill]} ${n}`).join(', ')}. Trabaja en: {BUILDING[d.building]![0]}</small>{e && <small className="warn">{e === 'missing-building' ? 'Antes hay que construir el edificio.' : ERROR[e]}</small>}</div><button disabled={!!e} onClick={() => act({ type: 'specialize', mageId: m.id, specialty: k })}>Estudiar</button></li>; })}</ul></details>}
      <div className="row">
        <button disabled={!!m.trip || potion('healthPotion') < 1} onClick={() => act({ type: 'usePotion', potion: 'healthPotion', mageId: m.id })}>Dar poción de salud ({potion('healthPotion')})</button>
        <button disabled={!!m.trip || potion('focusElixir') < 1} onClick={() => act({ type: 'usePotion', potion: 'focusElixir', mageId: m.id })}>Dar elixir de maná ({potion('focusElixir')})</button>
        {potion('vigilWater') > 0 && <button disabled={!!m.trip || m.fasting === day} onClick={() => act({ type: 'usePotion', potion: 'vigilWater', mageId: m.id })}>Dar agua de vigilia ({potion('vigilWater')})</button>}
      </div>
      <p className="note">{m.robeUntil > day ? `Su túnica aguanta ${m.robeUntil - day} días más.` : 'Lleva la túnica rota, y así en invierno pierde 1 de salud al día. Habría que tejerle otra.'}</p>
      {m.rank !== 'archmage' && <><label>Copiar su horario de<select value="" onChange={(e) => { const from = s.mages.find((x) => x.id === Number(e.target.value)); if (from) act({ type: 'setSchedule', mageIds: [m.id], schedule: from.schedule }); }}><option value="">Elegir mago</option>{s.mages.filter((x) => x.id !== m.id && x.rank !== 'archmage').map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <button className="danger" onClick={() => { if (!leaving) setLeaving(true); else if (act({ type: 'expel', mageId: m.id })) onClose(); }}>{leaving ? 'Confirmar expulsión: baja el maná de todos' : 'Expulsar'}</button></>}
    </Sheet>
  );
}
