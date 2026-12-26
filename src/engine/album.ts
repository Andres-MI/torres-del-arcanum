/** Libro de la escuela (§33): lo que se consigue queda apuntado para siempre, aunque luego se pierda. */
import type { ChronicleEntry, GameState } from '../shared/types.ts';
import { B, BUILDINGS, CREATURES, CROPS, GATHERING, NAMES, RECIPES, REGIONS, SPELLS, SPECIALTIES } from './data.ts';
import { SLOTS, ageOf, dayOf, log } from './core.ts';
import { FEAST_IDS } from './feasts.ts';
import { PLAYER } from './world.ts';

export type Series = 'library' | 'beasts' | 'rare' | 'finds' | 'recipes' | 'works' | 'world' | 'feasts' | 'deeds';
/** Dónde buscar en la crónica quién lo hizo y cuándo. */
type Clue = { key: string; match?: ChronicleEntry['data'] };
type Item = { has: (s: GameState) => boolean; clue?: Clue };
const tally = (key: string, n = 1): Item => ({ has: (s) => (s.tally[key] ?? 0) >= n, ...(n === 1 ? { clue: { key } } : {}) });
const map = <T>(list: T[], id: (x: T) => string, item: (x: T) => Item): Record<string, Item> => Object.fromEntries(list.map((x) => [id(x), item(x)]));
const potions = Object.keys(RECIPES).filter((p) => RECIPES[p]!.task === 'distill');

/** Hitos sueltos de la vida de la escuela. */
const DEEDS: Record<string, Item> = {
  harvest: tally('garden.harvest'), year: { has: (s) => dayOf(s) >= 360 }, decade: { has: (s) => dayOf(s) >= 3600 },
  people10: { has: (s) => s.mages.length >= 10 }, people20: { has: (s) => s.mages.length >= 20 }, people30: { has: (s) => s.mages.length >= 30 },
  level2: { has: (s) => s.schoolLevel >= 2, clue: { key: 'school.up', match: { level: 2 } } }, level3: { has: (s) => s.schoolLevel >= 3, clue: { key: 'school.up', match: { level: 3 } } }, level4: { has: (s) => s.schoolLevel >= 4, clue: { key: 'school.up', match: { level: 4 } } },
  gold: { has: (s) => s.gold >= 50000 }, trades: tally('trade', 25), goals: tally('goal.done', 25), steward: tally('steward.named'),
  promoted: tally('mage.promoted'), enlightened: tally('mage.enlightened'), enlightened5: tally('mage.enlightened', 5),
  master: { has: (s) => s.mages.some((m) => Object.values(m.skills).some((v) => v >= 95)) }, elder: { has: (s) => s.mages.some((m) => ageOf(m, dayOf(s)) >= 80) },
  orders: { has: (s) => Object.keys(SPECIALTIES).every((k) => s.mages.some((m) => m.specialty === k)) },
  magister: { has: (s) => s.offices[s.region]?.holder === PLAYER, clue: { key: 'office.won' } }, successor: tally('archmage.new'),
  original: { has: (s) => s.originals.length > 0 }, exam: tally('trip.exam.yes'), finery: { has: (s) => Object.values(s.buildings).filter((b) => b.level && b.ornament).length >= 10 },
  odd: tally('summon.odd'), mushrooms: tally('mage.poisoned'),
};
export const ALBUM: Record<Series, Record<string, Item>> = {
  library: map(Object.keys(SPELLS).flatMap((spell) => Array.from({ length: SPELLS[spell]!.levels }, (_, i) => ({ spell, level: i + 1 }))), (x) => `${x.spell}:${x.level}`, (x) => ({ has: (s) => s.books.some((b) => b.spell === x.spell && b.level === x.level && b.pages >= b.total), clue: { key: 'book.done', match: x } })),
  beasts: map(Object.keys(CREATURES), (k) => k, (kind) => ({ has: (s) => s.creatures.some((c) => c.kind === kind) })),
  rare: map(Object.keys(CREATURES), (k) => k, (kind) => ({ has: (s) => s.creatures.some((c) => c.kind === kind && c.rare), clue: { key: 'album.rare', match: { rare: kind } } })),
  finds: { ...map(GATHERING, (g) => `find:${g.product}`, (g) => tally(`find.${g.product}`)), ...map(Object.keys(CROPS), (c) => `crop:${c}`, (c) => ({ has: (s) => (s.tally[`crop.${c}`] ?? 0) > 0, clue: { key: 'garden.harvest', match: { product: c } } })) },
  recipes: { ...map(potions, (p) => `made:${p}`, (p) => tally(`make.${p}`)), ...map(potions, (p) => `star:${p}`, (p) => ({ has: (s) => (s.tally[`stars.${p}`] ?? 0) >= 5 })) },
  works: map(Object.keys(BUILDINGS).filter((b) => !BUILDINGS[b]!.initial), (b) => b, (building) => ({ has: (s) => s.buildings[building]!.level > 0, clue: { key: 'building.done', match: { building } } })),
  world: map(Object.keys(REGIONS), (r) => r, (r) => tally(`region.${r}`)),
  feasts: map(FEAST_IDS, (f) => f, (f) => tally(`feast.${f}`)),
  deeds: DEEDS,
};
export const SERIES = Object.keys(ALBUM) as Series[];
export const found = (s: GameState, series: Series): number => Object.keys(ALBUM[series]).filter((id) => s.album.found[`${series}/${id}`]).length;
export const sizeOf = (series: Series): number => Object.keys(ALBUM[series]).length;

/** Apunta lo nuevo. `quiet`: al abrir el libro no se anuncia nada. */
function scan(s: GameState, quiet: boolean): number {
  const a = s.album, c = B.album; let fresh = 0;
  for (const series of SERIES) {
    if (a.done[series] !== undefined) continue;
    let n = 0; const list = Object.entries(ALBUM[series]);
    for (const [id, item] of list) {
      const key = `${series}/${id}`;
      if (a.found[key]) { n++; continue; }
      if (!item.has(s)) continue;
      const e = item.clue && s.chronicle.find((x) => x.key === item.clue!.key && Object.entries(item.clue!.match ?? {}).every(([k, v]) => x.data[k] === v));
      // Al abrir el libro de una partida vieja hay cosas de las que nadie recuerda la fecha.
      const day = e ? Math.floor(e.tick / SLOTS) : quiet && s.tick ? null : dayOf(s);
      a.found[key] = { day, ...(e?.data.name ? { name: String(e.data.name) } : {}) };
      n++; fresh++;
      if (series === 'deeds') { s.prestige += c.deed; if (!quiet) log(s, 2, 'album.deed', { deed: id, prestige: c.deed }); }
    }
    if (!a.half.includes(series) && n * 2 >= list.length) { a.half.push(series); s.prestige += c.half; if (!quiet) log(s, 2, 'album.half', { series, prestige: c.half }); }
    if (n === list.length) { a.done[series] = dayOf(s); s.prestige += c.full; if (!quiet) log(s, 3, 'album.done', { series, prestige: c.full }); }
  }
  return fresh;
}
export const checkAlbum = (s: GameState): void => void scan(s, false);
/** Abre el libro: en una partida nueva, con lo que hay el primer día; en una vieja, con lo que cuentan la crónica y el almacén. */
export function openAlbum(s: GameState): void {
  s.album = { found: {}, half: [], done: {} };
  if (s.tick) for (const e of s.chronicle) {
    if (e.key === 'garden.harvest') s.tally[`crop.${e.data.product}`] ??= 1;
    if (e.key === 'gather.rare') s.tally[`find.${e.data.product}`] ??= 1;
    if (e.key === 'trip.visit' || e.key.startsWith('trip.exam')) { const r = Object.keys(NAMES).find((k) => NAMES[k]!.places.includes(String(e.data.place))); if (r) s.tally[`region.${r}`] ??= 1; }
  }
  for (const p of potions) { const top = Math.max(0, ...(s.store[p] ?? []).map((l) => l.stars)); if (top && s.tally[`make.${p}`]) s.tally[`stars.${p}`] ??= top; }
  const qty = scan(s, true);
  if (s.tick) log(s, 3, 'album.opened', { qty });
}
