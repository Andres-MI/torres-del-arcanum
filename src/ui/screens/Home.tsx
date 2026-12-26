import { useState } from 'react';
import type { Game, Tab } from '../App.tsx';
import type { Mage, TaskKind } from '../../shared/types.ts';
import { SLOTS as PER_DAY, averageFocus, beds, dayOf, hasBook, isLent, usable } from '../../engine/core.ts';
import { current } from '../../engine/trades.ts';
import { canWork } from '../../engine/mages.ts';
import { upkeepOf } from '../../engine/daily.ts';
import { bookFor, buildCost, needsSite } from '../../engine/game.ts';
import { B, BUILDINGS, PRODUCTS } from '../../engine/data.ts';
import { EVENTS } from '../../engine/events.ts';
import { BUILDING, EVENT, OUTSIDE, SPELL, line, taskName } from '../es.ts';
import type { Place } from '../map/draw.ts';
import { SchoolMap, type Hit } from '../map/SchoolMap.tsx';
import { Figure } from '../sprites/Figure.tsx';
import { Sheet } from '../Sheet.tsx';
import { Moment } from './Chronicle.tsx';
import { Dates } from './Dates.tsx';
import { Goals } from './Goals.tsx';
import { Order, TRADE_AT } from './Orders.tsx';
import { Recruit } from './Recruit.tsx';
import { Profile } from './Profile.tsx';
import { Work, levelName } from './Works.tsx';

/** Lugar del plano donde se hace cada tarea. */
const PLACE: Record<TaskKind, Place> = { materials: 'forest', kitchen: 'kitchen', workshop: 'workshop', laboratory: 'laboratory', library: 'library', class: 'classroom', ritual: 'summoningCircle', lead: 'tower', manage: 'tower', meditate: 'meditationHall', chop: 'forest', gather: 'forest', fish: 'river', mine: 'mine', garden: 'garden', tend: 'pens', grind: 'mill', cook: 'kitchen', distill: 'laboratory', craft: 'workshop', copy: 'library', restore: 'library', heal: 'infirmary', stargaze: 'observatory', summon: 'summoningCircle', forge: 'runeForge', necromancy: 'necroTower', weave: 'weavery', teach: 'classroom', learn: 'classroom' };
/** Pantalla con más detalle de algunos lugares. */
const MORE: Partial<Record<Place, [Tab, string]>> = { garden: ['land', 'Ver los bancales'], pens: ['land', 'Ver las criaturas'], library: ['library', 'Ver los grimorios'], warehouse: ['stores', 'Ver el almacén'], granary: ['stores', 'Ver el almacén'], cellar: ['stores', 'Ver el almacén'], kitchen: ['stores', 'Ver la comida'], yard: ['mages', 'Repartir tareas'] };

export function Home({ s, act, go, place, placing, openChronicle }: Game & { placing: string | null; openChronicle: () => void }) {
  const [open, setOpen] = useState<Place | null>(null), [plot, setPlot] = useState<number | null>(null), [chosen, setChosen] = useState<number | null>(null);
  const day = dayOf(s), slot = s.tick % PER_DAY, resting = (m: Mage) => !canWork(m, day);
  // Lo que hace de verdad en esta franja; si no hay nada que hacer, está en su puesto esperando.
  const doing = (m: Mage) => current(s, m, m.schedule[slot] ?? null, slot) ?? m.schedule[slot];
  const at: Partial<Record<Place, Mage[]>> = {};
  for (const m of s.mages) {
    if (m.trip) continue;
    const t = doing(m), where: Place = resting(m) ? (s.buildings.infirmary!.level ? 'infirmary' : 'dormitory') : t ? PLACE[t.kind] : 'yard';
    (at[where] ??= []).push(m);
  }
  const mage = s.mages.find((m) => m.id === chosen);
  const tap = (p: Hit) => { if (typeof p !== 'number') { if (!placing) setOpen(p); } else if (!placing) setPlot(p); else if (act({ type: 'build', building: placing, site: p })) place(null); };
  const idle = s.mages.filter((m) => !m.trip && m.schedule.every((t) => !t)).length, ill = s.mages.filter((m) => m.illness).length;
  const rations = Object.keys(PRODUCTS).filter((p) => PRODUCTS[p]!.food).reduce((t, p) => t + usable(s, p), 0);
  const foodDays = s.mages.length ? Math.floor(rations / s.mages.length) : 0, due = Math.round(upkeepOf(s) + s.guards * B.guards.wage);
  const hungry = s.creatures.filter((c) => c.hungry > 0).length, empty = s.plots.filter((p) => p.phase === 'empty' && !p.crop).length;
  const notes: [string, Parameters<Game['go']>[0]][] = [];
  if (idle) notes.push([idle === 1 ? 'Hay un mago sin ninguna tarea, y seguro que algo podría hacer.' : `Hay ${idle} magos sin ninguna tarea que podrían estar ayudando.`, 'mages']);
  if (foodDays < 7) notes.push([foodDays < 1 ? 'No queda comida para que cenen todos.' : `Queda comida para ${foodDays} ${foodDays === 1 ? 'día' : 'días'}, así que conviene comprar o mandar a alguien a pescar.`, 'stores']);
  if (hungry) notes.push([`${hungry === 1 ? 'Hay una criatura' : `Hay ${hungry} criaturas`} sin comer. Aguantan tres días, no más.`, 'land']);
  const sickBeasts = s.creatures.filter((c) => c.ill !== undefined).length;
  if (sickBeasts) notes.push([sickBeasts === 1 ? 'Hay una criatura enferma que necesita cuidados.' : `Hay ${sickBeasts} criaturas enfermas que necesitan cuidados.`, 'land']);
  if (ill) notes.push([ill === 1 ? 'Hay un mago enfermo, y con un sanador se curaría antes.' : `Hay ${ill} magos enfermos, y con un sanador se curarían antes.`, 'mages']);
  if (isLent(day)) notes.push(['Estamos en Cuaresma y quien come carne pierde maná. Mejor tener pescado o legumbre en la despensa.', 'stores']);
  if (s.offices[s.region]!.election !== null) notes.push(['Se va a elegir al Magíster de la región y podemos votar.', 'world']);
  if (empty) notes.push([empty === 1 ? 'Hay un bancal del huerto esperando a que decidas qué plantar.' : `Hay ${empty} bancales del huerto esperando a que decidas qué plantar.`, 'land']);
  if (s.gold < due) notes.push([`Los pagos de este mes son ${due} de oro y ahora no alcanza. Quizá haya algo que vender.`, 'stores']);
  const ev = s.event && EVENT[s.event.kind]!, who = s.mages.find((m) => m.id === s.event?.mageId)?.name ?? 'Alguien';
  if (s.hiring) return <><Recruit s={s} act={act} /><SchoolMap s={s} at={at} onOpen={() => {}} placing={false} /></>;
  return (
    <>
      {ev && <section className="event"><h2>{ev.title}</h2><p>{ev.text.replace('{name}', who).replace('{spell}', SPELL[s.event!.spell ?? ''] ?? '')}</p>
        <div className="row">{ev.options.map((o, i) => { const can = EVENTS[s.event!.kind]!.options[i]!.can; return <button key={o} disabled={!!can && !can(s)} onClick={() => act({ type: 'resolveEvent', option: i })}>{o.replace('{name}', who)}</button>; })}</div></section>}
      {s.successionBy !== null && <section className="event"><h2>La torre está vacía</h2><p>La escuela necesita a alguien que la dirija y te toca elegirlo. Al lado de cada nombre está su Presencia, que es lo que más cuenta en el cargo. Si no eliges a nadie, lo hará quien más tenga.</p>
        <div className="row">{s.mages.filter((m) => m.rank === 'mage').map((m) => <button key={m.id} onClick={() => act({ type: 'chooseArchmage', mageId: m.id })}>{m.name} ({Math.round(m.skills.presence)})</button>)}</div></section>}
      {!s.mages.length && <section className="event"><h2>No queda nadie</h2><p>La escuela se ha quedado vacía y solo se oye el viento. Si quieres volver a intentarlo, en Ajustes puedes fundar otra.</p></section>}
      {placing && <section className="event"><h2>{BUILDING[placing]![0]}</h2><p>Toca en el plano la parcela donde quieres levantarlo. Piénsalo bien, porque luego no se podrá mover.</p><button onClick={() => place(null)}>Dejarlo</button></section>}
      <SchoolMap s={s} at={at} onOpen={tap} placing={!!placing} />
      {s.mages.length > 0 && <Dates s={s} act={act} />}
      {s.mages.length > 0 && <Goals s={s} act={act} go={go} />}
      <div className="columns">
        <section><h2>Pendiente</h2>{notes.length ? <ul className="notes">{notes.map(([t, tab]) => <li key={t}><button onClick={() => go(tab)}>{t}</button></li>)}</ul> : <p>Todo está en orden y no hay nada urgente que atender.</p>}</section>
        <section><h2>Cuentas</h2><dl><dt>Maná medio</dt><dd>{Math.round(averageFocus(s))}</dd><dt>Magos</dt><dd>{s.mages.length} de {beds(s)}</dd><dt>De viaje</dt><dd>{s.mages.filter((m) => m.trip).length}</dd><dt>Comida</dt><dd>{foodDays} días</dd><dt>Pagos del mes</dt><dd>{due} oro</dd><dt>Nivel de escuela</dt><dd>{s.schoolLevel}</dd><dt>Puntos</dt><dd>{s.score.toLocaleString('es')}</dd></dl></section>
      </div>
      {open && !mage && <Sheet title={OUTSIDE[open]?.[0] ?? BUILDING[open]![0]} onClose={() => setOpen(null)}>
        {s.buildings[open] && <p className="note">{levelName(s.buildings[open].level)}</p>}
        {at[open] ? <div className="floor">{at[open].map((m) => <button key={m.id} className="actor" onClick={() => setChosen(m.id)}><Figure look={m.look} label="" /><span>{m.name.split(' ')[0]}</span><small>{resting(m) ? 'Descansa' : taskName(doing(m)!)}</small></button>)}</div> : <p className="note">Ahora mismo no hay nadie por aquí.</p>}
        {TRADE_AT[open] && (OUTSIDE[open] || s.buildings[open]!.level > 0) && <Order s={s} act={act} trade={TRADE_AT[open]!} />}
        {OUTSIDE[open] ? <p>{OUTSIDE[open][1]}</p> : <Work s={s} act={act} place={place} id={open} />}
        {MORE[open] && <button className="quiet" onClick={() => go(MORE[open]![0])}>{MORE[open][1]}</button>}
      </Sheet>}
      {plot !== null && <Sheet title="Parcela libre" onClose={() => setPlot(null)}><p>Es un terreno llano y sin dueño conocido, así que puedes construir lo que quieras. Toca un edificio para ver para qué sirve y qué cuesta.</p>
        <div className="choices">{Object.keys(s.buildings).filter((id) => needsSite(s, id)).sort((a, b) => Number(!!BUILDINGS[a]!.advanced) - Number(!!BUILDINGS[b]!.advanced)).map((id) => <details key={id}><summary><b>{BUILDING[id]![0]}</b> <small>{buildCost(id, 1).gold.toLocaleString('es')} oro{bookFor(id, 1) && !hasBook(s, 'architecture', 1) ? ', hace falta un grimorio' : ''}</small></summary><Work s={s} act={act} place={place} id={id} site={plot} onDone={() => setPlot(null)} /></details>)}</div></Sheet>}
      {mage && <Profile s={s} act={act} m={mage} onClose={() => setChosen(null)} />}
      <section><h2>Crónica</h2><ol className="chronicle">{s.chronicle.filter((e) => e.weight > 1).slice(-4).reverse().map((e, i) => <li key={i} data-weight={e.weight}><div><span>{line(e)}</span><Moment e={e} /></div></li>)}</ol><button className="quiet" onClick={openChronicle}>Leer la crónica</button></section>
    </>
  );
}
