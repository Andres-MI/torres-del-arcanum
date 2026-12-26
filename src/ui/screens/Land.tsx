import { useState } from 'react';
import type { Game } from '../App.tsx';
import type { Creature, Sex } from '../../shared/types.ts';
import { dayOf, freeRoom, housing, penRoom, seasonOf, usable } from '../../engine/core.ts';
import { CREATURES, CROPS } from '../../engine/data.ts';
import { own } from '../../engine/persona.ts';
import { daysLeft, isAdult, isOld, keeping, worth } from '../../engine/herd.ts';
import { Bar } from '../Bar.tsx';
import { CREATURE, CREATURE_USE, PRODUCT, RARE, SEASON } from '../es.ts';

const span = (d: number) => (d >= 360 ? `${(d / 360).toLocaleString('es', { maximumFractionDigits: 1 })} años` : `${d} días`);
export function Land({ s, act }: Game) {
  const day = dayOf(s), season = seasonOf(day), [doomed, setDoomed] = useState<number | null>(null);
  const keepers = s.mages.filter((m) => !m.trip && m.schedule.some((t) => t?.kind === 'tend')), noon = keepers.some((m) => m.schedule[1]?.kind === 'tend');
  const state = (c: Creature) => [c.rare && RARE[c.kind], c.sex === 'f' ? 'Hembra' : 'Macho', !isAdult(s, c) && 'cría', isOld(c) && 'mayor', c.ill !== undefined && `enferma desde hace ${c.ill + 1} ${c.ill ? 'días' : 'día'}`, c.hungry > 0 && `${c.hungry} ${c.hungry === 1 ? 'día' : 'días'} sin comer`].filter(Boolean).join(', ');
  const phase = { empty: 'Vacía', sowing: 'Sembrando', growing: 'Creciendo', harvest: 'Lista para cosechar' };
  return (
    <><h2>Huerto</h2><p className="note">Elige qué plantar en cada bancal y pon a algún mago con la tarea Huerto, porque hay que sembrar, cuidar y cosechar. Quedan {Math.floor(usable(s, 'seeds'))} semillas. El bosque está al {Math.round(s.forest)} % y se recupera solo si no se le exige demasiado.</p>
      <div className="grid">{s.plots.map((p, i) => (
        <article key={i} className="tile"><h3>Bancal {i + 1} <small>{phase[p.phase]}</small></h3>
          {p.phase === 'empty' ? <label>Plantar<select value={p.crop ?? ''} onChange={(e) => act({ type: 'plant', plot: i, crop: e.target.value || null })}><option value="">Nada</option>{Object.entries(CROPS).map(([c, d]) => <option key={c} value={c}>{PRODUCT[c]} ({d.days} días)</option>)}</select></label>
            : <p>{PRODUCT[p.crop!]}{p.phase === 'growing' && `, día ${p.days} de ${CROPS[p.crop!]!.days}. Cuidada ${p.cared} días`}</p>}
          {p.phase === 'empty' && p.crop && !CROPS[p.crop]!.seasons.includes(season) && <p className="note">Se queda a la espera de la estación, porque se siembra en {CROPS[p.crop]!.seasons.map((x) => SEASON[x as keyof typeof SEASON].toLowerCase()).join(' u ').replace('u verano', 'o verano').replace('u primavera', 'o primavera')}.</p>}
          {p.phase === 'growing' && <button disabled={usable(s, 'growthTonic') < 1} onClick={() => act({ type: 'usePotion', potion: 'growthTonic', plot: i })}>Usar tónico de crecimiento</button>}
        </article>))}</div>
      <h2>Criadero <small>{penRoom(s) - freeRoom(s, 'emberHen')} de {penRoom(s)}</small></h2>
      {!penRoom(s) && !housing(s, 'griffin') ? <p>Para tener criaturas hace falta un criadero, que puedes construir en Obras.</p> : <><p className="note">{keepers.length ? `Las cuida ${keepers.map((m) => `${m.name} (${keeping(m, own(m, 'tend', true)) > 0.75 ? 'muy bien' : keeping(m, own(m, 'tend', true)) > 0.5 ? 'bien' : 'regular'})`).join(', ')}.` : s.creatures.length ? 'Ahora mismo no las cuida nadie, así que alguien debería tener esa tarea.' : 'Todavía no hay ninguna criatura. Puedes comprar una pareja y esperar a que críen.'} {!noon && s.creatures.length > 0 && 'Comen en Cénit, y si nadie las cuida en esa parte del día pasan hambre. '}Viven más y enferman menos cuando las cuida alguien con Maña y buen maná, y mejor aún si les dedica varios ratos al día. Si el criadero está lleno, enferman más.</p><div className="grid">{Object.entries(CREATURES).filter(([k]) => housing(s, k)).map(([kind, d]) => {
        const herd = s.creatures.filter((c) => c.kind === kind), split = s.separated.includes(kind), ill = herd.filter((c) => c.ill !== undefined).length, old = herd.filter(isOld).length, care = herd.reduce((t, c) => t + c.care, 0) / Math.max(1, herd.length);
        return <article key={kind} className="tile"><h3>{CREATURE[kind]} <small>{herd.length}</small></h3>
          <p className="note">{Object.keys(d.feed).length ? `Come ${Object.entries(d.feed).map(([p, q]) => `${q.toLocaleString('es')} de ${PRODUCT[p]!.toLowerCase()}`).join(' y ')} al día.` : 'Se busca la comida por su cuenta.'} {CREATURE_USE[kind]} Vive unos {span(d.life)}.</p>
          {herd.length > 0 && <Bar label="Cuidado" value={care * 100} max={100} />}
          {(ill > 0 || old > 0) && <p className={ill ? 'warn' : 'note'}>{[ill > 0 && `${ill} ${ill === 1 ? 'enferma' : 'enfermas'}`, old > 0 && `${old} ya mayores`].filter(Boolean).join('. ')}.</p>}
          {herd.length > 0 && <details open={herd.length < 5 || undefined}><summary>Ver {herd.length === 1 ? 'la única' : `las ${herd.length}`}</summary><ul className="herd">{[...herd].sort((x, y) => Number(!!y.rare) - Number(!!x.rare) || Number(y.ill !== undefined) - Number(x.ill !== undefined) || y.worn / y.life - x.worn / x.life).map((c) => { const adult = isAdult(s, c); return <li key={c.id} data-rare={c.rare || undefined}><span>{state(c)}<small>Salud {Math.round(c.health)}. Le quedan unos {span(daysLeft(c))}</small></span>
            {(c.hungry > 0 || c.ill !== undefined) && usable(s, 'beastSalve') >= 1 && <button className="quiet" onClick={() => act({ type: 'usePotion', potion: 'beastSalve', creatureId: c.id })}>Dar ungüento</button>}
            <button className="quiet" onClick={() => act({ type: 'sellCreature', id: c.id })}>Vender ({worth(s, c)})</button>{adult && Object.keys(d.slaughter).length > 0 && <button className="quiet" onClick={() => { if (doomed !== c.id) setDoomed(c.id); else { act({ type: 'slaughter', id: c.id }); setDoomed(null); } }}>{doomed === c.id ? '¿Seguro?' : 'Sacrificar'}</button>}</li>; })}</ul></details>}
          <div className="row">{(['f', 'm'] as Sex[]).map((sex) => <button key={sex} disabled={s.gold < d.price || freeRoom(s, kind) < 1} onClick={() => act({ type: 'buyCreature', kind, sex })}>Comprar {sex === 'f' ? 'hembra' : 'macho'} ({d.price})</button>)}</div>
          {herd.length > 1 && d.breed && <label className="check"><input type="checkbox" checked={split} onChange={() => act({ type: 'separate', kind, separated: !split })} />Separar para que no críen</label>}
        </article>; })}</div></>}</>
  );
}
