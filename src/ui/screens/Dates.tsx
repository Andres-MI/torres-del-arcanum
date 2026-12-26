import { useState } from 'react';
import type { Game } from '../App.tsx';
import { dateOf, dayOf, moonOf } from '../../engine/core.ts';
import { FEASTS, FEAST_IDS, costOf, feastError, nextDay } from '../../engine/feasts.ts';
import { fairWare } from '../../engine/world.ts';
import { FAVOR, FEAST, MONTHS, PRODUCT } from '../es.ts';

/** Cuánto falta, en días de juego y en horas de reloj: un día son dos horas. */
const wait = (days: number) => (days < 1 ? 'hoy' : `en ${days} ${days === 1 ? 'día' : 'días'} (${days * 2 >= 48 ? `${Math.round(days / 12)} días reales` : `${days * 2} horas`})`);
const when = (day: number) => { const d = dateOf(day * 4); return `${d.day} de ${MONTHS[d.month - 1]}`; };

/** Fechas señaladas: la que se acerca, con sus maneras de celebrarla, y el calendario del año. */
export function Dates({ s, act }: Pick<Game, 's' | 'act'>) {
  const [keep, setKeep] = useState(false), day = dayOf(s), f = s.feast, x = f && FEAST[f.id]!;
  const price = (id: string, o: string) => { const c = costOf(s, id, o); return c.length ? `Cuesta ${c.map(([p, n]) => `${n} de ${p === 'gold' ? 'oro' : PRODUCT[p]!.toLowerCase()}`).join(' y ')}.` : 'No cuesta oro ni materiales.'; };
  const choose = (option: string) => { const id = f!.id; if (act({ type: 'celebrate', option }) && keep) act({ type: 'custom', feast: id, option }); setKeep(false); };
  const year = FEAST_IDS.map((id) => ({ id, at: nextDay(id, day) })).sort((a, b) => a.at - b.at);
  const moon = (kind: 'new' | 'full') => { let d = day; while (moonOf(d) !== kind) d++; return d; };
  return (
    <section className="dates">
      {f && x && (f.choice === null ? <div className="event"><h2>{x.title}</h2><p>{x.text.replace('{product}', PRODUCT[fairWare(s, f.day)]!.toLowerCase())}</p><p className="note">Es {wait(f.day - day)}. Lo que cueste se paga al decidirlo, y se celebra cuando llegue el día. Si no te apetece hacer nada, tampoco pasa nada.</p>
        <div className="ways">{Object.entries(x.options).map(([o, [name, gain]]) => { const e = feastError(s, o); return <div key={o}><button disabled={!!e} onClick={() => choose(o)}><b>{name}</b><small>{price(f.id, o)}{e === 'cannot-afford' ? ' Ahora mismo no alcanza.' : ''}</small></button><p className="note">{gain}</p></div>; })}</div>
        <label className="check"><input type="checkbox" checked={keep} onChange={() => setKeep(!keep)} />Hacer lo mismo cada año</label>
        <button className="quiet" onClick={() => choose('none')}>Este año no</button></div>
        : f.choice !== 'none' && <p className="busy">{x.title}, {wait(f.day - day)}. Ya está decidido cómo lo celebraremos: {x.options[f.choice]![0].toLowerCase()}.</p>)}
      {s.favor && day < s.favor.until && <p className="busy">{FAVOR[s.favor.kind]}. {s.favor.until - day === 1 ? 'Queda 1 día' : `Quedan ${s.favor.until - day} días`}.</p>}
      <details><summary>Calendario. Próxima fecha: {FEAST[year[0]!.id]!.title}, {wait(year[0]!.at - day)}</summary>
        <ul className="calendar">{year.map(({ id, at }) => <li key={id}><span><b>{FEAST[id]!.title}</b><small>{when(at)}. {Object.values(FEAST[id]!.options).map(([n]) => n).join(' o ').replace(/ o (.)/, (_, c: string) => ` o ${c.toLowerCase()}`)}</small></span><span><small>{wait(at - day)}</small>
          {s.customs[id] && FEASTS[id] && <button className="quiet" onClick={() => act({ type: 'custom', feast: id, option: null })}>Cada año: {s.customs[id] === 'none' ? 'nada' : FEAST[id]!.options[s.customs[id]]![0].toLowerCase()}. Quitar</button>}</span></li>)}
          <li><span><b>Luna nueva</b><small>Son los días 1 a 3 de cada mes, los únicos en que se encuentra mandrágora en el bosque.</small></span><small>{wait(moon('new') - day)}</small></li>
          <li><span><b>Luna llena</b><small>Son los días 13 a 17 de cada mes, cuando se abre la flor de luna.</small></span><small>{wait(moon('full') - day)}</small></li></ul></details>
    </section>
  );
}
