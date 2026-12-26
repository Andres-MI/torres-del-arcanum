import type { Game } from '../App.tsx';
import type { Specialty } from '../../shared/types.ts';
import { bookFor, buildCost, needsSite } from '../../engine/game.ts';
import { freeSites, usable, hasBook } from '../../engine/core.ts';
import { BUILDINGS, SPECIALTIES } from '../../engine/data.ts';
import { BUILDING, PRODUCT, ROMAN, SPECIALTY } from '../es.ts';

/** Estado de un edificio y botón de obra. Con `site` se construye ahí; sin él, un edificio nuevo pide elegir parcela en el plano. */
export function Work({ s, act, place, id, site, onDone }: Pick<Game, 's' | 'act' | 'place'> & { id: string; site?: number; onDone?: () => void }) {
  const b = s.buildings[id]!, def = BUILDINGS[id]!, to = b.level + 1, max = to > def.max, cost = buildCost(id, Math.min(to, def.max));
  const book = max ? 0 : bookFor(id, to), need = book && !hasBook(s, 'architecture', book) ? ROMAN[book] : '', job = (Object.keys(SPECIALTIES) as Specialty[]).find((k) => SPECIALTIES[k].building === id);
  const parts = Object.entries(cost).filter(([, q]) => q > 0), have = (k: string) => (k === 'gold' ? s.gold : usable(s, k));
  return (
    <>
      <p>{BUILDING[id]![1]}</p>
      {job && <p className="busy">{s.mages.some((m) => m.specialty === job) ? `Trabaja aquí: ${s.mages.filter((m) => m.specialty === job).map((m) => m.name).join(', ')}.` : `Solo para especialistas: ${SPECIALTY[job][0].toLowerCase()}. Se estudia desde la ficha de un mago.`}</p>}
      {b.condition < 100 && <p className="warn">Conservación: {Math.round(b.condition)} %</p>}
      {b.work ? <p className="busy">En obras: {b.work.daysLeft} {b.work.daysLeft === 1 ? 'día' : 'días'}</p> : max ? <p className="note">Nivel máximo</p> : <>
        <p className="cost">{parts.map(([k, q]) => <span key={k} data-short={have(k) < q || undefined}>{q.toLocaleString('es')} {k === 'gold' ? 'oro' : PRODUCT[k]!.toLowerCase()}</span>)}</p>
        {need ? <p className="note">Pide el grimorio Arquitectura arcana {need}.</p> : <button disabled={parts.some(([k, q]) => have(k) < q)} onClick={() => { if (needsSite(s, id) && site === undefined) place(id); else if (act({ type: 'build', building: id, ...(site === undefined ? {} : { site }) })) onDone?.(); }}>{b.level ? `Ampliar en ${def.days * to} días` : needsSite(s, id) && site === undefined ? `Elegir parcela (${def.days * to} días de obra)` : `Construir en ${def.days * to} días`}</button>}</>}
    </>
  );
}
export const levelName = (n: number) => (n ? `nivel ${n}` : 'sin construir');
export function Works({ s, act, place }: Game) {
  const list = (advanced: boolean) => (
      <div className="grid">{Object.entries(s.buildings).filter(([id]) => !!BUILDINGS[id]!.advanced === advanced).map(([id, b]) => (
        <article key={id} className="tile" data-off={b.level === 0 || undefined}><h3>{BUILDING[id]![0]} <small>{levelName(b.level)}</small></h3><Work s={s} act={act} place={place} id={id} /></article>))}</div>
  );
  return <><h2>Edificios y obras</h2><p className="note">Los edificios nuevos van en la parcela que elijas. Quedan {freeSites(s).length} libres. Una vez puestos no se mueven.</p>{list(false)}<h2>Edificios avanzados</h2>{list(true)}</>;
}
