import type { Game, Tab } from '../App.tsx';
import { progress, swapWait } from '../../engine/goals.ts';
import { SERIES, found, sizeOf } from '../../engine/album.ts';
import { B } from '../../engine/data.ts';
import { TERM, goalText, prizeText } from '../es.ts';

/** Pantalla donde se avanza en cada meta. Las que no están aquí se cumplen en Obras. */
const WHERE: Record<string, Tab> = { tasks: 'mages', make: 'mages', mana: 'mages', healthy: 'mages', skill: 'mages', enlighten: 'mages', people: 'mages', harvest: 'land', herd: 'land', pantry: 'stores', visit: 'world', trade: 'world', friend: 'world', magister: 'world', level: 'world', feast: 'home', copy: 'library', books: 'library', rare: 'library' };

/** Tablero de metas: tres a la vez, sin plazo. */
export function Goals({ s, act, go }: Pick<Game, 's' | 'act' | 'go'>) {
  return (
    <section className="goals"><h2>Metas <small>Prestigio {s.prestige}</small></h2>
      <ul>{s.goals.map((g, t) => {
        const n = progress(s, g), wait = swapWait(s, t);
        return (
          <li key={t}><small>{TERM[t]}</small>
            <button className="goal" onClick={() => go(WHERE[g.id] ?? 'works')}>{goalText(g)}</button>
            {g.target > 1 && <div className="gauge"><i><b style={{ width: `${(n / g.target) * 100}%` }} /></i><span>{Math.floor(n).toLocaleString('es')} de {g.target.toLocaleString('es')}</span></div>}
            <div className="prize"><span>Premio: {B.goals.prestige[t]} de prestigio{g.prize && ` y ${prizeText(g.prize.product, g.prize.qty)}`}</span>
              <button className="quiet" disabled={wait > 0} onClick={() => act({ type: 'swapGoal', term: t })}>{wait ? `Otra en ${wait} ${wait === 1 ? 'día' : 'días'}` : 'Pedir otra'}</button></div></li>); })}</ul>
      <p className="note">Las metas son ideas por si no sabes por dónde seguir. No tienen plazo, y si alguna no te interesa puedes pedir otra.</p>
      <button onClick={() => go('album')}>Libro de la escuela ({SERIES.reduce((t, x) => t + found(s, x), 0)} de {SERIES.reduce((t, x) => t + sizeOf(x), 0)})</button>
    </section>
  );
}
