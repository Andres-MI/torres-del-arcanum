import { useState } from 'react';
import type { Game } from '../App.tsx';
import type { Mage, Skill } from '../../shared/types.ts';
import { ageOf } from '../../engine/core.ts';
import { ROLES, bestSkill, favourite, promise, prospects, roleOf } from '../../engine/recruit.ts';
import { TASKS } from '../../engine/data.ts';
import { FOOD, GOOD, ORIGIN, PROMISE, ROLE, SKILL, TASKING, TRAIT, VERDICT, WELCOME, taskName } from '../es.ts';
import { Bar } from '../Bar.tsx';
import { Figure } from '../sprites/Figure.tsx';
import { Says } from './Guide.tsx';
import { traitNames } from './Profile.tsx';

/** Primer día: Baltasar presenta candidatos para cada puesto y ayuda a darles tarea. */
export function Recruit({ s, act }: Pick<Game, 's' | 'act'>) {
  const { round, pool } = s.hiring!, role = roleOf(s, round), [ready, setReady] = useState(round > 0), [chosen, setChosen] = useState<number | null>(null);
  const text = ROLE[`${role.id}.${s.orientation}`] ?? ROLE[role.id]!, best = favourite(s), m = pool.find((x) => x.id === chosen);
  const top = () => window.scrollTo(0, 0), all = () => { act({ type: 'hire', id: null }); top(); };
  const opinion = (x: Mage, i: number) => {
    const k = bestSkill(x), v = x === best ? VERDICT.first : !role.skill ? VERDICT.young : k === role.skill || role.id === 'boss' ? VERDICT.close : VERDICT.far.replace('{skill}', SKILL[role.skill]).replace('{value}', String(x.skills[role.skill]));
    return `${GOOD[k]![i % 2]} ${v}`;
  };
  const story = (x: Mage) => <p className="note"><b>{traitNames(x)[0]}.</b> {TRAIT[x.past.traits[0]!]![2]}</p>;
  const places = <div className="places" aria-label={`${s.mages.length} de ${ROLES} magos`}>{Array.from({ length: ROLES }, (_, i) => { const x = s.mages[i]; return <span key={i} data-now={i === round || undefined}>{x ? <><Figure look={x.look} label="" scale={0.7} /><small>{x.name.split(' ')[0]}</small></> : <small>Vacío</small>}</span>; })}</div>;
  if (!ready) return <section className="recruit"><Says>{WELCOME.map((t) => <p key={t}>{t}</p>)}</Says>
    <button className="primary" onClick={() => { setReady(true); top(); }}>Conocer a los candidatos</button><button className="quiet" onClick={all}>Elige tú a los cinco, Baltasar</button></section>;
  if (m) {
    const later = promise(s, m), jobs = prospects(s, m);
    return <section className="recruit">{places}<h2>{role.id === 'boss' ? `${m.name} dirigirá la escuela` : `¿Qué hará ${m.name.split(' ')[0]}?`}</h2>
      <Says><p>{role.id === 'boss' ? TASKING.boss : TASKING.others}{later && ` ${PROMISE[later]}`}</p></Says>
      <p className="note">{ORIGIN[m.past.origin]}</p>
      <div className="jobs">{jobs.map((j, i) => <button key={taskName(j.task)} className={i ? undefined : 'primary'} onClick={() => { if (act({ type: 'hire', id: m.id, task: j.task })) { setChosen(null); top(); } }}>{taskName(j.task)}<small>{SKILL[j.skill]} {j.value}, come {FOOD[TASKS[j.task.kind].diet]}{!i && jobs.length > 1 && '. Es lo que mejor se le daría'}</small></button>)}</div>
      <button className="quiet" onClick={() => setChosen(null)}>Elegir a otra persona</button></section>;
  }
  return <section className="recruit">{places}<h2>{text.title} <small>{round + 1} de {ROLES}</small></h2><Says><p>{text.text}</p></Says>
    <div className="candidates">{pool.map((x, i) => <article key={x.id} className="tile"><div className="who"><Figure look={x.look} label="" /><div><h3>{x.name}</h3><small>{ageOf(x, 0)} años</small></div></div>
      <div className="six">{(Object.keys(SKILL) as Skill[]).map((k) => <div key={k} data-sought={k === role.skill || undefined}><Bar label={SKILL[k]} value={x.skills[k]} max={100} plain /></div>)}</div>
      <p>{opinion(x, i)}</p>{story(x)}
      <button onClick={() => { setChosen(x.id); top(); }}>Elegir a {x.name.split(' ')[0]}</button></article>)}</div>
    <button className="quiet" onClick={all}>Elige tú a los que faltan, Baltasar</button></section>;
}
