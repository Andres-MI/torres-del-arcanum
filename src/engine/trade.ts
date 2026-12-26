/** Compra y venta en la ciudad, para el jugador y para el mayordomo. */
import type { GameState } from '../shared/types.ts';
import { PRODUCTS } from './data.ts';
import { add, dayOf, room, take, usable } from './core.ts';
import { buyPrice, sellPrice, taxOf } from './world.ts';

const whole = (p: string, qty: number): boolean => !!PRODUCTS[p] && qty > 0 && Number.isInteger(qty);
export function buy(s: GameState, p: string, qty: number): string | null {
  if (!whole(p, qty)) return 'bad-argument';
  const cost = Math.ceil(buyPrice(s, p) * qty);
  if (s.gold < cost) return 'cannot-afford';
  if (room(s, p) < qty) return 'no-room';
  s.gold -= cost; add(s, p, qty, PRODUCTS[p]!.store === 'cellar' && p !== 'cheese' ? 2 : 0);
  return null;
}
export function sell(s: GameState, p: string, qty: number): string | null {
  if (!whole(p, qty)) return 'bad-argument';
  if (usable(s, p) < qty) return 'not-enough';
  // Se vende primero lo que antes caduca, igual que take().
  const day = dayOf(s); let left = qty, gold = 0;
  for (const l of s.store[p]!.filter((x) => x.ready <= day).sort((a, b) => (a.expires ?? Infinity) - (b.expires ?? Infinity) || a.made - b.made)) {
    const n = Math.min(left, l.qty); gold += n * sellPrice(s, p, l.stars, qty); left -= n;
    if (!left) break;
  }
  take(s, p, qty); s.gold += Math.floor(gold);
  s.glut[p] = (s.glut[p] ?? 0) + PRODUCTS[p]!.price * qty;
  s.offices[s.region]!.treasury += (gold * taxOf(s)) / (1 - taxOf(s));
  return null;
}
