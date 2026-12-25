import { useState } from 'react';
import type { Game, Tab } from '../App.tsx';
import type { Mage, TaskKind } from '../../shared/types.ts';
import { SLOTS as PER_DAY, averageFocus, beds, dayOf, usable } from '../../engine/core.ts';
import { canWork } from '../../engine/mages.ts';
import { upkeepOf } from '../../engine/daily.ts';
import { B, PRODUCTS } from '../../engine/data.ts';
import { EVENTS } from '../../engine/events.ts';
import { BUILDING, EVENT, OUTSIDE, line, taskName } from '../es.ts';
import type { Place } from '../map/draw.ts';
import { SchoolMap } from '../map/SchoolMap.tsx';
import { Figure } from '../sprites/Figure.tsx';
import { Sheet } from '../Sheet.tsx';
import { Profile } from './Profile.tsx';
import { Work, levelName } from './Works.tsx';

/** Lugar del plano donde se hace cada tarea. */
const PLACE: Record<TaskKind, Place> = { lead: 'tower', meditate: 'meditationHall', chop: 'forest', gather: 'forest', fish: 'river', mine: 'mine', garden: 'garden', tend: 'pens', grind: 'mill', cook: 'kitchen', distill: 'laboratory', craft: 'workshop', copy: 'library', restore: 'library', heal: 'infirmary', stargaze: 'observatory', summon: 'summoningCircle', forge: 'runeForge', necromancy: 'necroTower' };
/** Pantalla con más detalle de algunos lugares. */
const MORE: Partial<Record<Place, [Tab, string]>> = { garden: ['land', 'Ver las parcelas'], pens: ['land', 'Ver las criaturas'], library: ['library', 'Ver los grimorios'], warehouse: ['stores', 'Ver el almacén'], granary: ['stores', 'Ver el almacén'], cellar: ['stores', 'Ver el almacén'], kitchen: ['stores', 'Ver la comida'], yard: ['mages', 'Repartir tareas'] };

export function Home({ s, act, go, openChronicle }: Game & { openChronicle: () => void }) {
  const [open, setOpen] = useState<Place | null>(null), [chosen, setChosen] = useState<number | null>(null);
  const day = dayOf(s), slot = s.tick % PER_DAY, resting = (m: Mage) => !canWork(m, day);
  const at: Partial<Record<Place, Mage[]>> = {};
  for (const m of s.mages) {
    const t = m.schedule[slot], where: Place = resting(m) ? (s.buildings.infirmary!.level ? 'infirmary' : 'dormitory') : t ? PLACE[t.kind] : 'yard';
    (at[where] ??= []).push(m);
  }
  const mage = s.mages.find((m) => m.id === chosen);
  const idle = s.mages.filter((m) => m.schedule.every((t) => !t)).length, ill = s.mages.filter((m) => m.illness).length;
  const rations = Object.keys(PRODUCTS).filter((p) => PRODUCTS[p]!.food).reduce((t, p) => t + usable(s, p), 0);
  const foodDays = s.mages.length ? Math.floor(rations / s.mages.length) : 0, due = Math.round(upkeepOf(s) + s.guards * B.guards.wage);
  const hungry = s.creatures.filter((c) => c.hungry > 0).length, empty = s.plots.filter((p) => p.phase === 'empty' && !p.crop).length;
  const notes: [string, Parameters<Game['go']>[0]][] = [];
  if (idle) notes.push([idle === 1 ? 'Un mago no tiene ninguna tarea.' : `${idle} magos no tienen ninguna tarea.`, 'mages']);
  if (foodDays < 7) notes.push([`Queda comida para ${foodDays} ${foodDays === 1 ? 'día' : 'días'}.`, 'stores']);
  if (hungry) notes.push([`${hungry} criaturas sin comer. A los 3 días mueren.`, 'land']);
  if (ill) notes.push([ill === 1 ? 'Hay un mago enfermo.' : `Hay ${ill} magos enfermos.`, 'mages']);
  if (empty) notes.push([empty === 1 ? 'Hay una parcela vacía.' : `Hay ${empty} parcelas vacías.`, 'land']);
  if (s.gold < due) notes.push([`No hay oro para los pagos del mes (${due}).`, 'stores']);
  const ev = s.event && EVENT[s.event.kind]!, who = s.mages.find((m) => m.id === s.event?.mageId)?.name ?? 'Alguien';
  return (
    <>
      {ev && <section className="event"><h2>{ev.title}</h2><p>{ev.text.replace('{name}', who)}</p>
        <div className="row">{ev.options.map((o, i) => { const can = EVENTS[s.event!.kind]!.options[i]!.can; return <button key={o} disabled={!!can && !can(s)} onClick={() => act({ type: 'resolveEvent', option: i })}>{o}</button>; })}</div></section>}
      {s.successionBy !== null && <section className="event"><h2>La torre está vacía</h2><p>Hay que elegir quién dirige la escuela. Si no, lo hará quien tenga más Presencia.</p>
        <div className="row">{s.mages.filter((m) => m.rank === 'mage').map((m) => <button key={m.id} onClick={() => act({ type: 'chooseArchmage', mageId: m.id })}>{m.name} ({Math.round(m.skills.presence)})</button>)}</div></section>}
      {!s.mages.length && <section className="event"><h2>No queda nadie</h2><p>La escuela está en silencio. En Ajustes puedes fundar otra.</p></section>}
      <SchoolMap s={s} at={at} onOpen={setOpen} />
      <div className="columns">
        <section><h2>Pendiente</h2>{notes.length ? <ul className="notes">{notes.map(([t, tab]) => <li key={t}><button onClick={() => go(tab)}>{t}</button></li>)}</ul> : <p>Todo en orden. Resulta sospechoso.</p>}</section>
        <section><h2>Cuentas</h2><dl><dt>Maná medio</dt><dd>{Math.round(averageFocus(s))}</dd><dt>Magos</dt><dd>{s.mages.length} de {beds(s)}</dd><dt>Comida</dt><dd>{foodDays} días</dd><dt>Pagos del mes</dt><dd>{due} oro</dd><dt>Nivel de escuela</dt><dd>{s.schoolLevel}</dd><dt>Puntos</dt><dd>{s.score.toLocaleString('es')}</dd></dl></section>
      </div>
      {open && !mage && <Sheet title={OUTSIDE[open]?.[0] ?? BUILDING[open]![0]} onClose={() => setOpen(null)}>
        {s.buildings[open] && <p className="note">{levelName(s.buildings[open].level)}</p>}
        {at[open] ? <div className="floor">{at[open].map((m) => <button key={m.id} className="actor" onClick={() => setChosen(m.id)}><Figure look={m.look} label="" /><span>{m.name.split(' ')[0]}</span><small>{resting(m) ? 'Descansa' : taskName(m.schedule[slot]!)}</small></button>)}</div> : <p className="note">Ahora mismo no hay nadie.</p>}
        {OUTSIDE[open] ? <p>{OUTSIDE[open][1]}</p> : <Work s={s} act={act} id={open} />}
        {MORE[open] && <button className="quiet" onClick={() => go(MORE[open]![0])}>{MORE[open][1]}</button>}
      </Sheet>}
      {mage && <Profile s={s} act={act} m={mage} onClose={() => setChosen(null)} />}
      <section><h2>Crónica</h2><ol className="chronicle">{s.chronicle.filter((e) => e.weight > 1).slice(-4).reverse().map((e, i) => <li key={i} data-weight={e.weight}><span>{line(e)}</span></li>)}</ol><button className="quiet" onClick={openChronicle}>Leer la crónica</button></section>
    </>
  );
}
