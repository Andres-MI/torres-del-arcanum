import { describe, expect, it } from 'vitest';
import type { GameState } from '../src/shared/types.ts';
import { ALBUM, SERIES, checkAlbum, found, openAlbum, sizeOf, type Series } from '../src/engine/album.ts';
import { B, CREATURES } from '../src/engine/data.ts';
import { boon, charm } from '../src/engine/core.ts';
import { advance, apply, newGame, sellPrice, upgrade } from '../src/engine/game.ts';
import { addCreature, maybeRare, worth } from '../src/engine/herd.ts';
import { schoolMeditation, upkeepOf } from '../src/engine/daily.ts';
import { DEED, RARE, SERIES as NAMES, line } from '../src/ui/es.ts';

const game = (orientation: 'scribes' | 'breeders' = 'scribes') => newGame({ school: 'P', seed: 3, orientation });
const fill = (s: GameState, x: Series) => { for (const id of Object.keys(ALBUM[x])) s.album.found[`${x}/${id}`] = { day: 0 }; checkAlbum(s); };

describe('Libro de la escuela', () => {
  it('empieza con lo que hay el primer día y sin anuncios', () => {
    const s = game(), b = game('breeders');
    expect(s.album.found['library/prime:1']).toEqual({ day: 0 }); expect(s.album.found['works/library']).toBeDefined();
    expect(b.album.found['beasts/emberHen']).toBeDefined(); expect(found(s, 'deeds')).toBe(0); expect(s.chronicle.some((e) => e.key.startsWith('album.'))).toBe(false);
  });
  it('apunta quién y cuándo, y no lo olvida aunque se pierda', () => {
    const s = game(); s.tick = 40; s.books.push({ spell: 'healing', level: 1, pages: 250, total: 250, condition: 100 });
    s.chronicle.push({ tick: 40, key: 'book.done', weight: 3, data: { name: 'Ana de Vic', spell: 'healing', level: 1 } }); checkAlbum(s);
    expect(s.album.found['library/healing:1']).toEqual({ day: 10, name: 'Ana de Vic' });
    s.books = []; checkAlbum(s); expect(s.album.found['library/healing:1']).toBeDefined();
  });
  it('los hitos dan prestigio una sola vez', () => {
    const s = game(), p = s.prestige; s.gold = 60000; checkAlbum(s); expect(s.prestige).toBe(p + B.album.deed);
    checkAlbum(s); s.gold = 0; checkAlbum(s); s.gold = 60000; checkAlbum(s); expect(s.prestige).toBe(p + B.album.deed);
  });
  it('media serie y serie completa se premian una vez y dejan su ventaja', () => {
    for (const x of SERIES) { const s = game(), p = s.prestige; expect(boon(s, x)).toBe(0); const half = s.album.half.includes(x) ? 0 : B.album.half; fill(s, x); expect(boon(s, x), x).toBe(B.album.boon[x]); expect(s.prestige, x).toBe(p + half + B.album.full); fill(s, x); expect(s.prestige).toBe(p + half + B.album.full); expect(found(s, x)).toBe(sizeOf(x)); }
    const s = game(); s.schoolLevel = 2; const was = [charm(s), schoolMeditation(s), upkeepOf(s), sellPrice(s, 'wood')] as const;
    for (const x of ['rare', 'deeds', 'works', 'world'] as const) fill(s, x);
    expect(charm(s)).toBe(was[0] + 4); expect(schoolMeditation(s)).toBeGreaterThan(was[1] + 0.09); expect(upkeepOf(s)).toBeCloseTo(was[2] * 0.9); expect(sellPrice(s, 'wood')).toBeCloseTo(was[3] * 1.02);
  });
  it('las rarezas salen con su probabilidad, más si hay un adulto raro, y sin tocar el azar de la partida', () => {
    const s = game('breeders'), rng = s.rng, n = 4000, rate = (kind: string) => { let r = 0; for (let i = 0; i < n; i++) { const c = { id: 1000 + i, kind, born: 0 } as GameState['creatures'][number]; maybeRare(s, c); if (c.rare) r++; } return r / n; };
    for (const k of ['mossGoat', 'griffin']) { const o = CREATURES[k]!.odds; expect(rate(k)).toBeGreaterThan(o * 0.7); expect(rate(k)).toBeLessThan(o * 1.35); }
    const c = addCreature(s, 'mossGoat', 'f', -400), price = worth(s, c); c.rare = true; expect(worth(s, c)).toBeGreaterThan(price * 2.9);
    s.rng = rng; const at = s.rng; expect(rate('mossGoat')).toBeGreaterThan(0.2); expect(s.rng).toBe(at);
    checkAlbum(s); expect(s.album.found['rare/mossGoat']).toBeDefined();
  });
  it('comprar no da rarezas', () => {
    const s = game('breeders'); s.gold = 1e6; s.buildings.pens!.level = 4;
    for (let i = 0; i < 40; i++) expect(apply(s, { type: 'buyCreature', kind: 'emberHen', sex: 'f' }).ok).toBe(true);
    expect(s.creatures.some((c) => c.rare)).toBe(false);
  });
  it('una partida de antes abre el libro con lo que consta, en una sola entrada', () => {
    const s = game(); advance(s, 4 * 400); s.chronicle.push({ tick: 50, key: 'mage.enlightened', weight: 3, data: { name: 'Pau de Olot' } }); s.tally['mage.enlightened'] = 1; s.gold = 70000;
    delete (s as Partial<GameState>).album; s.chronicle = s.chronicle.filter((e) => !e.key.startsWith('album.')); upgrade(s);
    expect(s.album.found['deeds/enlightened']).toEqual({ day: 12, name: 'Pau de Olot' }); expect(s.album.found['deeds/gold']).toEqual({ day: null });
    expect(s.chronicle.filter((e) => e.key.startsWith('album.')).map((e) => e.key)).toEqual(['album.opened']);
    const once = JSON.stringify(s); upgrade(s); expect(JSON.stringify(s)).toBe(once);
  });
  it('lo recolectado, cosechado y destilado se cuenta al jugar', () => {
    const s = game(), m = s.mages[1]!; s.tick = 4 * 130; m.schedule = [{ kind: 'gather' }, { kind: 'gather' }, { kind: 'gather' }, null]; m.skills.dexterity = 90;
    for (let i = 0; i < 12; i++) { m.health = 100; m.focus = 90; advance(s, 4); }
    expect(found(s, 'finds')).toBeGreaterThan(3);
  });
  it('todo tiene nombre y texto', () => {
    expect(Object.keys(DEED).sort()).toEqual(Object.keys(ALBUM.deeds).sort()); expect(Object.keys(NAMES).sort()).toEqual([...SERIES].sort()); expect(Object.keys(RARE).sort()).toEqual(Object.keys(CREATURES).sort());
    const say = (key: string, data: Record<string, string | number>) => expect(line({ tick: 0, key, weight: 2, data })).not.toMatch(/undefined|[{}]|Alguien/);
    for (const deed of Object.keys(DEED)) say('album.deed', { deed, prestige: 2 });
    for (const series of SERIES) { say('album.half', { series, prestige: 3 }); say('album.done', { series, prestige: 10 }); }
    for (const rare of Object.keys(RARE)) say('album.rare', { rare }); say('album.opened', { qty: 4 });
  });
  it('abrir el libro no cambia nada más que el libro y el prestigio', () => {
    const s = game(), { album: _, prestige: __, tally: t0, ...rest } = structuredClone(s); openAlbum(s); const { album: a, prestige: p, tally, ...now } = s;
    expect(now).toEqual(rest); expect(tally).toEqual(t0); expect(a).toBeDefined(); expect(p).toBeGreaterThanOrEqual(0);
  });
});
