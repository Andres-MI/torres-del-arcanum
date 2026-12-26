import { useState } from 'react';
import type { Game } from '../App.tsx';
import { buyPrice, sellPrice } from '../../engine/game.ts';
import { dayOf, frost, isLent, room, total, usable } from '../../engine/core.ts';
import { PRODUCTS } from '../../engine/data.ts';
import { pantry, pantryCost } from '../../engine/trade.ts';
import { FOOD, PRODUCT, STORE } from '../es.ts';

const price = (n: number) => n.toLocaleString('es', { maximumFractionDigits: 1 });
export function Stores({ s, act }: Game) {
  const [qty, setQty] = useState(10), day = dayOf(s), meals = pantry(s), bill = pantryCost(s);
  return (
    <><h2>Almacén y mercado</h2>
      {meals.length > 0 && <section className="larder"><h3>La despensa</h3><p>Cada tarea pide una comida distinta. Quien no la tiene come lo que haya, pero pierde salud cada día y acaba enfermando.</p>
        <ul>{meals.map((x) => <li key={x.diet} className={x.days < 2 ? 'warn' : undefined}><b>{FOOD[x.diet]![0]!.toUpperCase() + FOOD[x.diet]!.slice(1)}</b> para {x.mages.map((n) => n.split(' ')[0]).join(', ')}: {x.days ? `queda para ${x.days} ${x.days === 1 ? 'día' : 'días'}` : 'no queda'}</li>)}</ul>
        <button className="primary" disabled={!bill || s.gold < bill} onClick={() => act({ type: 'provision' })}>{bill ? `Comprar lo que falta por ${price(bill)} de oro` : 'La despensa está completa'}</button>
        <small>Se compra lo que aguanta sin estropearse, como mucho para dos semanas. El pan solo dura cuatro días.{isLent(day) && ' En Cuaresma no se come carne, así que quien tala o pica piedra come legumbre.'}</small></section>}
      <p className="note">Los precios cambian con la estación y con lo que les sobra a las demás escuelas. Si vendes mucho de lo mismo, la ciudad se cansa y paga menos, aunque se le pasa en unos días.{frost(s, 'keep') > 0 && ` Con el frío del invierno la comida fresca aguanta ${frost(s, 'keep') === 2 ? 'el doble' : 'algo más'} y tarda más en caducar.`}{s.offices[s.region]!.holder !== 0 && ` El Magíster se queda el ${s.offices[s.region]!.tax} % de las ventas.`}</p>
      {s.fair && day < s.fair.until && <p className="busy">Hay feria en la ciudad, y durante {s.fair.until - day} días pagan un 50 % más por este producto: {PRODUCT[s.fair.product]!.toLowerCase()}.</p>}
      <div className="row steps" role="group" aria-label="Cantidad por operación">{[1, 10, 100].map((n) => <button key={n} aria-pressed={qty === n} onClick={() => setQty(n)}>De {n} en {n}</button>)}</div>
      {(Object.keys(STORE) as (keyof typeof STORE)[]).map((store) => (
        <section key={store}><h3>{STORE[store]}</h3><ul className="goods">{Object.keys(PRODUCTS).filter((p) => PRODUCTS[p]!.store === store).map((p) => {
          const have = Math.floor(total(s, p)), use = Math.floor(usable(s, p)), next = (s.store[p] ?? []).reduce((t, l) => Math.min(t, l.expires ?? Infinity), Infinity);
          const cost = Math.ceil(buyPrice(s, p) * qty);
          return <li key={p} data-off={!have || undefined}><div><b>{PRODUCT[p]}</b><small>{have.toLocaleString('es')}{use < have && ` (${have - use} madurando)`}{have > 0 && next < Infinity && `, caduca en ${next - day} ${next - day === 1 ? 'día' : 'días'}`}</small></div>
            <button disabled={s.gold < cost || room(s, p) < qty} onClick={() => act({ type: 'buy', product: p, qty })}>Comprar<small>{price(cost)}</small></button>
            <button disabled={use < qty} onClick={() => act({ type: 'sell', product: p, qty })}>Vender<small>{price(Math.floor(sellPrice(s, p, 0, qty) * qty))}</small></button></li>;
        })}</ul></section>))}</>
  );
}
