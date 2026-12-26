import { useState } from 'react';
import type { Game } from '../App.tsx';
import type { Rival } from '../../shared/types.ts';
import { archmage, dayOf, hasBook, room, usable } from '../../engine/core.ts';
import { B, REGIONS } from '../../engine/data.ts';
import { freeGriffins, packFor, travelError, tripDays } from '../../engine/travel.ts';
import { PLAYER, booksOf, canStand, candidates, copyFee, daysTo, examOdds, isMaster, letterCost, letterDays, offersOf, rivalOf, standings } from '../../engine/world.ts';
import { ERROR, PRODUCT, REGION, RIVAL, ROMAN, SCRIPT, SPELL, rivalName, tripLine } from '../es.ts';
import { Bar } from '../Bar.tsx';
import { Sheet } from '../Sheet.tsx';

const num = (n: number) => n.toLocaleString('es', { maximumFractionDigits: 1 });
const days = (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`;
const feels = (a: number) => (a < 25 ? 'Procuran no cruzarse con nosotros.' : a < 40 ? 'Nos saludan si no hay más remedio.' : a < 60 ? 'Nos tratan con corrección.' : a < 80 ? 'Nos tienen aprecio.' : 'Son buenos amigos nuestros.');
export const nameOf = (r: Rival) => rivalName(r.kind, r.place);

export function World({ s, act }: Game) {
  const [region, setRegion] = useState(s.region), [open, setOpen] = useState<number | null>(null);
  const day = dayOf(s), o = s.offices[region]!, home = region === s.region, mine = o.holder === PLAYER, boss = rivalOf(s, o.holder ?? -1), r = rivalOf(s, open ?? -1);
  const list = standings(s, region), names = o.election === null ? [] : candidates(s, region), away = s.mages.filter((m) => m.trip);
  const pending = s.letters.length;
  return (
    <><h2>El mundo</h2>
      {away.length > 0 && <section><h3>De viaje</h3><ul className="herd">{away.map((m) => <li key={m.id}><span><b>{m.name}.</b> {tripLine(s, m.trip!)}</span></li>)}</ul></section>}
      {pending > 0 && <p className="note">{pending === 1 ? 'Hay una carta de camino y pronto tendremos respuesta.' : `Hay ${pending} cartas de camino y pronto tendremos respuesta.`}</p>}
      <label>Región<select value={region} onChange={(e) => setRegion(e.target.value)}>{Object.keys(REGIONS).map((k) => <option key={k} value={k}>{REGION[k]}{k === s.region ? ' (la nuestra)' : `, a ${days(daysTo(s, k))}`}</option>)}</select></label>
      <section><h3>Magíster</h3>
        {o.holder === null ? <p>El Magíster gobierna las escuelas de la región y decide el impuesto. Ahora el cargo está vacante, y se vota en {days(Math.max(0, o.election! - day))}.</p> : <p>{mine ? `El cargo es nuestro y lo lleva ${archmage(s)?.name ?? 'nuestro Archimago'}, así que vendemos sin impuesto.` : `El cargo lo tiene ${boss ? nameOf(boss) : 'otra escuela'}.`} {mine ? 'Las demás escuelas pagan' : home ? 'Las demás escuelas, y nosotros con ellas, pagan' : 'Las demás escuelas pagan'} un {o.tax} % de lo que venden. {mine && `Nuestra popularidad es ${Math.round(o.popularity)} de 99, y en las arcas hay ${num(Math.floor(o.treasury))} de oro.`}</p>}
        {home && mine && <><label>Impuesto de la región<select value={o.tax} onChange={(e) => act({ type: 'setTax', tax: Number(e.target.value) })}>{[...new Set([0, 3, 5, 8, 10, 12, 15, o.tax])].sort((a, b) => a - b).map((t) => <option key={t} value={t}>{t} %</option>)}</select></label>
          <p className="note">Con un impuesto por encima del 5 % la popularidad baja cada mes, y si llega a 0 perderemos el cargo. El oro de las arcas sirve para pagar obras a otras escuelas ({num(B.world.grant)} cada una), y eso se hace desde la ficha de cada escuela.</p><button className="danger" onClick={() => act({ type: 'resign' })}>Renunciar al cargo</button></>}
        {home && o.election !== null && <>
          <p>Se presentan: {names.map((id) => (id === PLAYER ? 'nosotros' : nameOf(rivalOf(s, id)!))).join(', ')}. Votan casi todas las escuelas, menos las que menos puntos tienen, y se fijan en los puntos y en la amistad, con algo de suerte de por medio.</p>
          {canStand(s) ? <button aria-pressed={s.candidate} onClick={() => act({ type: 'stand', candidate: !s.candidate })}>{s.candidate ? 'Retirar la candidatura' : 'Presentar a nuestro Archimago'}</button> : <p className="note">Solo pueden presentarse las primeras escuelas de la región, y nosotros todavía no estamos entre ellas.</p>}
          {!s.candidate && <div className="row">{names.map((id) => <button key={id} aria-pressed={s.ballot === id} onClick={() => act({ type: 'vote', rival: id })}>Votar a {nameOf(rivalOf(s, id)!)}</button>)}</div>}</>}
      </section>
      <section><h3>Escuelas</h3><ol className="notes schools">{list.map(({ id, score }, i) => { const x = rivalOf(s, id); return x
        ? <li key={id}><button onClick={() => setOpen(id)}><b>{i + 1}. {nameOf(x)}</b> <small>{num(Math.round(score / 1000) / 1000)} M de puntos. {feels(x.attitude)}{x.permitUntil > day && ' Nos dejan copiar en su biblioteca.'}</small></button></li>
        : <li key={id} className="us"><b>{i + 1}. {s.school}</b> <small>{num(Math.round(score / 1000) / 1000)} M de puntos</small></li>; })}</ol></section>
      {r && <School s={s} act={act} r={r} onClose={() => setOpen(null)} />}</>
  );
}

function School({ s, act, r, onClose }: Pick<Game, 's' | 'act'> & { r: Rival; onClose: () => void }) {
  const day = dayOf(s), permit = r.permitUntil > day, books = booksOf(r), wanted = books.filter((k) => { const [id, n] = k.split(':') as [string, string]; return !hasBook(s, id, +n); });
  const travellers = s.mages.filter((m) => m.rank === 'mage' && !m.trip), griffins = freeGriffins(s);
  const [who, setWho] = useState(0), [book, setBook] = useState(''), [griffin, setGriffin] = useState(false);
  const mage = travellers.find((m) => m.id === who) ?? travellers[0], pick = wanted.includes(book) ? book : wanted[0];
  const plan = (purpose: 'visit' | 'copy') => ({ mageId: mage?.id ?? -1, rival: r.id, purpose, ...(purpose === 'copy' && pick ? { book: pick } : {}), griffin: griffin && griffins > 0 });
  const letter = s.letters.find((l) => l.rival === r.id), office = s.offices[s.region]!, copyError = !wanted.length ? null : travelError(s, plan('copy')), pack = pick ? packFor(s, pick) : null;
  const write = (kind: 'permit' | 'vote' | 'gift') => act({ type: 'sendLetter', rival: r.id, kind });
  return (
    <Sheet title={nameOf(r)} onClose={onClose}>
      <p>{RIVAL[r.kind][1]} {REGION[r.region]}, escritura {SCRIPT[REGIONS[r.region]!.script]}. {feels(r.attitude)}</p>
      <Bar label="Amistad" value={r.attitude} max={100} />
      {office.holder === PLAYER && r.region === s.region && <button disabled={office.treasury < B.world.grant} onClick={() => act({ type: 'grant', rival: r.id })}>Pagarles una obra con las arcas ({num(B.world.grant)} oro)</button>}
      <h3>Cartas</h3>
      {letter ? <p className="busy">Nuestra carta va de camino, y contestarán en {days(Math.max(0, letter.due - day))}.</p> : <><p className="note">Puedes escribirles para pedir algo o para quedar bien. La respuesta tarda {days(letterDays(s, r.region))}.</p><div className="row">
        <button disabled={permit || s.gold < letterCost('permit')} onClick={() => write('permit')}>{permit ? `Permiso de copia: ${days(r.permitUntil - day)}` : `Pedir permiso de copia (${letterCost('permit')} oro)`}</button>
        <button disabled={s.gold < letterCost('gift')} onClick={() => write('gift')}>Enviar un regalo ({letterCost('gift')} oro)</button>
        {office.election !== null && s.candidate && r.region === s.region && <button disabled={r.promised} onClick={() => write('vote')}>{r.promised ? 'Voto prometido' : `Pedir el voto (${letterCost('vote')} oro)`}</button>}</div>
        {!permit && r.attitude < B.travel.permit && <p className="note">Con la amistad que tenemos ahora dirán que no a un permiso de copia. Hay que llegar a {B.travel.permit}, y para eso ayudan los regalos, los trueques y las visitas.</p>}</>}
      <h3>Enviar a un mago</h3>
      {!mage ? <p className="note">Ahora no hay ningún mago que pueda viajar.</p> : <>
        <p className="note">Se tarda {days(tripDays(s, mage, r.region, griffin && griffins > 0, true))} en ir y lo mismo en volver, y mientras tanto no trabajará en la escuela. La comida del viaje sale de nuestra despensa.</p>
        <label>Quién va<select value={mage.id} onChange={(e) => setWho(Number(e.target.value))}>{travellers.map((m) => <option key={m.id} value={m.id}>{m.name}{m.illness ? ' (enfermo)' : ''}</option>)}</select></label>
        {griffins > 0 && <label className="check"><input type="checkbox" checked={griffin} onChange={() => setGriffin(!griffin)} />En grifo, la mitad de tiempo</label>}
        <button onClick={() => { if (act({ type: 'travel', ...plan('visit') })) onClose(); }}>De visita: mejora la amistad y sus Lenguas</button>
        {wanted.length > 0 ? <><label>Grimorio que copiaría<select value={pick} onChange={(e) => setBook(e.target.value)}>{wanted.map((k) => { const [id, n] = k.split(':') as [string, string]; return <option key={k} value={k}>{SPELL[id]} {ROMAN[+n]}</option>; })}</select></label>
          <p className="cost"><span>{num(copyFee(r, pick))} oro de derechos</span>{pack && Object.entries(pack).map(([k, q]) => <span key={k} data-short={usable(s, k) < q || undefined}>{q} {PRODUCT[k]!.toLowerCase()}</span>)}</p>
          {pick && isMaster(pick) && <p className="note">Un nivel IV solo lo prestan con {B.travel.masterMood} de amistad y después de un examen, en el que cuentan el Don arcano, la Erudición y la Presencia. {mage.name.split(' ')[0]} tiene un {Math.round(examOdds(mage, true) * 100)} % de posibilidades de aprobar. Si suspende volverá sin la copia, y los derechos no se devuelven.</p>}
          <button disabled={!!copyError} onClick={() => { if (act({ type: 'travel', ...plan('copy') })) onClose(); }}>Ir a copiarlo</button>{copyError && <p className="warn">{ERROR[copyError] ?? 'Ahora mismo no puede ir.'}</p>}</> : <p className="note">Todos los grimorios que tienen aquí ya los tenemos nosotros.</p>}</>}
      <h3>Trueque</h3>
      <ul className="goods">{offersOf(s, r).map((x) => { const n = Math.min(10, x.qty), buy = x.side === 'sells', total = buy ? Math.ceil(x.price * n) : Math.floor(x.price * n); return <li key={x.product} className="deal"><div><b>{PRODUCT[x.product]}</b><small>{buy ? `Les sobran ${x.qty}` : `Buscan ${x.qty}. Tenemos ${Math.floor(usable(s, x.product))}`}</small></div>
        <button disabled={buy ? s.gold < total || room(s, x.product) < n : usable(s, x.product) < n} onClick={() => act({ type: 'trade', rival: r.id, product: x.product, side: buy ? 'buy' : 'sell', qty: n })}>{buy ? 'Comprar' : 'Vender'} {n}<small>{num(total)}</small></button></li>; })}</ul>
    </Sheet>
  );
}
