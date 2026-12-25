import { describe, expect, it } from 'vitest';
import { advance, apply, buildCost, newGame, pendingTicks, upgrade } from '../src/engine/game.ts';
import { ageOf, add, archmage, beds, dateOf, moonOf, seasonOf, take, total, usable } from '../src/engine/core.ts';
import { effort, focusFactor, maxHealth, skillFactor } from '../src/engine/mages.ts';
import { dietOf, focusStep, schoolMeditation } from '../src/engine/daily.ts';
import { canCopy, taskError } from '../src/engine/tasks.ts';
import { computeScore } from '../src/engine/score.ts';
import { LOOKS } from '../src/engine/data.ts';
import type { GameState, Orientation, Task } from '../src/shared/types.ts';

const game = (orientation: Orientation = 'scribes', seed = 1) => newGame({ school: 'Prueba', seed, orientation });
const mage = (s: GameState) => s.mages.find((m) => m.rank === 'mage')!;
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
    const s = game(); expect(apply(s, { type: 'build', building: 'cellar' }).ok).toBe(true);
    expect(s.gold).toBe(9500); advance(s, 11 * 4); expect(s.buildings.cellar!.level).toBe(0);
    advance(s, 4); expect(s.buildings.cellar!.level).toBe(1);
  });
  it('el nivel 2 pide Arquitectura arcana I y cuesta 2,5 veces más', () => {
    const s = game(); expect(apply(s, { type: 'build', building: 'library' })).toEqual({ ok: false, error: 'needs-architecture-1' });
    expect(buildCost('library', 2).gold).toBe(11250);
  });
  it('comprar cuesta el 130 % y vender da el 60 %', () => {
    const s = game(), g = s.gold; apply(s, { type: 'buy', product: 'iron', qty: 10 }); expect(s.gold).toBe(g - 78);
    apply(s, { type: 'sell', product: 'iron', qty: 10 }); expect(s.gold).toBe(g - 78 + 36);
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
