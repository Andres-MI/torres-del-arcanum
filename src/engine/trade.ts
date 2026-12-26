/** Compra y venta en la ciudad, para el jugador y para el mayordomo. */
import type { GameState } from '../shared/types.ts';
import { B, PRODUCTS } from './data.ts';
import { YEAR, add, dayOf, room, take, usable } from './core.ts';
import { mealOf } from './daily.ts';
import { factor } from './persona.ts';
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

/** Lo que falta en la despensa para que cada uno coma lo que pide su tarea mientras aguante fresco, y para cuántos días hay ya. */
export function pantry(s: GameState): { diet: string; product: string; mages: string[]; days: number; missing: number }[] {
  const eaters: Record<string, { mages: string[]; n: number }> = {};
  for (const m of s.mages) if (!m.trip) { const e = (eaters[mealOf(s, m)] ??= { mages: [], n: 0 }); e.mages.push(m.name); e.n += Math.ceil(factor(m, 'eats', true)); }
  return Object.entries(eaters).map(([diet, { mages, n }]) => {
    const kinds = Object.keys(PRODUCTS).filter((p) => PRODUCTS[p]!.food === diet), product = kinds.reduce((a, b) => (buyPrice(s, b) < buyPrice(s, a) ? b : a)), day = dayOf(s), goal = Math.min(B.larder.days, PRODUCTS[product]!.shelf! - 1);
    // Se come primero lo que antes caduca, y lo que se estropea por el camino no cuenta.
    const lots = kinds.flatMap((p) => s.store[p] ?? []).filter((l) => l.ready <= day).map((l) => ({ qty: l.qty, until: l.expires ?? Infinity })).sort((a, b) => a.until - b.until);
    let days = 0, missing = 0, short = false;
    for (let i = 0; i < goal || (!short && i < YEAR); i++) {
      let left = n;
      for (const l of lots) if (l.until > day + i) { const q = Math.min(left, l.qty); l.qty -= q; left -= q; }
      short ||= left > 1e-6;
      if (!short) days++;
      if (i < goal) missing += left;
    }
    return { diet, product, mages, days, missing: Math.ceil(missing - 1e-6) };
  });
}
export const pantryCost = (s: GameState): number => pantry(s).reduce((t, x) => t + (x.missing ? Math.ceil(buyPrice(s, x.product) * x.missing) : 0), 0);
/** Compra de una vez todo lo que falta, o nada si no llega el oro o el sitio. */
export function provision(s: GameState): string | null {
  const list = pantry(s).filter((x) => x.missing);
  if (s.gold < pantryCost(s)) return 'cannot-afford';
  if (list.reduce((t, x) => t + (PRODUCTS[x.product]!.store === 'kitchen' ? x.missing : 0), 0) > room(s, 'bread') || list.some((x) => room(s, x.product) < x.missing)) return 'no-room';
  for (const x of list) buy(s, x.product, x.missing);
  return null;
}
