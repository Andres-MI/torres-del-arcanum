/** Puntos y nivel de escuela (§15). */
import type { GameState } from '../shared/types.ts';
import { B, BUILDINGS, CREATURES, ORNAMENTS, PRODUCTS, UPGRADES } from './data.ts';
import { dayOf, log, total } from './core.ts';

export const goldSpent = (id: string, level: number): number => {
  const d = BUILDINGS[id]!;
  let t = 0;
  for (let n = d.initial ? 2 : 1; n <= level; n++) t += d.cost[0]! * B.building.costGrowth ** (n - 1);
  return t;
};
export function computeScore(s: GameState): number {
  const c = B.score, day = dayOf(s);
  let t = 0;
  for (const b of s.books) if (b.pages >= b.total) t += b.total * c.page * b.level * c.functional * (b.condition / 100);
  for (const m of s.mages) t += Object.values(m.skills).reduce((a, b) => a + b, 0) * c.skill + (m.enlightened ? c.enlightened : 0);
  t += s.graves.filter((g) => g.enlightened).length * c.enlightened;
  for (const id in s.buildings) { const b = s.buildings[id]!; t += (goldSpent(id, b.level) + (b.level && b.upgrade ? UPGRADES[b.upgrade]!.gold : 0) + (b.level && b.ornament ? ORNAMENTS[b.ornament]!.gold : 0)) * c.buildingGold; }
  t += s.prestige * c.prestige;
  for (const k of s.creatures) if (day - k.born >= CREATURES[k.kind]!.adult) t += CREATURES[k.kind]!.price * c.creature;
  for (const p in s.store) if (PRODUCTS[p]!.crafted) t += total(s, p) * PRODUCTS[p]!.price * c.crafted;
  for (const id in s.offices) if (s.offices[id]!.holder === 0) t += c.magister;
  return Math.round(t);
}
export function updateScore(s: GameState): void {
  s.score = computeScore(s);
  const level = 1 + B.score.levels.filter((x) => s.score >= x).length;
  if (level !== s.schoolLevel) { log(s, 3, level > s.schoolLevel ? 'school.up' : 'school.down', { level }); s.schoolLevel = level; }
}
