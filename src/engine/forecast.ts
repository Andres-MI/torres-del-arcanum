/** Qué va a pasar si el jugador no hace nada. El motor es determinista: basta con adelantar una copia de la partida. */
import type { ChronicleEntry, GameState } from '../shared/types.ts';
import { advance } from './game.ts';

/** Importancia de lo que merece un aviso, de más a menos (§23.1). */
const RANK: [RegExp, number][] = [
  [/^mage\.death\.age/, 3], [/^mage\.death/, 6], [/^creature\.starved/, 5], [/^mage\.ill\.critical/, 5], [/^mage\.starving/, 4], [/^creature\.death\.illness/, 4], [/^upkeep\.unpaid/, 4],
  [/^office\.vacant/, 3], [/^building\.(done|improved)/, 3], [/^feast\.open/, 2], [/^goal\.done|^album\.(done|rare)/, 2], [/^trip\.(back|partial|exam)/, 2], [/^book\.done/, 2], [/^apprentice\.arrived|^mage\.arrived/, 1], [/^garden\.ready/, 1],
];
export const weigh = (key: string): number => RANK.find(([r]) => r.test(key))?.[1] ?? 0;
export function forecast(s: GameState, ticks: number): ChronicleEntry[] {
  const copy = structuredClone(s), from = s.tick;
  copy.chronicle = [];
  advance(copy, ticks);
  return copy.chronicle.filter((e) => e.tick >= from && weigh(e.key) > 0);
}

export type Alert = { at: number; entry: ChronicleEntry };
const HOUR = 3600_000, SLOT = HOUR / 2;
/** Como mucho un aviso por día real, el más importante, y siempre entre `from` y `to` horas. Los malos llegan con margen para evitarlos. */
export function alerts(s: GameState, realMs: number, now: number, days = 3, from = 9, to = 22): Alert[] {
  const list = forecast(s, days * 48), out: Alert[] = [], used = new Set<ChronicleEntry>();
  for (let d = 0; d < days; d++) {
    const open = new Date(now); open.setDate(open.getDate() + d); open.setHours(from, 0, 0, 0);
    const shut = new Date(open); shut.setHours(to, 0, 0, 0);
    const start = Math.max(open.getTime(), now + HOUR), end = shut.getTime();
    if (start >= end) continue;
    const next = new Date(open); next.setDate(next.getDate() + 1);
    let best: Alert | undefined, top = 0;
    for (const entry of list) {
      if (used.has(entry)) continue;
      const w = weigh(entry.key), when = realMs + (entry.tick - s.tick + 1) * SLOT, bad = w >= 4;
      // Lo malo se avisa seis horas antes, o la última vez que se pueda si ocurrirá de noche.
      const at = Math.min(end, Math.max(start, bad ? when - 6 * HOUR : when));
      if (bad ? when <= start || when - 6 * HOUR >= next.getTime() : when > end) continue;
      if (w > top) { top = w; best = { at, entry }; }
    }
    if (best) { out.push(best); used.add(best.entry); }
  }
  return out;
}
