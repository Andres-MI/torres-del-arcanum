/** Viajes de magos a otras escuelas: ida, estancia y vuelta (§8.1, §12). */
import type { GameState, Mage } from '../shared/types.ts';
import { B, CREATURES, PRODUCTS, REGIONS } from './data.ts';
import { add, boon, chance, clamp, dayOf, hasBook, levelOf, log, take, usable } from './core.ts';
import { factor, own } from './persona.ts';
import { effort, train } from './mages.ts';
import { canCopy, scriptFactor } from './tasks.ts';
import { booksOf, copyFee, daysTo, examOdds, isMaster, mood, rivalOf } from './world.ts';

const MATERIAL = ['parchment', 'ink', 'quill'] as const;
/** Grifos adultos que no están ya de viaje. */
export const freeGriffins = (s: GameState): number =>
  s.creatures.filter((c) => c.kind === 'griffin' && dayOf(s) - c.born >= CREATURES.griffin!.adult).length - s.mages.filter((m) => m.trip?.griffin).length;
export const pagesLeft = (s: GameState, key: string): number => {
  const [id, n] = key.split(':') as [string, string], level = Number(n), b = s.books.find((x) => x.spell === id && x.level === level);
  return B.copy.pages[level - 1]! - (b?.pages ?? 0);
};
/** Material para las páginas que faltan; se carga al salir. */
export const packFor = (s: GameState, key: string): Record<(typeof MATERIAL)[number], number> => {
  const tens = pagesLeft(s, key) / B.copy.perPages;
  return { parchment: Math.ceil(tens * B.copy.parchment), ink: Math.ceil(tens * B.copy.ink), quill: Math.ceil(tens * B.copy.quill) };
};
/** Días de ida de un mago; los andariegos van más deprisa. */
export const tripDays = (s: GameState, m: Mage, region: string, griffin?: boolean, seen = false): number => Math.max(1, Math.round(daysTo(s, region, griffin) * factor(m, 'travel', seen)));
export type Plan = { mageId: number; rival: number; purpose: 'visit' | 'copy'; book?: string; griffin?: boolean };

/** Motivo por el que no puede salir de viaje, o null. */
export function travelError(s: GameState, p: Plan): string | null {
  const m = s.mages.find((x) => x.id === p.mageId), r = rivalOf(s, p.rival);
  if (!m || !r) return 'bad-argument';
  if (m.trip) return 'away';
  if (m.rank !== 'mage') return 'only-mages-travel';
  if (m.illness) return 'ill';
  if (p.griffin && freeGriffins(s) < 1) return 'no-griffin';
  if (p.purpose === 'visit') return null;
  const [id, n] = (p.book ?? '').split(':'), level = Number(n);
  if (!id || !booksOf(r).includes(p.book!)) return 'bad-argument';
  if (r.permitUntil <= dayOf(s)) return 'no-permit';
  if (isMaster(p.book!) && r.attitude < B.travel.masterMood) return 'needs-friends';
  if (!levelOf(s, 'library')) return 'missing-building';
  if (hasBook(s, id, level)) return 'have-book';
  if (s.mages.some((x) => x.trip?.book === p.book)) return 'already-copying';
  if (level > 1 && !hasBook(s, id, level - 1)) return 'needs-previous';
  if (!canCopy(m, level)) return 'low-skill';
  if (!s.books.some((b) => b.spell === id && b.level === level) && s.books.length >= B.capacity.library * levelOf(s, 'library')) return 'no-room';
  if (s.gold < copyFee(r, p.book)) return 'cannot-afford';
  return Object.entries(packFor(s, p.book!)).some(([k, q]) => usable(s, k) < q) ? 'not-enough' : null;
}
export function depart(s: GameState, p: Plan): void {
  const m = s.mages.find((x) => x.id === p.mageId)!, r = rivalOf(s, p.rival)!, days = tripDays(s, m, r.region, p.griffin);
  let rations = 0;
  // Se lleva lo que más abunda, una ración por día de camino.
  for (; rations < days * 2; rations++) {
    const food = Object.keys(PRODUCTS).filter((k) => PRODUCTS[k]!.food && usable(s, k) >= 1).sort((a, b) => usable(s, b) - usable(s, a))[0];
    if (!food) break;
    take(s, food, 1);
  }
  let paper = 0;
  if (p.purpose === 'copy') {
    paper = pagesLeft(s, p.book!); for (const [k, q] of Object.entries(packFor(s, p.book!))) take(s, k, q);
    s.gold -= copyFee(r, p.book); mood(r, 3);
  }
  m.trip = { rival: r.id, purpose: p.purpose, ...(p.book && p.purpose === 'copy' ? { book: p.book } : {}), griffin: !!p.griffin, phase: 'out', daysLeft: days, days, rations, paper, pages: 0 };
  log(s, 2, `trip.out.${p.purpose}`, { name: m.name, rivalKind: r.kind, place: r.place });
}

/** Un día de viaje. Devuelve si ha comido. Se llama en el cierre del día, antes de la salud. */
export function journey(s: GameState, m: Mage): boolean {
  const t = m.trip!, r = rivalOf(s, t.rival), b = B.travel;
  if (t.phase === 'stay' && r) {
    if (t.purpose === 'visit') {
      mood(r, (b.visit + m.skills.presence / 12) * factor(m, 'visit')); m.skills.scripts = clamp(m.skills.scripts + (REGIONS[r.region]!.script === m.script ? 0.5 : 2), 0, 100);
      log(s, 2, 'trip.visit', { name: m.name, rivalKind: r.kind, place: r.place });
      t.phase = 'back'; t.daysLeft = t.days; return true;
    }
    // El nivel IV no se presta a cualquiera: antes hay examen, salvo que ya se tenga una parte copiada.
    if (t.book && isMaster(t.book) && !t.examined) {
      const [spell, n] = t.book.split(':') as [string, string], level = Number(n), data = { name: m.name, spell, level, rivalKind: r.kind, place: r.place };
      t.examined = true;
      if (pagesLeft(s, t.book) >= B.copy.pages[level - 1]! && !chance(s, examOdds(m))) {
        log(s, 3, 'trip.exam.no', data);
        m.skills.erudition = clamp(m.skills.erudition + 1, 0, 100); t.unused = t.paper; t.paper = 0; t.phase = 'back'; t.daysLeft = t.days; return true;
      }
      log(s, 3, 'trip.exam.yes', data);
    }
    const script = scriptFactor(s, m, REGIONS[r.region]!.script);
    for (let i = 0; i < 4 && t.paper > 0; i++) { const n = Math.min(t.paper, B.copy.pagesPerSlot * effort(m, 'talent') * own(m, 'copy') * script * (1 + boon(s, 'library'))); t.paper -= n; t.pages += n; train(m, 'copy', 'talent'); }
    if (t.paper <= 1e-6) { t.phase = 'back'; t.daysLeft = t.days; }
    return true;
  }
  const fed = t.rations > 0;
  if (fed) t.rations--; else m.health -= b.hunger;
  if (chance(s, b.bandits)) { m.health -= b.banditHealth; t.paper *= 1 - b.banditLoss; if (t.phase === 'back') t.pages *= 1 - b.banditLoss; log(s, 2, 'trip.bandits', { name: m.name }); }
  if (--t.daysLeft > 0) return fed;
  if (t.phase === 'out') { t.phase = 'stay'; if (r) s.tally[`region.${r.region}`] = (s.tally[`region.${r.region}`] ?? 0) + 1; return fed; }
  delete m.trip;
  // Suspendió: devuelve al almacén el material sin usar.
  if (t.unused) for (const p of MATERIAL) add(s, p, Math.floor((t.unused / B.copy.perPages) * B.copy[p]));
  if (t.book && t.pages > 0) {
    const [id, n] = t.book.split(':') as [string, string], level = Number(n), full = B.copy.pages[level - 1]!;
    let book = s.books.find((x) => x.spell === id && x.level === level);
    if (!book) { book = { spell: id, level, pages: 0, total: full, condition: 100 }; s.books.push(book); }
    book.pages = Math.min(full, book.pages + t.pages);
    if (full - book.pages < 1e-6) { book.pages = full; log(s, 3, 'book.done', { name: m.name, spell: id, level }); }
    else log(s, 2, 'trip.partial', { name: m.name, spell: id, level, pages: Math.floor(t.pages) });
  } else log(s, 2, 'trip.back', { name: m.name });
  return fed;
}
