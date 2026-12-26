import { describe, expect, it } from 'vitest';
import { compare } from '../tools/sim/upgrades.ts';
import { B, BUILDINGS, PRODUCTS, UPGRADES } from '../src/engine/data.ts';
import { buildCost, upgradesFor } from '../src/engine/build.ts';

describe('Obras', () => {
  it.each(Object.keys(BUILDINGS))('%s: todos los niveles caben en el almacén y ninguna obra pasa de dos años', (id) => {
    const c = B.capacity, best = (c.materialsBase + 4 * c.materials) * (1 + 4 * c.pocket), plain = c.materialsBase + 4 * c.materials;
    for (let n = 1; n <= BUILDINGS[id]!.max; n++) { const { gold: _, ...mats } = buildCost(id, n), top = Math.max(...Object.values(mats)); expect(top).toBeLessThanOrEqual(n < 3 ? plain : best); expect(BUILDINGS[id]!.days * n).toBeLessThanOrEqual(720); }
  });
});

describe('Equilibrio de las mejoras', () => {
  const pairs = Object.keys(BUILDINGS).filter((b) => upgradesFor(b).length);
  it.each(pairs)('%s: las dos cuestan casi lo mismo y tardan igual', (id) => {
    const [a, b] = upgradesFor(id).map((u) => { const d = UPGRADES[u]!; return { days: d.days, cost: d.gold + Object.entries(d.mats).reduce((t, [p, q]) => t + PRODUCTS[p]!.price * B.market.buy * q, 0) }; }) as [{ days: number; cost: number }, { days: number; cost: number }];
    expect(a.days).toBe(b.days); expect(a.cost / b.cost).toBeGreaterThan(0.95); expect(a.cost / b.cost).toBeLessThan(1.05);
  });
  it.each(pairs)('%s: de media, ninguna vale mucho más que la otra', (id) => {
    const rows = compare(id, 2, id === 'infirmary' ? 3 : 1) /* las muertes van por azar: 120 brotes */, sum = (k: 'a' | 'b') => rows.reduce((t, r) => t + r[k], 0);
    expect(sum('a')).toBeGreaterThan(0); expect(sum('a') / sum('b')).toBeGreaterThan(0.7); expect(sum('a') / sum('b')).toBeLessThan(1.45);
  }, 30000);
});
