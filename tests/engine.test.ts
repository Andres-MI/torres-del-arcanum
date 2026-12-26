import { describe, expect, it } from 'vitest';
import { advance, apply, buildCost, newGame, pendingTicks, upgrade } from '../src/engine/game.ts';
import { ageOf, add, archmage, beds, dateOf, freeRoom, isLent, moonOf, seasonOf, take, total, usable } from '../src/engine/core.ts';
import { aptitude, factor, knack, own } from '../src/engine/persona.ts';
import { effort, focusFactor, maxHealth, skillFactor } from '../src/engine/mages.ts';
import { dietOf, focusStep, schoolMeditation } from '../src/engine/daily.ts';
import { canCopy, taskError } from '../src/engine/tasks.ts';
import { travelError } from '../src/engine/travel.ts';
import { alerts, forecast } from '../src/engine/forecast.ts';
import { addCreature, daysLeft, isAdult, wear, worth } from '../src/engine/herd.ts';
import { resolve } from '../src/engine/events.ts';
import { booksOf, copyFee, examOdds, holders, hops, offersOf, priceFactor, sellPrice } from '../src/engine/world.ts';
import { computeScore } from '../src/engine/score.ts';
import { B, CREATURES, LOOKS, REGIONS, SITES, SPELLS, TRAITS } from '../src/engine/data.ts';
import type { GameState, Orientation, Task } from '../src/shared/types.ts';

const game = (orientation: Orientation = 'scribes', seed = 1) => newGame({ school: 'Prueba', seed, orientation });
const mage = (s: GameState) => s.mages.find((m) => m.rank === 'mage')!;
const free = (i: number) => SITES.flatMap((p, k) => (p.for ? [] : [k]))[i + 1]!;
const all = (t: Task | null): [typeof t, typeof t, typeof t, typeof t] => [t, t, t, t];
const feed = (s: GameState) => { for (const p of ['bread', 'legume', 'cereal', 'fruit', 'meat', 'vegetable']) { s.store[p] = []; add(s, p, 12); } };

describe('§3 Tiempo', () => {
  it('empieza el 1 de enero de 1150 y un año son 1440 franjas', () => {
    expect(dateOf(0)).toEqual({ year: 1150, month: 1, day: 1, slot: 0 });
    expect(dateOf(1440)).toEqual({ year: 1151, month: 1, day: 1, slot: 0 });
  });
  it('estaciones y luna', () => {
    expect([0, 60, 150, 240, 330].map(seasonOf)).toEqual(['winter', 'spring', 'summer', 'autumn', 'winter']);
    expect([0, 3, 12, 17].map(moonOf)).toEqual(['new', 'waxing', 'full', 'waning']);
  });
  it('cuenta las franjas pendientes en tiempo real', () => {
    expect(pendingTicks(0, 2 * 3600e3)).toBe(4);
    expect(pendingTicks(1000, 0)).toBe(0);
  });
  it('misma semilla, misma partida; y da igual avanzar de golpe o por partes', () => {
    const a = game(), b = game();
    advance(a, 400);
    for (let i = 0; i < 400; i++) advance(b, 1);
    expect(a).toEqual(b);
    expect(game('scribes', 2).mages[0]!.name).not.toBe(undefined);
  });
  it('se guarda y se carga como JSON sin cambiar el resultado', () => {
    const a = game('breeders'); advance(a, 99);
    const b = JSON.parse(JSON.stringify(a)) as GameState;
    advance(a, 300); advance(b, 300);
    expect(b).toEqual(a);
  });
});

describe('§4 Inicio', () => {
  it.each(['scribes', 'herbalists', 'breeders'] as const)('%s: magos, recursos y edificio de su orientación', (o) => {
    const s = game(o);
    expect(s.mages.map((m) => m.rank).sort()).toEqual(['apprentice', 'archmage', 'mage', 'mage', 'mage']);
    expect([s.gold, total(s, 'wood'), total(s, 'crystal')]).toEqual([10000, 1000, 200]);
    expect(s.buildings[{ scribes: 'library', herbalists: 'laboratory', breeders: 'pens' }[o]]!.level).toBe(1);
  });
  it('siempre hay alguien capaz de copiar el nivel I (si no, nadie podría aprender a copiar)', () => {
    for (let seed = 1; seed <= 50; seed++) expect(game('scribes', seed).mages.some((m) => canCopy(m, 1))).toBe(true);
  });
});

describe('§5 Magos', () => {
  it('multiplicadores de habilidad y foco', () => {
    expect(skillFactor(0, 0)).toBeCloseTo(0.3); expect(skillFactor(100, 100)).toBeCloseTo(1.7);
    expect(focusFactor(0)).toBe(0.5); expect(focusFactor(95)).toBeCloseTo(1.45);
  });
  it('§5.3 cambio de foco según las meditaciones', () => {
    expect(focusStep(60, 4)).toBe(65); expect(focusStep(94, 4)).toBe(95); expect(focusStep(97, 4)).toBe(97);
    expect(focusStep(60, 3)).toBe(62); expect(focusStep(60, 2.5)).toBe(58); expect(focusStep(49, 2)).toBe(50);
    expect(focusStep(60, 1)).toBe(57); expect(focusStep(3, 0)).toBe(0);
  });
  it('§5.3 los edificios aportan como mucho 4 meditaciones', () => {
    const s = game(); s.buildings.meditationHall!.level = 40;
    expect(schoolMeditation(s)).toBe(4);
  });
  it('§5.4 la salud máxima baja con la edad', () => {
    const m = mage(game());
    const at = (age: number) => { m.birthDay = -age * 360; return maxHealth(m, 0); };
    expect([40, 41, 51, 61, 71].map(at)).toEqual([100, 90, 80, 65, 50]);
  });
  it('§5.4 sin comida la salud cae y el mago enferma y muere', () => {
    const s = game(), m = mage(s); s.store = {}; s.gold = 0;
    advance(s, 4); expect(m.health).toBeLessThanOrEqual(90);
    advance(s, 4 * 30); expect(s.mages).not.toContain(m); expect(s.graves.length).toBeGreaterThan(0);
  });
  it('§5.4 con salud 20/100 enferma grave, y una poción cura si recupera de sobra', () => {
    const s = game(), m = mage(s); feed(s); m.birthDay = -30 * 360; m.health = 25;
    advance(s, 4); expect(m.illness?.level).toBe('severe');
    s.store.healthPotion = [{ qty: 5, made: 0, ready: 0, expires: null, stars: 2 }];
    for (let i = 0; i < 4; i++) expect(apply(s, { type: 'usePotion', potion: 'healthPotion', mageId: m.id }).ok).toBe(true);
    advance(s, 4); expect(m.illness).toBeNull();
  });
  it('§5.4 un mago crítico al que se le devuelve la salud se salva', () => {
    const s = game(), m = mage(s); feed(s); m.birthDay = -30 * 360; m.health = 100; m.illness = { level: 'critical', days: 9 };
    advance(s, 4); expect(s.mages).toContain(m); expect(m.illness).toBeNull();
  });
  it('§5.5 la dieta sale de la tarea que más franjas ocupa', () => {
    const m = mage(game());
    m.schedule = [{ kind: 'chop' }, { kind: 'copy', arg: 'prime:1' }, { kind: 'copy', arg: 'prime:1' }, null];
    expect(dietOf(m)).toBe('legume');
    m.schedule = [{ kind: 'chop' }, { kind: 'fish' }, null, null];
    expect(dietOf(m)).toBe('meat');
  });
  it('§2 un recluta recibe su figura definitiva con el primer trabajo y conserva los colores', () => {
    const s = game(), m = s.mages.find((x) => x.rank === 'apprentice')!, before = { ...m.look };
    expect(LOOKS.figures[before.figure]!.stage).toBe('recruit');
    advance(s, 4); expect(m.settled).toBe(false);
    apply(s, { type: 'setSchedule', mageIds: [m.id], schedule: [{ kind: 'chop' }, null, null, null] });
    advance(s, 4);
    expect(LOOKS.figures[m.look.figure]!.stage).toBe('settled');
    expect(m.look).toEqual({ ...before, figure: m.look.figure });
  });
  it('§2 la figura respeta sexo y edad', () => {
    for (let seed = 1; seed <= 60; seed++) for (const m of game('scribes', seed).mages) {
      const f = LOOKS.figures[m.look.figure]!, age = ageOf(m, 0);
      expect(f.sex === 'any' || f.sex === m.sex).toBe(true);
      expect(age >= (f.minAge ?? 0) && age <= (f.maxAge ?? 999)).toBe(true);
    }
  });
  it('§18 si muere el Archimago, a los 2 días le sucede quien tenga más Presencia', () => {
    const s = game(), boss = archmage(s)!; boss.health = -50; feed(s);
    advance(s, 4); expect(archmage(s)).toBeUndefined();
    advance(s, 12); expect(archmage(s)).toBeDefined(); expect(archmage(s)!.id).not.toBe(boss.id);
  });
});

describe('§6-§10 Tareas y producción', () => {
  it('talar produce base × habilidad × foco', () => {
    const s = game(), m = mage(s); s.store.wood = [];
    apply(s, { type: 'setSchedule', mageIds: [m.id], schedule: [{ kind: 'chop' }, null, null, null] });
    m.past.traits = [];
    const expected = 8 * effort(m, 'vigor');
    advance(s, 1);
    expect(total(s, 'wood') + s.carry.wood!).toBeCloseTo(expected);
  });
  it('restricciones de rango y edificio', () => {
    const s = game(), app = s.mages.find((m) => m.rank === 'apprentice')!;
    expect(taskError(s, app, { kind: 'copy', arg: 'prime:2' })).toBe('not-for-apprentices');
    expect(taskError(s, archmage(s)!, { kind: 'copy', arg: 'prime:2' })).toBe('archmage-cannot-copy');
    expect(taskError(s, mage(s), { kind: 'grind', arg: 'flour' })).toBe('missing-building');
    expect(taskError(s, mage(s), { kind: 'lead' })).toBe('archmage-only');
  });
  it('sin ingredientes no se fabrica nada ni quedan existencias negativas', () => {
    const s = game(), m = mage(s); s.store.flour = [];
    apply(s, { type: 'setSchedule', mageIds: [m.id], schedule: all({ kind: 'cook', arg: 'bread' }) });
    advance(s, 1); expect(m.done).toEqual([]);
  });
  it('§8.1 copiar gasta material y termina en un grimorio', () => {
    const s = game(), m = mage(s); Object.assign(m.skills, { talent: 100, dexterity: 100 });
    add(s, 'parchment', 40); add(s, 'ink', 40); add(s, 'quill', 40);
    const before = usable(s, 'parchment');
    apply(s, { type: 'setSchedule', mageIds: [m.id], schedule: all({ kind: 'copy', arg: 'growth:1' }) });
    for (let i = 0; i < 40; i++) { feed(s); advance(s, 4); }
    const book = s.books.find((b) => b.spell === 'growth')!;
    expect(book.pages).toBe(250); expect(before - usable(s, 'parchment')).toBeCloseTo(25);
  });
  it('§8.1 no se copia el nivel II sin tener el I', () => {
    const s = game(), m = mage(s); Object.assign(m.skills, { talent: 100, dexterity: 100 });
    apply(s, { type: 'setSchedule', mageIds: [m.id], schedule: all({ kind: 'copy', arg: 'growth:2' }) });
    advance(s, 4); expect(s.books.some((b) => b.spell === 'growth')).toBe(false);
  });
  it('§8.2 una parcela se siembra, crece y se cosecha', () => {
    const s = game('herbalists'), m = mage(s); s.tick = 60 * 4; s.lastEventDay = 1e6;
    apply(s, { type: 'plant', plot: 0, crop: 'vegetable' });
    apply(s, { type: 'setSchedule', mageIds: [m.id], schedule: [{ kind: 'garden' }, { kind: 'garden' }, { kind: 'meditate' }, { kind: 'meditate' }] });
    for (let i = 0; i < 75; i++) { feed(s); advance(s, 4); }
    const harvest = s.chronicle.find((e) => e.key === 'garden.harvest')!;
    expect(harvest.data.qty).toBeGreaterThan(150);
  });
  it('§9 las criaturas sin cuidar mueren a los 3 días; bien cuidadas dan huevos', () => {
    const a = game('breeders'); advance(a, 12); expect(a.creatures).toHaveLength(0);
    const b = game('breeders'); apply(b, { type: 'setSchedule', mageIds: [mage(b).id], schedule: [null, { kind: 'tend' }, null, null] });
    b.store.eggs = []; feed(b); advance(b, 16);
    expect(b.creatures).toHaveLength(8); expect(total(b, 'eggs')).toBeGreaterThan(0);
  });
});

describe('§10.3 Almacén', () => {
  it('se gasta primero lo que antes caduca, y lo caducado desaparece', () => {
    const s = game(); s.store.fish = [{ qty: 5, made: 0, ready: 0, expires: 9, stars: 0 }, { qty: 5, made: 0, ready: 0, expires: 2, stars: 0 }];
    expect(take(s, 'fish', 6)).toBe(true);
    expect(s.store.fish).toMatchObject([{ qty: 4, expires: 9 }]);
    expect(take(s, 'fish', 5)).toBe(false); expect(total(s, 'fish')).toBe(4);
  });
  it('el queso no se puede usar hasta que madura', () => {
    const s = game(); add(s, 'cheese', 3); expect(usable(s, 'cheese')).toBe(0);
    s.tick += 30 * 4; expect(usable(s, 'cheese')).toBe(3);
  });
});

describe('§11-§15 Edificios, mercado y puntos', () => {
  it('la obra cobra, tarda lo indicado y sube el nivel', () => {
    const s = game(); expect(apply(s, { type: 'build', building: 'cellar', site: free(0) }).ok).toBe(true);
    expect(s.gold).toBe(9500); advance(s, 11 * 4); expect(s.buildings.cellar!.level).toBe(0);
    advance(s, 4); expect(s.buildings.cellar!.level).toBe(1);
  });
  it('el nivel 2 pide Arquitectura arcana I y cuesta 2,5 veces más', () => {
    const s = game(); expect(apply(s, { type: 'build', building: 'library' })).toEqual({ ok: false, error: 'needs-architecture-1' });
    expect(buildCost('library', 2).gold).toBe(11250);
  });
  it('comprar cuesta el 130 % y vender da el 60 %', () => {
    const s = game(), g = s.gold, f = priceFactor(s, 'iron'), cost = Math.ceil(78 * f); s.offices[s.region]!.tax = 0;
    apply(s, { type: 'buy', product: 'iron', qty: 10 }); expect(s.gold).toBe(g - cost);
    apply(s, { type: 'sell', product: 'iron', qty: 10 }); expect(s.gold).toBeGreaterThanOrEqual(g - cost + Math.floor(36 * f) - 1); expect(s.gold).toBeLessThanOrEqual(g - cost + 36 * f);
  });
  it.each([-5, 0, 1.5, NaN])('rechaza cantidades inválidas: %s', (qty) => {
    const s = game(), copy = structuredClone(s);
    for (const type of ['buy', 'sell'] as const) expect(apply(s, { type, product: 'wood', qty }).ok).toBe(false);
    expect(s).toEqual(copy);
  });
  it('§15 los puntos salen de grimorios, magos y edificios, nunca del oro', () => {
    const s = game(), p = computeScore(s); s.gold += 1e6; expect(computeScore(s)).toBe(p);
    s.books = []; expect(p - computeScore(s)).toBe(250 * 200 * 1.5);
  });
  it('el dormitorio limita los reclutas', () => { expect(beds(game())).toBe(10); });
});

describe('§11.2 Edificios avanzados y especialistas', () => {
  const ready = (building: string) => {
    const s = game(), m = mage(s); feed(s); s.lastEventDay = 1e6;
    s.buildings[building]!.level = 1; Object.assign(m.skills, { vigor: 70, dexterity: 70, talent: 70, erudition: 70 });
    return { s, m };
  };
  it('piden Arquitectura arcana I ya en el nivel 1', () => {
    const s = game(); s.gold = 1e6;
    expect(apply(s, { type: 'build', building: 'necroTower' })).toEqual({ ok: false, error: 'needs-architecture-1' });
  });
  it('solo trabaja allí su especialista', () => {
    const { s, m } = ready('runeForge'), schedule = all({ kind: 'forge', arg: 'rune' });
    expect(apply(s, { type: 'setSchedule', mageIds: [m.id], schedule })).toEqual({ ok: false, error: 'needs-specialist' });
    const gold = s.gold; expect(apply(s, { type: 'specialize', mageId: m.id, specialty: 'runesmith' }).ok).toBe(true);
    expect(s.gold).toBe(gold - 1000);
    expect(apply(s, { type: 'setSchedule', mageIds: [m.id], schedule }).ok).toBe(true);
    advance(s, 4); expect(total(s, 'rune')).toBeGreaterThan(3);
  });
  it('una sola especialidad, con habilidad y edificio', () => {
    const { s, m } = ready('runeForge');
    expect(apply(s, { type: 'specialize', mageId: m.id, specialty: 'summoner' })).toEqual({ ok: false, error: 'missing-building' });
    m.skills.vigor = 10; expect(apply(s, { type: 'specialize', mageId: m.id, specialty: 'runesmith' })).toEqual({ ok: false, error: 'low-skill' });
    m.skills.vigor = 70; apply(s, { type: 'specialize', mageId: m.id, specialty: 'runesmith' }); s.buildings.observatory!.level = 1;
    expect(apply(s, { type: 'specialize', mageId: m.id, specialty: 'astrologer' })).toEqual({ ok: false, error: 'already-specialist' });
  });
  it('el nigromante necesita difuntos, gasta cristal e inquieta a los demás', () => {
    const { s, m } = ready('necroTower'); m.specialty = 'necromancer'; m.schedule = [{ kind: 'necromancy' }, null, null, null];
    advance(s, 1); expect(m.done).toEqual([]);
    const { s: b, m: n } = ready('necroTower'); n.specialty = 'necromancer'; b.graves.push({ name: 'Anselm', day: 0, age: 70, enlightened: false });
    const other = b.mages.find((x) => x !== n && x.rank === 'mage')!, calm = structuredClone(b), wood = total(b, 'wood');
    n.schedule = [{ kind: 'necromancy' }, null, null, null];
    advance(b, 4); advance(calm, 4);
    expect(total(b, 'wood')).toBeGreaterThan(wood); expect(total(b, 'crystal')).toBe(199);
    expect(other.focus).toBe(calm.mages.find((x) => x.id === other.id)!.focus - 1);
  });
  it('los astros solo se leen de noche y dan maná a la escuela', () => {
    const { s, m } = ready('observatory'); m.specialty = 'astrologer'; m.schedule = all({ kind: 'stargaze' });
    advance(s, 2); expect(m.done).toEqual([]); const before = schoolMeditation(s);
    advance(s, 1); expect(schoolMeditation(s)).toBeCloseTo(before + 0.5);
  });
  it('invocar trae criaturas adultas a cambio de cristal y respeta el sitio', () => {
    const { s, m } = ready('summoningCircle'); s.buildings.pens!.level = 1; m.specialty = 'summoner'; add(s, 'crystal', 300);
    for (let i = 0; i < 20; i++) { s.mages.forEach((x) => { x.health = 90; }); feed(s); m.schedule = all({ kind: 'summon', arg: 'emberHen' }); advance(s, 1); }
    expect(s.creatures.length).toBeGreaterThan(5); expect(s.creatures.length).toBeLessThanOrEqual(20);
  });
  it('una partida guardada antes de existir estos edificios se puede cargar', () => {
    const s = game(); for (const id of ['necroTower', 'observatory', 'summoningCircle', 'runeForge']) delete s.buildings[id];
    advance(upgrade(s), 40); expect(s.buildings.necroTower!.level).toBe(0);
  });
});

describe('§11 Parcelas', () => {
  it('los edificios iniciales tienen su sitio; los demás, el que elija el jugador', () => {
    const s = game(); expect(SITES[s.sites.tower!]!.for).toBe('tower'); expect(s.sites.garden).toBeUndefined(); expect(s.sites.mill).toBeUndefined();
    const before = structuredClone(s);
    expect(apply(s, { type: 'build', building: 'mill' })).toEqual({ ok: false, error: 'needs-site' });
    expect(apply(s, { type: 'build', building: 'mill', site: s.sites.tower! })).toEqual({ ok: false, error: 'site-taken' });
    expect(apply(s, { type: 'build', building: 'mill', site: s.sites.library! })).toEqual({ ok: false, error: 'site-taken' });
    expect(apply(s, { type: 'build', building: 'mill', site: 999 })).toEqual({ ok: false, error: 'site-taken' });
    expect(s).toEqual(before);
    expect(apply(s, { type: 'build', building: 'mill', site: free(5) }).ok).toBe(true); expect(s.sites.mill).toBe(free(5));
  });
  it('una partida antigua recibe parcelas, túnicas y mundo sin repetir sitio', () => {
    const s = game('breeders'); s.buildings.mill!.level = 1;
    for (const k of ['sites', 'rivals', 'offices', 'letters', 'glut'] as const) delete (s as Partial<GameState>)[k];
    for (const m of s.mages) delete (m as Partial<typeof m>).robeUntil;
    upgrade(s); const used = Object.values(s.sites); expect(new Set(used).size).toBe(used.length); expect(s.sites.mill).toBeDefined(); expect(s.rivals).toHaveLength(96);
    expect(upgrade(structuredClone(s))).toEqual(s); advance(s, 40); expect(s.mages[0]!.robeUntil).toBeGreaterThan(0);
  });
});

describe('§16 Rivales y mercado', () => {
  it('8 regiones con 12 escuelas y un Magíster cada una; se llega a pie a cualquiera', () => {
    const s = game(); expect(Object.keys(REGIONS)).toHaveLength(8);
    for (const r in REGIONS) { expect(s.rivals.filter((x) => x.region === r)).toHaveLength(12); expect(s.offices[r]!.holder).toBeGreaterThan(0); for (const q of REGIONS[r]!.near) expect(REGIONS[q]!.near).toContain(r); }
    expect(hops('andalus', 'scandinavia')).toBeGreaterThan(1);
  });
  it.each(Object.keys(REGIONS))('se puede empezar en %s, con nombres y escritura propios', (region) => {
    const s = newGame({ school: 'Prueba', seed: 3, orientation: 'scribes', region }); expect(s.mages[1]!.script).toBe(REGIONS[region]!.script); feed(s); advance(s, 40); expect(s.mages.length).toBeGreaterThan(3);
  });
  it('vender mucho de lo mismo satura la ciudad, y se le pasa', () => {
    const s = game(); s.offices[s.region]!.tax = 0; const p = sellPrice(s, 'wood'); apply(s, { type: 'sell', product: 'wood', qty: 1000 });
    const low = sellPrice(s, 'wood'); expect(low).toBeLessThan(p * 0.9); s.glut.wood! *= 0.1; expect(sellPrice(s, 'wood')).toBeGreaterThan(low);
  });
  it('el trueque mueve existencias de verdad y nunca da dinero de ida y vuelta', () => {
    const s = game(), r = s.rivals.find((x) => x.region === s.region && offersOf(s, x).some((o) => o.side === 'sells'))!, o = offersOf(s, r).find((x) => x.side === 'sells')!, had = total(s, o.product);
    expect(apply(s, { type: 'trade', rival: r.id, product: o.product, side: 'buy', qty: o.qty + 1 }).ok).toBe(false);
    expect(apply(s, { type: 'trade', rival: r.id, product: o.product, side: 'buy', qty: 1 }).ok).toBe(true); expect(total(s, o.product)).toBe(had + 1); expect(r.attitude).toBeGreaterThan(50);
    for (const x of s.rivals) { x.attitude = 100; for (const q of offersOf(s, x)) if (q.side === 'sells') expect(q.price).toBeGreaterThan(sellPrice(s, q.product)); }
  });
});

describe('§12 Viajes y cartas', () => {
  const ready = () => { const s = game(), m = mage(s); s.lastEventDay = 1e6; feed(s); Object.assign(m.skills, { talent: 100, dexterity: 100, erudition: 100 }); for (const p of ['parchment', 'ink', 'quill']) add(s, p, 120); s.gold = 1e5; const r = s.rivals.find((x) => x.region === s.region)!; r.shelf = ['growth', ...r.shelf.filter((k) => k !== 'growth')]; r.attitude = 90; return { s, m, r }; };
  const days = (s: GameState, n: number) => { for (let i = 0; i < n; i++) { feed(s); s.mages.forEach((m) => { m.health = 90; }); advance(s, 4); } };
  it('se pide permiso por carta, se viaja, se copia y se vuelve con el grimorio', () => {
    const { s, m, r } = ready(), book = 'growth:1'; expect(booksOf(r)).toContain(book);
    const plan = { mageId: m.id, rival: r.id, purpose: 'copy' as const, book };
    expect(travelError(s, plan)).toBe('no-permit'); expect(apply(s, { type: 'sendLetter', rival: r.id, kind: 'permit' }).ok).toBe(true);
    expect(apply(s, { type: 'sendLetter', rival: r.id, kind: 'permit' })).toEqual({ ok: false, error: 'letter-pending' });
    days(s, 3); const gold = s.gold, paper = usable(s, 'parchment'), fee = copyFee(r);
    expect(apply(s, { type: 'travel', ...plan }).ok).toBe(true); expect(s.gold).toBe(gold - fee); expect(usable(s, 'parchment')).toBe(paper - 25);
    m.schedule = all({ kind: 'chop' }); days(s, 1); expect(m.done).toEqual([]); expect(m.trip?.phase).toBe('out');
    days(s, 40); expect(m.trip).toBeUndefined(); expect(s.books.find((b) => b.spell === 'growth')!.pages).toBeGreaterThan(150);
  });
  it('con mala fama no hay permiso; una visita mejora el trato', () => {
    const { s, m, r } = ready(); r.attitude = 10; apply(s, { type: 'sendLetter', rival: r.id, kind: 'permit' }); days(s, 3); expect(r.permitUntil).toBe(0);
    const was = r.attitude; apply(s, { type: 'travel', mageId: m.id, rival: r.id, purpose: 'visit' }); days(s, 8); expect(r.attitude).toBeGreaterThan(was + 5); expect(m.trip).toBeUndefined();
  });
  it('los niveles III y IV no se copian en casa si nadie trajo el original', () => {
    const { s, m } = ready(); for (const level of [1, 2]) s.books.push({ spell: 'prime', level, pages: 1, total: 1, condition: 100 });
    m.schedule = all({ kind: 'copy', arg: 'prime:3' }); days(s, 2); expect(s.books.some((b) => b.level === 3)).toBe(false);
  });
});

describe('§18 Magíster', () => {
  const rich = () => { const s = game(); s.lastEventDay = 1e6; for (const m of s.mages) { m.skills.talent = 100; m.enlightened = true; } for (const id of ['prime', 'growth']) s.books.push({ spell: id, level: 4, pages: 40000, total: 40000, condition: 100 }); feed(s); advance(s, 4); return s; };
  it('con puntos y votos se gana el cargo, se fijan impuestos y se pagan obras', () => {
    const s = rich(), o = s.offices[s.region]!; for (const r of s.rivals) r.attitude = 100; o.holder = null; o.election = 3;
    expect(apply(s, { type: 'stand', candidate: true }).ok).toBe(true); feed(s); advance(s, 16);
    expect(o.holder).toBe(0); const p = computeScore(s); o.treasury = 5000; const r = s.rivals.find((x) => x.region === s.region)!;
    expect(apply(s, { type: 'setTax', tax: 16 }).ok).toBe(false); expect(apply(s, { type: 'setTax', tax: 10 }).ok).toBe(true); expect(apply(s, { type: 'grant', rival: r.id }).ok).toBe(true); expect(o.treasury).toBe(3500);
    expect(apply(s, { type: 'resign' }).ok).toBe(true); expect(o.holder).toBeNull(); expect(computeScore(s)).toBe(p - 2_000_000);
  });
  it('una escuela pequeña no se presenta, pero en toda elección sale alguien', () => {
    const s = game(), o = s.offices[s.region]!; o.holder = null; o.election = 2; expect(apply(s, { type: 'stand', candidate: true })).toEqual({ ok: false, error: 'not-candidate' });
    advance(s, 16); expect(o.holder).toBeGreaterThan(0); expect(s.chronicle.some((e) => e.key === 'office.elected')).toBe(true);
  });
  it('si muere nuestro Archimago, el cargo queda vacante', () => { const s = game(), o = s.offices[s.region]!; o.holder = 0; archmage(s)!.health = -50; advance(s, 4); expect(o.holder).toBeNull(); });
});

describe('Aula, túnicas, Cuaresma y criaturas de la fase 2', () => {
  it('con maestro se aprende por encima de 40; sin él, no', () => {
    const run = (teacher: boolean) => { const s = game(), [a, b] = s.mages.filter((m) => m.rank === 'mage') as [ReturnType<typeof mage>, ReturnType<typeof mage>]; s.buildings.classroom!.level = 1; for (const k in a.skills) { a.skills[k as 'vigor'] = 90; b.skills[k as 'vigor'] = 39.99; } b.schedule = all({ kind: 'learn' }); if (teacher) a.schedule = all({ kind: 'teach' }); advance(s, 4); return b.skills.erudition; };
    expect(run(false)).toBe(40); expect(run(true)).toBeGreaterThan(40.05);
  });
  it('en Cuaresma el leñador come pescado sin castigo, y la carne le quita maná', () => {
    expect([54, 55, 94, 95].map(isLent)).toEqual([false, true, true, false]);
    const eat = (food: string) => { const s = game(), m = mage(s); s.tick = 60 * 4; s.lastEventDay = 1e6; s.store = {}; add(s, food, 30); m.health = 80; m.focus = 60; m.schedule = [{ kind: 'chop' }, { kind: 'chop' }, { kind: 'chop' }, null]; advance(s, 4); return m; };
    expect(eat('fish').focus - eat('meat').focus).toBeGreaterThanOrEqual(5); expect(eat('fish').health).toBeGreaterThan(80);
  });
  it('se teje con lana o seda y cada mago estrena túnica cuando se le rompe', () => {
    const s = game(), m = mage(s); s.lastEventDay = 1e6; feed(s); s.buildings.weavery!.level = 1; add(s, 'silk', 20); m.robeUntil = 0; m.schedule = all({ kind: 'weave', arg: 'robe' }); advance(s, 8);
    expect(m.robeUntil).toBeGreaterThan(700); expect(usable(s, 'silk')).toBeLessThan(20);
  });
  it('los grifos viven en la caballeriza y no quitan sitio en el criadero', () => {
    const s = game(); s.gold = 1e5; s.buildings.pens!.level = 1; expect(apply(s, { type: 'buyCreature', kind: 'griffin', sex: 'f' })).toEqual({ ok: false, error: 'no-pen-room' });
    s.buildings.stable!.level = 1; const pens = freeRoom(s, 'emberHen'); for (const sex of ['f', 'm'] as const) expect(apply(s, { type: 'buyCreature', kind: 'griffin', sex }).ok).toBe(true);
    expect(freeRoom(s, 'griffin')).toBe(0); expect(freeRoom(s, 'emberHen')).toBe(pens);
  });
  it('con Salón de aprendices llega uno cada 60 días', () => {
    const s = game(); s.buildings.apprenticeHall!.level = 1; s.lastEventDay = 1e6; for (let i = 0; i < 61; i++) { feed(s); s.mages.forEach((m) => { m.focus = 80; m.health = 90; }); advance(s, 4); }
    expect(s.chronicle.some((e) => e.key === 'apprentice.arrived')).toBe(true);
  });
});

describe('§8 Originales de los niveles III y IV', () => {
  const thirds = Object.keys(SPELLS).filter((id) => SPELLS[id]!.levels >= 3), fourths = Object.keys(SPELLS).filter((id) => SPELLS[id]!.levels >= 4);
  it.each(Object.keys(REGIONS))('en %s hay algunos III, faltan otros y los IV están siempre fuera', (region) => {
    for (const seed of [1, 2, 3]) {
      const s = newGame({ school: 'Prueba', seed, orientation: 'scribes', region }), near = new Set(s.rivals.filter((r) => r.region === region).flatMap(booksOf));
      expect(thirds.filter((id) => near.has(`${id}:3`)).sort()).toEqual([...REGIONS[region]!.thirds].sort());
      for (const id of thirds) expect(holders(s, `${id}:3`).length, id).toBeGreaterThan(0);
      for (const id of fourths) { const h = holders(s, `${id}:4`); expect(h, id).toHaveLength(2); expect(h[0]!.region).not.toBe(h[1]!.region); expect(h.map((r) => r.region)).not.toContain(region); }
    }
  });
  it('los originales siguen existiendo a los 20 años', () => {
    const s = game(); for (let y = 0; y < 20; y++) { s.mages = []; advance(s, 1440); }
    for (const id of fourths) expect(holders(s, `${id}:4`)).toHaveLength(2); for (const id of thirds) expect(holders(s, `${id}:3`).length).toBeGreaterThan(0);
  });
  const event = (kind: string) => { const s = game(); s.books.push({ spell: 'offering', level: 1, pages: 250, total: 250, condition: 100 }); s.event = { kind, expires: 9, mageId: mage(s).id, spell: 'offering' }; return s; };
  it('el librero vende un original de la región que se copia en casa', () => {
    const s = event('bookseller'), m = mage(s); expect(resolve(s, 0)).toBeNull(); expect(s.gold).toBe(10000 - B.events.bookseller); expect(s.originals).toEqual(['offering:3']);
    for (const p of ['parchment', 'ink', 'quill']) add(s, p, 50); s.books.push({ spell: 'offering', level: 2, pages: 500, total: 500, condition: 100 }); Object.assign(m.skills, { talent: 90, dexterity: 90, erudition: 90 });
    feed(s); m.schedule = all({ kind: 'copy', arg: 'offering:3' }); advance(s, 4); expect(s.books.some((b) => b.spell === 'offering' && b.level === 3 && b.pages > 0)).toBe(true);
  });
  it('el baúl a veces trae el original y a veces una trampa', () => {
    let got = 0, hurt = 0; for (let i = 0; i < 60; i++) { const s = event('chest'); s.rng = i * 7919; const h = mage(s).health; resolve(s, 0); got += s.originals.length; hurt += Number(mage(s).health < h); }
    expect(got).toBeGreaterThan(15); expect(got + hurt).toBe(60);
  });
  const master = () => { const s = game(), m = mage(s); s.lastEventDay = 1e6; s.gold = 1e5; s.buildings.warehouse!.level = 4; for (const level of [1, 2, 3]) s.books.push({ spell: 'pocketPens', level, pages: 1, total: 1, condition: 100 }); for (const p of ['parchment', 'ink', 'quill']) add(s, p, 300); const r = holders(s, 'pocketPens:4')[0]!; r.permitUntil = 1e6; r.attitude = 90; return { s, m, r, plan: { mageId: m.id, rival: r.id, purpose: 'copy' as const, book: 'pocketPens:4' } }; };
  it('el IV pide mucha habilidad, amistad y un examen que se puede suspender', () => {
    const { s, m, r, plan } = master(); Object.assign(m.skills, { talent: 74, dexterity: 100, erudition: 60, presence: 10 }); expect(travelError(s, plan)).toBe('low-skill');
    m.skills.talent = 76; r.attitude = 60; expect(travelError(s, plan)).toBe('needs-friends'); r.attitude = 90; expect(travelError(s, plan)).toBeNull();
    const low = examOdds(m); expect(low).toBeLessThan(0.3); expect(examOdds({ ...m, skills: { ...m.skills, talent: 98, erudition: 95 } })).toBeGreaterThan(0.7);
    const run = (rng: number) => { const x = master(); Object.assign(x.m.skills, { talent: 85, dexterity: 100, erudition: 75 }); feed(x.s); const paper = usable(x.s, 'parchment'); expect(apply(x.s, { type: 'travel', ...x.plan }).ok).toBe(true); x.s.rng = rng; for (let i = 0; i < 160; i++) { feed(x.s); x.s.mages.forEach((k) => { k.health = 90; k.illness = null; }); advance(x.s, 4); if (!x.m.trip) break; } return { paper, left: usable(x.s, 'parchment'), book: x.s.books.find((b) => b.level === 4), log: x.s.chronicle.find((e) => e.key.startsWith('trip.exam'))!.key }; };
    const all20 = Array.from({ length: 20 }, (_, i) => run(i * 104729)), pass = all20.filter((x) => x.log.endsWith('yes')), fail = all20.filter((x) => x.log.endsWith('no'));
    expect(pass.length).toBeGreaterThan(2); expect(fail.length).toBeGreaterThan(2);
    for (const x of pass) expect(x.book!.pages).toBeGreaterThan(900); for (const x of fail) { expect(x.book).toBeUndefined(); expect(x.left).toBeGreaterThan(x.paper - 70); }
  });
  it('un IV no se termina en casa', () => {
    const { s, m } = master(); Object.assign(m.skills, { talent: 100, dexterity: 100, erudition: 100 }); s.books.push({ spell: 'pocketPens', level: 4, pages: 500, total: 2000, condition: 100 }); feed(s); m.schedule = all({ kind: 'copy', arg: 'pocketPens:4' }); advance(s, 4);
    expect(s.books.find((b) => b.level === 4)!.pages).toBe(500);
  });
});

describe('§9 Vida de las criaturas', () => {
  /** Días hasta que mueren todas, con un cuidador de esa Maña. */
  const lives = (dex: number, focus: number, slots: number) => {
    const s = game(); s.buildings.pens!.level = 4; s.buildings.hearth!.level = 1; s.creatures = []; for (let i = 0; i < 20; i++) addCreature(s, 'emberHen', 'f', 0);
    let sum = 0;
    while (s.creatures.length && s.tick < 12000) {
      s.event = null; s.lastEventDay = 1e6; s.chronicle = []; feed(s); add(s, 'seeds', 100); const m = s.mages[0]!; s.mages = [m]; Object.assign(m, { health: 90, illness: null, focus }); m.skills.dexterity = dex;
      m.schedule = [slots > 1 ? { kind: 'tend' } : null, { kind: 'tend' }, slots > 2 ? { kind: 'tend' } : null, null]; sum += s.creatures.length; advance(s, 4);
    }
    return sum / 20;
  };
  it('envejecen y mueren, y un buen cuidador les alarga la vida', () => {
    const bad = lives(20, 60, 1), good = lives(85, 95, 3); expect(good).toBeGreaterThan(bad * 2); expect(good).toBeGreaterThan(CREATURES.emberHen!.life); expect(good).toBeLessThan(CREATURES.emberHen!.life * 1.5); expect(wear(1)).toBeLessThan(1); expect(wear(0)).toBeGreaterThan(1);
  }, 20000);
  it('una enferma no produce, empeora sin cuidados y se cura con ungüento', () => {
    const s = game(); s.buildings.pens!.level = 1; s.lastEventDay = 1e6; const c = addCreature(s, 'mossGoat', 'f', -400); c.ill = 0; c.care = 0; c.fedToday = true; feed(s); const milk = total(s, 'milk'); advance(s, 4);
    expect(total(s, 'milk')).toBe(milk); expect(c.health).toBeLessThan(100); expect(worth(s, c)).toBeLessThan(90 * 0.96); add(s, 'beastSalve', 1); s.store.beastSalve![0]!.ready = 0;
    expect(apply(s, { type: 'usePotion', potion: 'beastSalve', creatureId: c.id }).ok).toBe(true); expect(c.ill).toBeUndefined();
  });
  it('los grifos se cuidan aunque no haya criadero', () => { const s = game(); s.buildings.stable!.level = 1; expect(taskError(s, mage(s), { kind: 'tend' })).toBeNull(); });
  it('las de una partida antigua no mueren de golpe', () => {
    const s = game('breeders'); for (const c of s.creatures) { c.born = -9999; for (const k of ['health', 'care', 'touch', 'life', 'worn'] as const) delete (c as Partial<typeof c>)[k]; } delete (s as Partial<GameState>).originals; for (const r of s.rivals) delete (r as Partial<typeof r>).treasure;
    upgrade(s); expect(s.originals).toEqual([]); expect(holders(s, 'prime:4')).toHaveLength(2); for (const c of s.creatures) { expect(daysLeft(c)).toBeGreaterThan(200); expect(isAdult(s, c)).toBe(true); }
  });
});

describe('§23.1 Avisos', () => {
  const now = new Date(2026, 0, 10, 12, 0).getTime();
  it('la previsión acierta y no toca la partida', () => {
    const s = game('breeders'), copy = structuredClone(s), seen = forecast(s, 96); expect(s).toEqual(copy); advance(copy, 96);
    for (const e of seen) expect(copy.chronicle).toContainEqual(e); expect(seen.some((e) => e.key === 'creature.starved')).toBe(true);
  });
  it('como mucho uno al día, de 9 a 22, y lo malo antes de que pase', () => {
    for (let seed = 1; seed < 12; seed++) for (const hour of [1, 8, 12, 21, 23]) {
      const at = new Date(2026, 0, 10, hour).getTime(), s = game('breeders', seed), list = alerts(s, at, at), days = list.map((a) => new Date(a.at).toDateString());
      expect(list.length).toBeGreaterThan(0); expect(new Set(days).size).toBe(days.length);
      for (const a of list) { const d = new Date(a.at); expect(a.at).toBeGreaterThan(at); expect(d.getHours() >= 9 && d.getHours() * 60 + d.getMinutes() <= 22 * 60).toBe(true); }
    }
    const s = game('breeders'), first = alerts(s, now, now)[0]!; expect(first.entry.key).toBe('creature.starved'); expect(first.at).toBeLessThan(now + (first.entry.tick + 1) * 1800e3);
  });
});

describe('§28 Pasado y rasgos', () => {
  const plain = (s: GameState, traits: string[] = []) => { const m = mage(s); m.past.traits = traits; m.past.seen = traits.length; return m; };
  it('cada mago llega con pasado y uno o dos rasgos que no se contradicen, y su carácter no toca el azar de la partida', () => {
    for (let seed = 1; seed < 80; seed++) for (const m of game('scribes', seed).mages) {
      const [a, b] = m.past.traits; expect(TRAITS[a!]).toBeDefined(); expect(m.past.up).not.toBe(m.past.down);
      if (b) { expect(b).not.toBe(a); expect(TRAITS[a!]!.not ?? []).not.toContain(b); expect(TRAITS[b]!.not ?? []).not.toContain(a); }
    }
    const s = game(), rng = s.rng; delete (s.mages[1] as Partial<GameState['mages'][number]>).past; upgrade(s);
    expect(s.rng).toBe(rng); expect(s.mages[1]!.past).toMatchObject({ traits: game().mages[1]!.past.traits });
  });
  it('las incompatibilidades son mutuas', () => { for (const [k, t] of Object.entries(TRAITS)) for (const o of t.not ?? []) expect(TRAITS[o]!.not, `${o} y ${k}`).toContain(k); });
  it('la franja, el invierno y la compañía cambian lo que rinde', () => {
    const s = game(), m = plain(s, ['earlyBird']), other = s.mages.find((x) => x !== m)!; other.past.traits = ['goodFellow'];
    expect(knack(m, 'chop', 0, false, [])).toBeCloseTo(1.15); expect(knack(m, 'chop', 3, false, [])).toBeCloseTo(0.9);
    expect(knack(m, 'chop', 1, false, [other])).toBeCloseTo(1.07);
    m.past.traits = ['loner']; expect(knack(m, 'chop', 1, false, [])).toBeCloseTo(1.12); other.past.traits = []; expect(knack(m, 'chop', 1, false, [other])).toBeCloseTo(0.9);
    m.past.traits = ['chilly']; expect(knack(m, 'chop', 1, true, [])).toBeCloseTo(0.88); expect(knack(m, 'chop', 1, false, [])).toBe(1);
  });
  it('en pantalla no se adelanta un rasgo sin descubrir, pero ya actúa', () => {
    const m = plain(game(), ['curious', 'greenThumb']); m.past.seen = 1;
    expect(own(m, 'garden')).toBeCloseTo(1.25); expect(own(m, 'garden', true)).toBe(1);
  });
  it('el segundo rasgo y lo que aprende deprisa se descubren con el tiempo', () => {
    const s = game(), m = plain(s, ['curious', 'greenThumb']); m.past.seen = 1; m.past.sure = false; s.gold = 1e6;
    for (let d = 0; d < 185; d++) { feed(s); for (const x of s.mages) { x.health = 100; x.illness = null; x.focus = 60; } advance(s, 4); }
    expect(m.past).toMatchObject({ seen: 2, sure: true });
    expect(s.chronicle.some((e) => e.key === 'mage.trait' && e.data.name === m.name)).toBe(true);
  });
  it('el glotón come el doble y el estómago de hierro no enferma por la dieta', () => {
    const eaten = (t: string[]) => { const s = game(); s.mages = [plain(s, t)]; s.store = {}; add(s, 'bread', 50); advance(s, 4); return [50 - total(s, 'bread'), s.mages[0]!.focus] as const; };
    expect(eaten(['glutton'])[0]).toBe(eaten([])[0] * 2);
    const bad = (t: string[]) => { const s = game(); s.tick = 480; const m = plain(s, t); s.mages = [m]; s.store = {}; add(s, 'fish', 9); m.health = 70; advance(s, 4); return m.health; };
    expect(bad(['ironStomach'])).toBeGreaterThan(bad([]));
  });
  it('aprende más deprisa aquello para lo que vale', () => {
    const m = plain(game()); expect(aptitude(m, m.past.up)).toBeGreaterThan(1); expect(aptitude(m, m.past.down)).toBeLessThan(1);
    m.past.traits = ['wanderer']; expect(factor(m, 'travel')).toBe(0.75);
  });
});
