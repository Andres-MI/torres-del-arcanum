import type { ChronicleEntry, GameState } from '../../shared/types.ts';
import { dateOf } from '../../engine/core.ts';
import { MONTHS, line } from '../es.ts';
import { Sheet } from '../Sheet.tsx';

const Lines = ({ list }: { list: ChronicleEntry[] }) => (
  <ol className="chronicle">{list.map((e, i) => { const d = dateOf(e.tick); return <li key={i} data-weight={e.weight}><time>{d.day} {MONTHS[d.month - 1]!.slice(0, 3)}</time><span>{line(e)}</span></li>; })}</ol>
);
export function Chronicle({ s, since, onClose }: { s: GameState; since: number; onClose: () => void }) {
  const fresh = s.chronicle.filter((e) => e.tick >= since).reverse(), list = fresh.length ? fresh : s.chronicle.slice(-40).reverse();
  const main = list.filter((e) => e.weight > 1), minor = list.filter((e) => e.weight === 1);
  return (
    <Sheet title={fresh.length ? 'Mientras no estabas' : 'Crónica'} onClose={onClose}>
      {main.length ? <Lines list={main} /> : <p>Nada digno de tinta.</p>}
      {minor.length > 0 && <details><summary>Asuntos menores ({minor.length})</summary><Lines list={minor} /></details>}
      <button className="primary" onClick={onClose}>Ir a la escuela</button>
    </Sheet>
  );
}
