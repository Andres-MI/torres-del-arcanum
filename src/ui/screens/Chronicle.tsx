import type { ChronicleEntry, GameState } from '../../shared/types.ts';
import { dateOf } from '../../engine/core.ts';
import { MONTHS, line, sceneText } from '../es.ts';
import { Figure } from '../sprites/Figure.tsx';
import { Sheet } from '../Sheet.tsx';

/** Una escena, plegada bajo su línea: quien quiera, la abre. */
export function Moment({ e }: { e: ChronicleEntry }) {
  const name = String(e.data.name);
  return e.scene ? <details className="moment"><summary>Leer más</summary><div><Figure look={e.scene.look} label={name} /><div>{sceneText(e.scene, name).map((t) => <p key={t}>{t}</p>)}</div></div></details> : null;
}
/** Lo que se repite igual se cuenta una vez, con la fecha más reciente. */
function merge(list: ChronicleEntry[]): [ChronicleEntry, number][] {
  const seen = new Map<string, [ChronicleEntry, number]>();
  for (const e of list) { const k = e.key + JSON.stringify(e.data), was = seen.get(k); if (was) was[1]++; else seen.set(k, [e, 1]); }
  return [...seen.values()];
}
const Lines = ({ list }: { list: ChronicleEntry[] }) => (
  <ol className="chronicle">{merge(list).map(([e, n], i) => { const d = dateOf(e.tick); return <li key={i} data-weight={e.weight}><time>{d.day} {MONTHS[d.month - 1]!.slice(0, 3)}</time><div><span>{line(e)}{n > 1 && <small> Van {n} veces.</small>}</span><Moment e={e} /></div></li>; })}</ol>
);
export function Chronicle({ s, since, onClose }: { s: GameState; since: number; onClose: () => void }) {
  const fresh = s.chronicle.filter((e) => e.tick >= since).reverse(), list = fresh.length ? fresh : s.chronicle.slice(-40).reverse();
  const main = list.filter((e) => e.weight > 1), minor = list.filter((e) => e.weight === 1);
  return (
    <Sheet long title={fresh.length ? 'Mientras no estabas' : 'Crónica'} onClose={onClose}>
      {main.length ? <Lines list={main} /> : <p>Han sido días tranquilos y no ha pasado nada que merezca apuntarse.</p>}
      {minor.length > 0 && <details><summary>Asuntos menores ({minor.length})</summary><Lines list={minor} /></details>}
      <button className="primary" onClick={onClose}>Ir a la escuela</button>
    </Sheet>
  );
}
