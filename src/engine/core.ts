/** Azar con semilla, calendario, crónica, almacenes y consultas compartidas por todos los sistemas. */
import type { ChronicleEntry, Favor, GameState, Mage, Moon, Season } from '../shared/types.ts';
import { B, CREATURES, PRODUCTS, REGIONS, SITES, SPELLS, ORNAMENTS, UPGRADES, type Upgrade } from './data.ts';

// --- Azar (mulberry32; el estado vive en la partida) ---
export function random(s: { rng: number }): number {
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = s.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const chance = (s: GameState, p: number): boolean => random(s) < p;
export const int = (s: { rng: number }, lo: number, hi: number): number => lo + Math.floor(random(s) * (hi - lo + 1));
export const pick = <T>(s: { rng: number }, list: readonly T[]): T => list[Math.floor(random(s) * list.length)]!;
export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

// --- Calendario (GDD §3): 4 franjas por día, 30 días por mes, 12 meses por año ---
export const SLOTS = 4, MONTH = 30, YEAR = 360, START_YEAR = 1150;
export const dayOf = (s: GameState): number => Math.floor(s.tick / SLOTS);
export const monthOf = (day: number): number => Math.floor((((day % YEAR) + YEAR) % YEAR) / MONTH);
export const seasonOf = (day: number): Season => {
  const m = monthOf(day);
  return m >= 2 && m <= 4 ? 'spring' : m >= 5 && m <= 7 ? 'summer' : m >= 8 && m <= 10 ? 'autumn' : 'winter';
};
export const moonOf = (day: number): Moon => {
  const d = (day % MONTH) + 1;
  return d <= 3 ? 'new' : d <= 12 ? 'waxing' : d <= 17 ? 'full' : 'waning';
};
export const dateOf = (tick: number) => {
  const day = Math.floor(tick / SLOTS);
  return { year: START_YEAR + Math.floor(day / YEAR), month: monthOf(day) + 1, day: (((day % MONTH) + MONTH) % MONTH) + 1, slot: tick % SLOTS };
};
export const ageOf = (m: Mage, day: number): number => Math.floor((day - m.birthDay) / YEAR);

// --- Crónica (§23.2) ---
export function log(s: GameState, weight: ChronicleEntry['weight'], key: string, data: ChronicleEntry['data'] = {}, scene?: ChronicleEntry['scene']): void {
  s.chronicle.push({ tick: s.tick, key, weight, data, ...(scene ? { scene } : {}) });
  s.tally[key] = (s.tally[key] ?? 0) + 1;
  // Se olvida lo menor y antiguo; los hitos (peso 3) se conservan siempre.
  if (s.chronicle.length > 1200) s.chronicle = s.chronicle.filter((e, i) => e.weight === 3 || i > s.chronicle.length - 800);
}

// --- Consultas ---
export const levelOf = (s: GameState, building: string): number => s.buildings[building]?.level ?? 0;
/** Efecto de la mejora de un edificio, o `none` si no la tiene. */
export const perk = (s: GameState, building: string, effect: keyof Omit<Upgrade, 'building' | 'mats'>, none = 0): number => { const u = s.buildings[building]?.upgrade; return (u && UPGRADES[u]?.[effect]) || none; };
/** Ventaja por tener completa una serie del libro de la escuela, o 0. */
export const boon = (s: GameState, series: keyof typeof B.album.boon): number => (s.album.done[series] === undefined ? 0 : B.album.boon[series]);
/** Lo bueno del invierno donde hace frío: `vigil`, maná de más para quien medita en la Vigilia; `keep`, cada cuántos días la comida no envejece (0, nunca). */
export const frost = (s: GameState, kind: 'vigil' | 'keep'): number => (seasonOf(dayOf(s)) === 'winter' ? B.cold[kind][REGIONS[s.region]!.cold]! : 0);
/** Lo que suma ahora mismo la ventaja pasajera de una fiesta, o 0. */
export const favor = (s: GameState, kind: Favor['kind']): number => (s.favor?.kind === kind && dayOf(s) < s.favor.until ? B.feasts[kind] : 0);
/** Encanto: lo que suman los adornos y las rarezas del criadero. */
export const charm = (s: GameState): number => boon(s, 'rare') + boon(s, 'feasts') + Object.values(s.buildings).reduce((t, b) => t + (b.level && b.ornament ? ORNAMENTS[b.ornament]!.charm : 0), 0);
/** Nivel efectivo de un hechizo: cada grimorio completo cuenta 1, o la mitad si su estado es menor de 50 (§8.1). */
export const spell = (s: GameState, id: string): number =>
  s.books.reduce((t, b) => t + (b.spell === id && b.pages >= b.total ? (b.condition < 50 ? 0.5 : 1) : 0), 0);
export const hasBook = (s: GameState, id: string, level: number): boolean => s.books.some((b) => b.spell === id && b.level === level && b.pages >= b.total);
export const pocket = (s: GameState, target: string): number =>
  1 + B.capacity.pocket * Object.entries(SPELLS).reduce((t, [id, d]) => t + (d.expands === target ? spell(s, id) : 0), 0);
export const beds = (s: GameState): number => Math.floor(levelOf(s, 'dormitory') * (B.capacity.dormitory + perk(s, 'dormitory', 'room')) * pocket(s, 'dormitory'));
export const penRoom = (s: GameState): number => Math.floor(levelOf(s, 'pens') * (B.capacity.pens + perk(s, 'pens', 'room')) * pocket(s, 'pens'));
/** Sitio total y libre para una criatura: los grifos van a la caballeriza y el resto, al criadero. */
export const housing = (s: GameState, kind: string): number => (CREATURES[kind]!.stable ? levelOf(s, 'stable') * B.capacity.stable : penRoom(s));
export const freeRoom = (s: GameState, kind: string): number =>
  housing(s, kind) - s.creatures.reduce((t, c) => t + (!!CREATURES[c.kind]!.stable === !!CREATURES[kind]!.stable ? 1 : 0), 0);
/** Presencia del Archimago con la Sala del consejo y la Carta de la Presencia. */
export const authority = (s: GameState): number => (archmage(s)?.skills.presence ?? 0) + 5 * spell(s, 'presence') + B.world.council * levelOf(s, 'council');
/** Parcelas sin edificio ni reserva. */
export const freeSites = (s: GameState): number[] => { const used = Object.values(s.sites); return SITES.flatMap((p, i) => (p.for || used.includes(i) ? [] : [i])); };
/** Cuaresma: los 40 días antes de Pascua, que se fija el 6 de abril. */
export const EASTER = 95;
export const isLent = (day: number): boolean => { const d = ((day % YEAR) + YEAR) % YEAR; return d >= EASTER - 40 && d < EASTER; };
export const averageFocus = (s: GameState): number => (s.mages.length ? s.mages.reduce((t, m) => t + m.focus, 0) / s.mages.length : 0);
export const archmage = (s: GameState): Mage | undefined => s.mages.find((m) => m.rank === 'archmage');

// --- Almacenes por lotes (§10.3) ---
export const usable = (s: GameState, p: string): number => {
  const day = dayOf(s);
  return (s.store[p] ?? []).reduce((t, l) => t + (l.ready <= day ? l.qty : 0), 0);
};
export const total = (s: GameState, p: string): number => (s.store[p] ?? []).reduce((t, l) => t + l.qty, 0);

/** Los materiales tienen límite por producto; granero, cocina y bodega comparten el suyo. */
export function room(s: GameState, p: string): number {
  const c = B.capacity, kind = PRODUCTS[p]!.store;
  if (kind === 'materials') return Math.max(0, Math.floor((c.materialsBase + c.materials * levelOf(s, 'warehouse')) * pocket(s, 'materials') * perk(s, 'warehouse', 'stock', 1)) - total(s, p));
  const max = kind === 'kitchen' ? c.kitchen * levelOf(s, 'kitchen')
    : kind === 'granary' ? (c.granaryBase + c.granary * levelOf(s, 'granary')) * pocket(s, 'granary')
    : (c.cellarBase + c.cellar * levelOf(s, 'cellar')) * pocket(s, 'cellar');
  let used = 0;
  for (const id in s.store) if (PRODUCTS[id]!.store === kind) used += total(s, id);
  return Math.max(0, Math.floor(max) - used);
}
/** Guarda lo que quepa y devuelve la cantidad guardada. Lo que no cabe se pierde y queda en la crónica. */
export function add(s: GameState, p: string, qty: number, stars = 0): number {
  const def = PRODUCTS[p]!, day = dayOf(s), fit = Math.min(qty, room(s, p));
  if (fit < qty) log(s, 1, 'store.full', { product: p, qty: qty - fit });
  if (fit <= 0) return 0;
  const ready = day + (def.matures ?? 0), food = def.store === 'kitchen' && def.food;
  const shelf = def.shelf === undefined ? null : Math.round(def.shelf * (food ? (1 + 0.25 * spell(s, 'preservation')) * perk(s, 'kitchen', 'shelf', 1) : 1));
  const lots = (s.store[p] ??= []), expires = shelf === null ? null : ready + shelf;
  const same = lots.find((l) => l.expires === expires && l.ready === ready && l.stars === stars);
  if (same) same.qty += fit;
  else lots.push({ qty: fit, made: day, ready, expires, stars });
  return fit;
}
/** Consume primero lo que antes caduca. Devuelve false, sin tocar nada, si no hay suficiente. */
export function take(s: GameState, p: string, qty: number): boolean {
  if (qty <= 0) return true;
  if (usable(s, p) + 1e-9 < qty) return false;
  const day = dayOf(s), lots = s.store[p]!;
  const order = lots.filter((l) => l.ready <= day).sort((a, b) => (a.expires ?? Infinity) - (b.expires ?? Infinity) || a.made - b.made);
  let left = qty;
  for (const l of order) {
    const n = Math.min(l.qty, left);
    l.qty -= n; left -= n;
    if (left <= 1e-9) break;
  }
  s.store[p] = lots.filter((l) => l.qty > 1e-9);
  return true;
}
/** Acumula fracciones y devuelve las unidades enteras completadas (§6). */
export function whole(s: GameState, key: string, amount: number): number {
  const v = (s.carry[key] ?? 0) + amount, n = Math.floor(v + 1e-9);
  s.carry[key] = v - n;
  return n;
}
