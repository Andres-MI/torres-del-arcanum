import type { Game } from '../App.tsx';
import { buildCost } from '../../engine/game.ts';
import { usable, hasBook } from '../../engine/core.ts';
import { BUILDINGS } from '../../engine/data.ts';
import { BUILDING, PRODUCT } from '../es.ts';

/** Estado de un edificio y botón de obra. Se usa en la lista y al tocarlo en el plano. */
export function Work({ s, act, id }: Pick<Game, 's' | 'act'> & { id: string }) {
  const b = s.buildings[id]!, def = BUILDINGS[id]!, to = b.level + 1, max = to > def.max, cost = buildCost(id, Math.min(to, def.max));
  const need = to >= 3 && !hasBook(s, 'architecture', 2) ? 'II' : to >= 2 && !hasBook(s, 'architecture', 1) ? 'I' : '';
  const parts = Object.entries(cost).filter(([, q]) => q > 0), have = (k: string) => (k === 'gold' ? s.gold : usable(s, k));
  return (
    <>
      <p>{BUILDING[id]![1]}</p>
      {b.condition < 100 && <p className="warn">Conservación: {Math.round(b.condition)} %</p>}
      {b.work ? <p className="busy">En obras: {b.work.daysLeft} {b.work.daysLeft === 1 ? 'día' : 'días'}</p> : max ? <p className="note">Nivel máximo</p> : <>
        <p className="cost">{parts.map(([k, q]) => <span key={k} data-short={have(k) < q || undefined}>{q.toLocaleString('es')} {k === 'gold' ? 'oro' : PRODUCT[k]!.toLowerCase()}</span>)}</p>
        {need ? <p className="note">Pide el grimorio Arquitectura arcana {need}.</p> : <button disabled={parts.some(([k, q]) => have(k) < q)} onClick={() => act({ type: 'build', building: id })}>{b.level ? `Ampliar en ${def.days * to} días` : `Construir en ${def.days * to} días`}</button>}</>}
    </>
  );
}
export const levelName = (n: number) => (n ? `nivel ${n}` : 'sin construir');
export function Works({ s, act }: Game) {
  return (
    <><h2>Edificios y obras</h2>
      <div className="grid">{Object.entries(s.buildings).map(([id, b]) => (
        <article key={id} className="tile" data-off={b.level === 0 || undefined}><h3>{BUILDING[id]![0]} <small>{levelName(b.level)}</small></h3><Work s={s} act={act} id={id} /></article>))}</div></>
  );
}
