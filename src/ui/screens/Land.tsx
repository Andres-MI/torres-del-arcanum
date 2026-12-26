import { useState } from 'react';
import type { Game } from '../App.tsx';
import type { Sex } from '../../shared/types.ts';
import { dayOf, freeRoom, housing, penRoom, seasonOf, usable } from '../../engine/core.ts';
import { CREATURES, CROPS } from '../../engine/data.ts';
import { CREATURE, CREATURE_USE, PRODUCT, SEASON } from '../es.ts';

export function Land({ s, act }: Game) {
  const day = dayOf(s), season = seasonOf(day), [doomed, setDoomed] = useState<number | null>(null);
  const phase = { empty: 'Vacía', sowing: 'Sembrando', growing: 'Creciendo', harvest: 'Lista para cosechar' };
  return (
    <><h2>Huerto</h2><p className="note">Bosque al {Math.round(s.forest)} %. Los bancales necesitan magos con la tarea Huerto. Hay {Math.floor(usable(s, 'seeds'))} semillas.</p>
      <div className="grid">{s.plots.map((p, i) => (
        <article key={i} className="tile"><h3>Bancal {i + 1} <small>{phase[p.phase]}</small></h3>
          {p.phase === 'empty' ? <label>Plantar<select value={p.crop ?? ''} onChange={(e) => act({ type: 'plant', plot: i, crop: e.target.value || null })}><option value="">Nada</option>{Object.entries(CROPS).map(([c, d]) => <option key={c} value={c}>{PRODUCT[c]} ({d.days} días)</option>)}</select></label>
            : <p>{PRODUCT[p.crop!]}{p.phase === 'growing' && `, día ${p.days} de ${CROPS[p.crop!]!.days}. Cuidada ${p.cared} días`}</p>}
          {p.phase === 'empty' && p.crop && !CROPS[p.crop]!.seasons.includes(season) && <p className="note">Esperando. Se siembra en {CROPS[p.crop]!.seasons.map((x) => SEASON[x as keyof typeof SEASON].toLowerCase()).join(' u ').replace('u verano', 'o verano').replace('u primavera', 'o primavera')}.</p>}
          {p.phase === 'growing' && <button disabled={usable(s, 'growthTonic') < 1} onClick={() => act({ type: 'usePotion', potion: 'growthTonic', plot: i })}>Usar tónico de crecimiento</button>}
        </article>))}</div>
      <h2>Criadero <small>{penRoom(s) - freeRoom(s, 'emberHen')} de {penRoom(s)}</small></h2>
      {!penRoom(s) && !housing(s, 'griffin') ? <p>Sin criadero no hay criaturas. Se construye en Obras.</p> : <div className="grid">{Object.entries(CREATURES).filter(([k]) => housing(s, k)).map(([kind, d]) => {
        const herd = s.creatures.filter((c) => c.kind === kind), split = s.separated.includes(kind);
        return <article key={kind} className="tile"><h3>{CREATURE[kind]} <small>{herd.length}</small></h3>
          <p className="note">{Object.keys(d.feed).length ? `Come ${Object.entries(d.feed).map(([p, q]) => `${q.toLocaleString('es')} de ${PRODUCT[p]!.toLowerCase()}`).join(' y ')} al día.` : 'Come lo que encuentra. Mejor no mirar.'} {CREATURE_USE[kind]}</p>
          <ul className="herd">{herd.map((c) => { const adult = day - c.born >= d.adult; return <li key={c.id}><span>{c.sex === 'f' ? 'Hembra' : 'Macho'}{!adult && ', cría'}{c.hungry > 0 && `, ${c.hungry} días sin comer`}</span>
            {c.hungry > 0 && usable(s, 'beastSalve') >= 1 && <button className="quiet" onClick={() => act({ type: 'usePotion', potion: 'beastSalve', creatureId: c.id })}>Dar ungüento</button>}
            <button className="quiet" onClick={() => act({ type: 'sellCreature', id: c.id })}>Vender</button>{adult && Object.keys(d.slaughter).length > 0 && <button className="quiet" onClick={() => { if (doomed !== c.id) setDoomed(c.id); else { act({ type: 'slaughter', id: c.id }); setDoomed(null); } }}>{doomed === c.id ? '¿Seguro?' : 'Sacrificar'}</button>}</li>; })}</ul>
          <div className="row">{(['f', 'm'] as Sex[]).map((sex) => <button key={sex} disabled={s.gold < d.price || freeRoom(s, kind) < 1} onClick={() => act({ type: 'buyCreature', kind, sex })}>Comprar {sex === 'f' ? 'hembra' : 'macho'} ({d.price})</button>)}</div>
          {herd.length > 1 && d.breed && <label className="check"><input type="checkbox" checked={split} onChange={() => act({ type: 'separate', kind, separated: !split })} />Separar para que no críen</label>}
        </article>; })}</div>}</>
  );
}
