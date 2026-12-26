/** Obras, mejoras y adornos de los edificios (§11, §31). */
import type { GameState } from '../shared/types.ts';
import { B, BUILDINGS, ORNAMENTS, ROOFS, UPGRADES } from './data.ts';
import { log, take, usable } from './core.ts';

export function buildCost(id: string, level: number): Record<'gold' | 'wood' | 'stone' | 'iron' | 'crystal', number> {
  // Los materiales crecen menos que el oro: la obra más grande tiene que caber en el almacén.
  const c = BUILDINGS[id]!.cost.map((v, i) => Math.round(v * (i ? B.building.matGrowth : B.building.costGrowth) ** (level - 1)));
  return { gold: c[0]!, wood: c[1]!, stone: c[2]!, iron: c[3]!, crystal: c[4]! };
}
/** Nivel de Arquitectura arcana que pide una obra; los edificios avanzados piden uno más. */
export const bookFor = (id: string, to: number): number => Math.min(2, to - 1 + (BUILDINGS[id]!.advanced ? 1 : 0));
export const needsSite = (s: GameState, id: string): boolean => id !== 'garden' && s.sites[id] === undefined;

export const upgradesFor = (building: string): string[] => Object.keys(UPGRADES).filter((u) => UPGRADES[u]!.building === building);
/** Pone una mejora. Cada edificio tiene sitio para una: la nueva sustituye a la anterior cuando acaba la obra. */
export function improve(s: GameState, building: string, id: string): string | null {
  const b = s.buildings[building], u = UPGRADES[id];
  if (!b || u?.building !== building) return 'bad-argument';
  if (!b.level) return 'missing-building';
  if (b.work) return 'already-building';
  if (b.upgrade === id) return 'have-upgrade';
  if (s.gold < u.gold || Object.entries(u.mats).some(([p, q]) => usable(s, p) < q)) return 'cannot-afford';
  s.gold -= u.gold;
  for (const [p, q] of Object.entries(u.mats)) take(s, p, q);
  b.work = { to: b.level, daysLeft: u.days, upgrade: id };
  return null;
}
export const ornamentsFor = (building: string): string[] => (building === 'garden' ? [] : Object.keys(ORNAMENTS).filter((o) => !ORNAMENTS[o]!.roof || !ROOFS.bare.includes(building)));
export function adorn(s: GameState, building: string, id: string | null): string | null {
  const b = s.buildings[building], o = id === null ? null : ORNAMENTS[id];
  if (!b || o === undefined || (id && !ornamentsFor(building).includes(id))) return 'bad-argument';
  if (!b.level) return 'missing-building';
  if (!o) { delete b.ornament; return null; }
  if (b.ornament === id) return 'have-upgrade';
  if (s.prestige < o.prestige) return 'low-prestige';
  if (s.gold < o.gold) return 'cannot-afford';
  s.gold -= o.gold; b.ornament = id!;
  log(s, 1, 'building.adorned', { building, ornament: id! });
  return null;
}
export function paint(s: GameState, building: string, color: string | null): string | null {
  const b = s.buildings[building];
  if (!b || ROOFS.bare.includes(building) || (color !== null && !ROOFS.colors[color])) return 'bad-argument';
  if (!b.level) return 'missing-building';
  if (color === null) { delete b.roof; return null; }
  if (s.gold < ROOFS.gold) return 'cannot-afford';
  s.gold -= ROOFS.gold; b.roof = color;
  return null;
}
