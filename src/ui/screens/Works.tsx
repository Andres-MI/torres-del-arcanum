import type { Game } from '../App.tsx';
import type { Specialty } from '../../shared/types.ts';
import { useState } from 'react';
import { ornamentsFor, upgradesFor } from '../../engine/build.ts';
import { bookFor, buildCost, needsSite } from '../../engine/game.ts';
import { charm, freeSites, usable, hasBook } from '../../engine/core.ts';
import { BUILDINGS, ORNAMENTS, ROOFS, SPECIALTIES, UPGRADES } from '../../engine/data.ts';
import { Order, TRADE_AT } from './Orders.tsx';
import { BUILDING, ORNAMENT, PRODUCT, ROMAN, ROOF, SPECIALTY, UPGRADE } from '../es.ts';

/** Estado de un edificio y botón de obra. Con `site` se construye ahí; sin él, un edificio nuevo pide elegir parcela en el plano. */
export function Work({ s, act, place, id, site, onDone, inWorks }: Pick<Game, 's' | 'act' | 'place'> & { id: string; site?: number; onDone?: () => void; /** En el plano, lo que se hace dentro sale más arriba. */ inWorks?: boolean }) {
  const b = s.buildings[id]!, def = BUILDINGS[id]!, to = b.level + 1, max = to > def.max, cost = buildCost(id, Math.min(to, def.max));
  const book = max ? 0 : bookFor(id, to), need = book && !hasBook(s, 'architecture', book) ? ROMAN[book] : '', job = (Object.keys(SPECIALTIES) as Specialty[]).find((k) => SPECIALTIES[k].building === id);
  const parts = Object.entries(cost).filter(([, q]) => q > 0), have = (k: string) => (k === 'gold' ? s.gold : usable(s, k));
  return (
    <>
      <p>{BUILDING[id]![1]}</p>
      {job && <p className="busy">{s.mages.some((m) => m.specialty === job) ? `Trabaja aquí: ${s.mages.filter((m) => m.specialty === job).map((m) => m.name).join(', ')}.` : `Solo para especialistas: ${SPECIALTY[job][0].toLowerCase()}. La especialidad se estudia desde la ficha de cada mago.`}</p>}
      {b.condition < 100 && <p className="warn">Está al {Math.round(b.condition)} % porque algún mes no se pagó el mantenimiento.</p>}
      {b.work ? <p className="busy">{b.work.upgrade ? UPGRADE[b.work.upgrade]![0] : 'En obras'}: {b.work.daysLeft} {b.work.daysLeft === 1 ? 'día' : 'días'}</p> : max ? <p className="note">Ya no se puede ampliar más.</p> : <>
        <p className="cost">{parts.map(([k, q]) => <span key={k} data-short={have(k) < q || undefined}>{q.toLocaleString('es')} {k === 'gold' ? 'oro' : PRODUCT[k]!.toLowerCase()}</span>)}</p>
        {need ? <p className="note">Para esta obra hace falta copiar antes el grimorio Arquitectura arcana {need}.</p> : <button disabled={parts.some(([k, q]) => have(k) < q)} onClick={() => { if (needsSite(s, id) && site === undefined) place(id); else if (act({ type: 'build', building: id, ...(site === undefined ? {} : { site }) })) onDone?.(); }}>{b.level ? `Ampliar en ${def.days * to} días` : needsSite(s, id) && site === undefined ? `Elegir parcela (${def.days * to} días de obra)` : `Construir en ${def.days * to} días`}</button>}</>}
      {b.level > 0 && site === undefined && inWorks && TRADE_AT[id] && <Order s={s} act={act} trade={TRADE_AT[id]!} />}
      {b.level > 0 && <><Upgrades s={s} act={act} id={id} /><Decor s={s} act={act} id={id} /></>}
    </>
  );
}
type Part = Pick<Game, 's' | 'act'> & { id: string };
/** Las dos mejoras posibles de un edificio. Solo cabe una. */
function Upgrades({ s, act, id }: Part) {
  const b = s.buildings[id]!, list = upgradesFor(id);
  if (!list.length) return null;
  return (
    <details><summary>Mejora: {b.upgrade ? UPGRADE[b.upgrade]![0].toLowerCase() : 'ninguna'}</summary>
      <p className="note">Cada edificio admite una sola mejora. Puedes cambiarla más adelante, pero perderás la anterior y el oro que costó.</p>
      <ul className="extras">{list.map((u) => {
        const def = UPGRADES[u]!, parts: [string, number][] = [['gold', def.gold], ...Object.entries(def.mats)], have = (k: string) => (k === 'gold' ? s.gold : usable(s, k)), on = b.upgrade === u;
        return <li key={u}><b>{UPGRADE[u]![0]}</b><p>{UPGRADE[u]![1]}</p>
          {on ? <p className="busy">Puesta</p> : <><p className="cost">{parts.map(([k, q]) => <span key={k} data-short={have(k) < q || undefined}>{q.toLocaleString('es')} {k === 'gold' ? 'oro' : PRODUCT[k]!.toLowerCase()}</span>)}</p>
            <button disabled={!!b.work || parts.some(([k, q]) => have(k) < q)} onClick={() => act({ type: 'improve', building: id, upgrade: u })}>Instalar en {def.days} días</button></>}</li>; })}</ul>
    </details>
  );
}
/** Adorno y color del tejado. Se ven en el plano al momento. */
function Decor({ s, act, id }: Part) {
  const b = s.buildings[id]!, list = ornamentsFor(id), [open, setOpen] = useState(false);
  if (!list.length) return null;
  return (
    <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)}><summary>Adorno: {b.ornament ? ORNAMENT[b.ornament]!.toLowerCase() : 'ninguno'}</summary>
      {open && <><div className="options">{list.map((o) => {
        const def = ORNAMENTS[o]!, locked = s.prestige < def.prestige;
        return <button key={o} aria-pressed={b.ornament === o} disabled={b.ornament !== o && (locked || s.gold < def.gold)} onClick={() => act({ type: 'adorn', building: id, ornament: b.ornament === o ? null : o })}>{ORNAMENT[o]}<small>{b.ornament === o ? 'Quitar' : locked ? `Pide ${def.prestige} de prestigio` : `${def.gold.toLocaleString('es')} oro, encanto ${def.charm}`}</small></button>; })}</div>
        {!ROOFS.bare.includes(id) && <div className="roofs" role="group" aria-label="Color del tejado"><span>Tejado ({ROOFS.gold} oro)</span>{Object.entries(ROOFS.colors).map(([k, c]) => <button key={k} title={ROOF[k]} aria-label={ROOF[k]} aria-pressed={b.roof === k} disabled={b.roof !== k && s.gold < ROOFS.gold} style={{ background: `#${c}` }} onClick={() => act({ type: 'paint', building: id, roof: b.roof === k ? null : k })} />)}</div>}</>}
    </details>
  );
}
export const levelName = (n: number) => (n ? `nivel ${n}` : 'sin construir');
export function Works({ s, act, place }: Game) {
  const list = (advanced: boolean) => (
      <div className="grid">{Object.entries(s.buildings).filter(([id]) => !!BUILDINGS[id]!.advanced === advanced).map(([id, b]) => (
        <article key={id} data-id={id} className="tile" data-off={b.level === 0 || undefined}><h3>{BUILDING[id]![0]} <small>{levelName(b.level)}</small></h3><Work s={s} act={act} place={place} id={id} inWorks /></article>))}</div>
  );
  return <><h2>Edificios y obras</h2><p className="note">Cada edificio nuevo se levanta en la parcela que elijas, y quedan {freeSites(s).length} libres. Elige con calma el sitio, porque después no se puede mover.</p><p className="note">La escuela tiene {s.prestige} de prestigio y {charm(s)} de encanto. El prestigio se gana cumpliendo metas y permite poner adornos mejores, sin gastarse. El encanto viene de esos adornos: atrae a más aldeanos y da algo de maná a todos.</p>{list(false)}<h2>Edificios avanzados</h2>{list(true)}</>;
}
