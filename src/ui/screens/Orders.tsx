import type { Game } from '../App.tsx';
import type { Trade } from '../../shared/types.ts';
import { levelOf } from '../../engine/core.ts';
import { TASKS } from '../../engine/data.ts';
import { JOBS, TRADES, choices, jobKey } from '../../engine/trades.ts';
import { TRADE, taskName } from '../es.ts';

/** Oficio que se organiza desde cada lugar del plano. */
export const TRADE_AT: Record<string, Trade> = { forest: 'materials', mine: 'materials', kitchen: 'kitchen', mill: 'kitchen', workshop: 'workshop', weavery: 'workshop', laboratory: 'laboratory', library: 'library', summoningCircle: 'ritual' };
type Props = Pick<Game, 's' | 'act'>;
/** Qué se hace en un oficio: lo que más falte o algo fijo, para todos los que trabajen en él. */
export function Order({ s, act, trade }: Props & { trade: Trade }) {
  const list = choices(s, trade);
  if (list.length < 2) return null;
  return <label className="order"><span>{TRADE[trade]!.ask}</span>
    <select value={s.orders[trade] ?? ''} onChange={(e) => act({ type: 'order', trade, job: e.target.value || null })}><option value="">{trade === 'library' ? 'Lo que toque' : 'Lo que más falte'}</option>{list.map((t) => <option key={jobKey(t)} value={jobKey(t)}>{taskName(t)}</option>)}</select></label>;
}
export function Orders({ s, act }: Props) {
  const open = TRADES.filter((t) => t !== 'class' && JOBS[t].some((j) => !TASKS[j.kind].building || levelOf(s, TASKS[j.kind].building!)) && choices(s, t).length > 1), fixed = open.filter((t) => s.orders[t]).length;
  return <details className="orders"><summary>Qué se hace en cada oficio: {fixed ? `${fixed} ${fixed === 1 ? 'fijado' : 'fijados'}` : 'lo que más falte'}</summary>
    <p className="note">Cada mago se ocupa de lo que más falta en su oficio. Si prefieres algo concreto, elígelo aquí y lo harán todos los que trabajen en él. Cuando no se pueda, porque falta material o habilidad, harán otra cosa del mismo oficio.</p>
    <div className="orderlist">{open.map((t) => <Order key={t} s={s} act={act} trade={t} />)}</div></details>;
}
