import { useState } from 'react';
import type { Game } from '../App.tsx';
import type { GameState, Mage, Schedule, Skill, Task, TaskKind } from '../../shared/types.ts';
import { ageOf, dayOf, frost, seasonOf } from '../../engine/core.ts';
import { knack } from '../../engine/persona.ts';
import { maxHealth } from '../../engine/mages.ts';
import { taskError } from '../../engine/tasks.ts';
import { current, isTrade, tradeOf } from '../../engine/trades.ts';
import { TASKS } from '../../engine/data.ts';
import { STEWARD, ILL, SKILL, SLOTS, taskName } from '../es.ts';
import { Figure } from '../sprites/Figure.tsx';
import { Sheet } from '../Sheet.tsx';
import { Bar } from '../Bar.tsx';
import { Tip } from './Guide.tsx';
import { Orders } from './Orders.tsx';
import { Steward } from './Steward.tsx';
import { Profile, title, traitNames } from './Profile.tsx';

/** Lo que se reparte: oficios y tareas sueltas, nunca las tareas que ya van dentro de un oficio. */
const options = (s: GameState, m: Mage): Task[] => (Object.keys(TASKS) as TaskKind[]).filter((kind) => isTrade(kind) || tradeOf({ kind }) === kind)
  .map((kind): Task => (TASKS[kind].args ? { kind, arg: TASKS[kind].args![0]! } : { kind })).filter((t) => !taskError(s, m, t));
/** Lo que sus rasgos conocidos suman o restan en una tarea y franja, contando con quién coincide. */
function edge(s: GameState, m: Mage, t: Task, slot: number): string {
  if (['lead', 'meditate', 'teach', 'learn', 'restore', 'stargaze'].includes(t.kind)) return '';
  const mates = s.mages.filter((o) => o !== m && !o.trip && o.schedule[slot] && tradeOf(o.schedule[slot]) === tradeOf(t)), n = Math.round((knack(m, t.kind, slot, seasonOf(dayOf(s)) === 'winter', mates, true) - 1) * 100);
  return n ? ` (${n > 0 ? '+' : '−'}${Math.abs(n)} %)` : '';
}
export function Mages({ s, act }: Game) {
  const [slot, setSlot] = useState<{ id: number; i: number } | null>(null), [open, setOpen] = useState<number | null>(null);
  const [view, setView] = useState<'cards' | 'tasks' | 'steward'>('cards');
  const day = dayOf(s), m = s.mages.find((x) => x.id === slot?.id), who = s.mages.find((x) => x.id === open);
  const choose = (tasks: Schedule) => { if (act({ type: 'setSchedule', mageIds: [m!.id], schedule: tasks })) setSlot(null); };
  const change = (t: Task | null) => choose(m!.schedule.map((x, k) => (k === slot!.i ? t : x)) as Schedule);
  return (
    <>
      <h2>Magos</h2>
      <Tip key={view} s={s} act={act} id={view === 'cards' ? 'mages' : view} />
      <div className="row" role="group" aria-label="Qué ver"><button aria-pressed={view === 'cards'} onClick={() => setView('cards')}>Fichas</button><button aria-pressed={view === 'tasks'} onClick={() => setView('tasks')}>Trabajos</button><button aria-pressed={view === 'steward'} onClick={() => setView('steward')}>Mayordomo</button></div>
      {view === 'steward' && <section className="steward"><Steward s={s} act={act} /></section>}
      {view === 'cards' && <div className="cards">{s.mages.map((x) => (
        <button key={x.id} className="mini" onClick={() => setOpen(x.id)}>
          <b>{x.name}</b><Figure look={x.look} label="" />
          <span>{title(x)}, {ageOf(x, day)} años{x.trip && <em className="busy">. De viaje</em>}{x.illness && <em className="warn">. {ILL[x.illness.level]}</em>}</span>
          <span className="traits">{traitNames(x).join('. ')}</span>
          <Bar label="Salud" value={x.health} max={maxHealth(x, day)} /><Bar label="Maná" value={x.focus} max={100} />
          <span className="six">{(Object.keys(SKILL) as Skill[]).map((k) => <Bar key={k} label={SKILL[k]} value={x.skills[k]} max={100} plain />)}</span>
        </button>))}</div>}
      {view === 'tasks' && <><p className="note">Toca una de las cuatro partes del día para cambiar la tarea, o el nombre de un mago para ver su ficha. Procura que todos mediten al menos dos veces al día, porque con menos el maná baja.{frost(s, 'vigil') > 0 && ' Ahora, en invierno, las noches son tan largas que quien medita en la Vigilia recupera 1 de maná más.'}</p>
      <Orders s={s} act={act} />
      <div className="mages">{s.mages.map((x) => (
        <article key={x.id} className="mage">
          <button className="portrait" onClick={() => setOpen(x.id)}><Figure look={x.look} label="" /><span><b>{x.name}</b><small>{title(x)}{!x.settled && ', sin oficio aún'}{s.steward?.mageId === x.id ? `. ${STEWARD[x.sex === 'f' ? 1 : 0]}` : s.steward?.hands.includes(x.id) && '. Con el mayordomo'}{x.trip && '. De viaje'}{x.illness && `. ${ILL[x.illness.level]}`}</small></span></button>
          <div className="bars"><Bar label="Maná" value={x.focus} max={100} /><Bar label="Salud" value={x.health} max={maxHealth(x, day)} /></div>
          <div className="slots">{x.schedule.map((t, i) => <button key={i} data-empty={!t || undefined} data-now={i === s.tick % 4 || undefined} onClick={() => setSlot({ id: x.id, i })}><small>{SLOTS[i]}</small>{taskName(t)}</button>)}</div>
        </article>))}</div></>}
      {m && slot && <Sheet title={`${m.name.split(' ')[0]}, ${SLOTS[slot.i]}`} onClose={() => setSlot(null)}>
        <div className="options"><button onClick={() => change(null)}>Nada</button>{options(s, m).map((t) => { const sk = TASKS[t.kind].skill, now = current(s, m, t, slot.i); return <button key={taskName(t)} aria-pressed={!!m.schedule[slot.i] && taskName(m.schedule[slot.i]!) === taskName(t)} onClick={() => change(t)}>{taskName(t)}{isTrade(t.kind) && <small>{now ? taskName(now) : 'Ahora no hay nada que hacer'}</small>}{sk && <small>{SKILL[sk]} {Math.round(m.skills[sk])}{now && edge(s, m, now, slot.i)}</small>}</button>; })}</div>
        {s.steward?.hands.includes(m.id) && <p>Ahora le reparte las tareas el mayordomo. Si eliges una tú, dejará de estar a su cargo.</p>}
        <p className="note">Aquí aparecen solo los oficios que puede hacer con los edificios que tenemos, y debajo de cada uno, lo que haría hoy. El número es su habilidad, y el porcentaje, lo que ganará o perderá por su carácter, por la compañía y por la hora. Si llegado el momento falta material o sitio, perderá ese rato.</p>
      </Sheet>}
      {who && <Profile s={s} act={act} m={who} onClose={() => setOpen(null)} />}
    </>
  );
}
