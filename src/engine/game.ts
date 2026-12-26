/** Entrada del motor: crear partida, avanzar el tiempo y aplicar órdenes del jugador. */
import type { Command, CommandResult, GameState, Mage, Orientation, Skill, Specialty } from '../shared/types.ts';
import { B, BUILDINGS, CREATURES, CROPS, PRODUCTS, SITES, SPECIALTIES } from './data.ts';
import { SLOTS, add, archmage, dayOf, freeRoom, freeSites, hasBook, log, room, take, usable } from './core.ts';
import { remember, tidy } from './persona.ts';
import { createMage, crown, maxHealth } from './mages.ts';
import { runSlot, taskError } from './tasks.ts';
import { closeDay, newPlot } from './daily.ts';
import { resolve } from './events.ts';
import { addCreature, worth } from './herd.ts';
import { depart, travelError } from './travel.ts';
import { PLAYER, buyPrice, canStand, hide, createWorld, dealt, letterCost, letterDays, mood, offersOf, rivalOf, sellPrice, vacate } from './world.ts';
import { adorn, bookFor, buildCost, improve, needsSite, paint } from './build.ts';
import { buy, provision, sell } from './trade.ts';
import { appoint, instruct, release } from './steward.ts';
import { celebrate, setCustom } from './feasts.ts';
import { checkAlbum, openAlbum } from './album.ts';
import { checkGoals, openGoals, swapGoal } from './goals.ts';
import { convert, order } from './trades.ts';
import { ROLES, hire, invite, openSchool } from './recruit.ts';
export { bookFor, buildCost, buyPrice, needsSite, sellPrice };

export type NewGame = { school: string; seed: number; orientation: Orientation; region?: string; /** Empezar con la escuela vacía y elegir a los magos. */ recruit?: boolean };

/** Sitio de un edificio: el suyo si es inicial; si no, el elegido o el primero libre. El huerto está fuera, junto al río. */
function place(s: GameState, id: string, site?: number): void {
  if (s.sites[id] !== undefined || id === 'garden') return;
  const own = SITES.findIndex((p) => p.for === id), at = own >= 0 ? own : site ?? freeSites(s)[0];
  if (at !== undefined) s.sites[id] = at;
}
export function newGame({ school, seed, orientation, region = 'castile-aragon', recruit }: NewGame): GameState {
  const s: GameState = {
    version: 1, seed, rng: seed | 0, tick: 0, nextId: 1, school, region, orientation, gold: B.start.gold,
    mages: [], graves: [], store: {}, carry: {}, buildings: {}, plots: [newPlot()], creatures: [], separated: [], books: [], originals: [],
    forest: 100, villagers: 0, tithePenaltyUntil: 0, guards: B.guards.count,
    event: null, lastEventDay: 0, lastVillageDay: 0, lastRecruitDay: 0, recruitBlockedUntil: 0, successionBy: null,
    sites: {}, rivals: [], offices: {}, letters: [], fair: null, glut: {}, candidate: false, ballot: null, lastApprenticeDay: 0,
    score: 0, schoolLevel: 1, chronicle: [], goals: [], recentGoals: [], goalSwaps: [], prestige: 0, tally: {}, steward: null, seen: 0, orders: {}, guide: [], hiring: null, feast: null, customs: {}, favor: null, album: { found: {}, half: [], done: {} },
  };
  const build = (id: string, level = 1) => { s.buildings[id] = { level, condition: 100, work: null }; if (level) place(s, id); };
  for (const id in BUILDINGS) build(id, BUILDINGS[id]!.initial ? 1 : 0);
  if (!recruit) {
    const boss = createMage(s, 'archmage', true, [45, 59]);
    boss.schedule = [{ kind: 'lead' }, { kind: 'lead' }, { kind: 'meditate' }, { kind: 'meditate' }];
    for (const v of ['talent', 'vigor', undefined] as const) createMage(s, 'mage', true, [20, 45], v);
    createMage(s, 'apprentice', false, [14, 18]);
  }

  for (const p of ['wood', 'stone', 'iron', 'water']) add(s, p, B.start.materials);
  add(s, 'crystal', B.start.crystal);
  // 30 días de comida, repartidos en productos que aguantan más o menos.
  const rations = B.start.foodDays * ROLES;
  add(s, 'cereal', Math.round(rations * 0.4)); add(s, 'legume', Math.round(rations * 0.3)); add(s, 'fruit', Math.round(rations * 0.15)); add(s, 'bread', Math.round(rations * 0.15));

  if (orientation === 'scribes') {
    build('library');
    s.books.push({ spell: 'prime', level: 1, pages: B.copy.pages[0]!, total: B.copy.pages[0]!, condition: 100 });
    add(s, 'parchment', 10); add(s, 'ink', 10); add(s, 'quill', 4);
  } else if (orientation === 'herbalists') {
    build('garden', 2); s.plots.push(newPlot()); build('laboratory');
    add(s, 'seeds', 40);
  } else {
    build('pens');
    const herd = (kind: string, females: number, males: number) => {
      for (let i = 0; i < females + males; i++) addCreature(s, kind, i < females ? 'f' : 'm', -CREATURES[kind]!.adult);
    };
    herd('emberHen', 5, 1); herd('mossGoat', 1, 1);
    add(s, 'seeds', 200); add(s, 'hay', 120);
  }
  createWorld(s);
  if (recruit) invite(s, 0); else openSchool(s);
  return s;
}

/** Avanza `ticks` franjas de 30 minutos. Modifica la partida. */
export function advance(s: GameState, ticks: number): void {
  // Mientras se eligen los magos el tiempo no corre.
  if (s.hiring) return;
  for (let i = 0; i < ticks; i++) {
    runSlot(s);
    if (s.tick % SLOTS === SLOTS - 1) closeDay(s);
    s.tick++;
  }
}
/** Franjas pendientes entre la última simulación y ahora (en milisegundos reales). */
export const pendingTicks = (lastRealMs: number, nowMs: number): number => Math.max(0, Math.floor((nowMs - lastRealMs) / (30 * 60 * 1000)));

/** Motivo por el que no puede estudiar una especialidad, o null. */
export function studyError(s: GameState, m: Mage, k: Specialty): string | null {
  const def = SPECIALTIES[k];
  if (!def) return 'bad-argument';
  if (m.specialty) return 'already-specialist';
  if (m.rank === 'apprentice') return 'not-for-apprentices';
  if (!s.buildings[def.building]?.level) return 'missing-building';
  if (Object.entries(def.needs).some(([q, n]) => m.skills[q as Skill] < n)) return 'low-skill';
  return s.gold < B.advanced.studyGold ? 'cannot-afford' : null;
}
/** Pone al día una partida guardada con una versión anterior. */
export function upgrade(s: GameState): GameState {
  for (const id in BUILDINGS) s.buildings[id] ??= { level: 0, condition: 100, work: null };
  const day = dayOf(s);
  s.sites ??= {};
  for (const id in s.buildings) if (s.buildings[id]!.level || s.buildings[id]!.work) place(s, id);
  for (const m of s.mages) { m.robeUntil ??= day + B.school.robeDays; remember(s, m); }
  tidy(s);
  for (const [id, b] of Object.entries(s.buildings)) if (b.work && !b.work.upgrade) b.work.daysLeft = Math.min(b.work.daysLeft, BUILDINGS[id]!.days * b.work.to);
  if (!s.rivals) {
    Object.assign(s, { rivals: [], offices: {}, letters: [], fair: null, glut: {}, candidate: false, ballot: null, lastApprenticeDay: day });
    createWorld(s);
  }
  s.originals ??= [];
  if (s.rivals.some((r) => !r.treasure)) hide(s);
  s.tally ??= {}; s.prestige ??= 0; s.goalSwaps ??= []; s.recentGoals ??= []; s.steward ??= null; s.seen ??= s.tick;
  if (!s.goals) { s.goals = []; openGoals(s); }
  // Hasta la 0.10 era el número de página de una carta.
  s.guide = typeof s.guide === 'number' ? [] : s.guide ?? null; s.hiring ??= null; convert(s); s.feast ??= null; s.customs ??= {}; s.favor ??= null;
  if (!s.album) openAlbum(s);
  // Las criaturas de antes no tenían edad de morir: ninguna empieza pasada la mitad de su vida.
  for (const c of s.creatures) if (c.life === undefined) { const life = CREATURES[c.kind]!.life; Object.assign(c, { health: 100, care: 0.5, touch: 0, life, worn: Math.min(day - c.born, life / 2) }); }
  return s;
}
const creatureFor = (s: GameState, id: number) => s.creatures.find((c) => c.id === id);

/** Aplica una orden. Si falla, la partida no cambia. */
export function apply(s: GameState, c: Command): CommandResult {
  const error = run(s, c);
  if (!error && !s.hiring) { checkGoals(s); checkAlbum(s); }
  return error ? { ok: false, error } : { ok: true };
}
function run(s: GameState, c: Command): string | null {
  const day = dayOf(s);
  if (s.hiring && c.type !== 'hire' && c.type !== 'guide') return 'hiring';
  switch (c.type) {
    case 'setSchedule': {
      const mages = s.mages.filter((m) => c.mageIds.includes(m.id));
      if (mages.length !== c.mageIds.length || c.schedule.length !== SLOTS) return 'bad-argument';
      for (const m of mages) for (const t of c.schedule) if (t) { const e = taskError(s, m, t); if (e) return e; }
      for (const m of mages) m.schedule = structuredClone(c.schedule);
      release(s, c.mageIds);
      return null;
    }
    case 'build': {
      const def = BUILDINGS[c.building], b = s.buildings[c.building];
      if (!def || !b) return 'bad-argument';
      if (b.work) return 'already-building';
      const to = b.level + 1;
      if (to > def.max) return 'max-level';
      const book = bookFor(c.building, to);
      if (book && !hasBook(s, 'architecture', book)) return `needs-architecture-${book}`;
      const settle = needsSite(s, c.building);
      if (settle && c.site === undefined) return 'needs-site';
      if (settle && !freeSites(s).includes(c.site!)) return 'site-taken';
      const { gold, ...mats } = buildCost(c.building, to);
      if (s.gold < gold || Object.entries(mats).some(([p, q]) => usable(s, p) < q)) return 'cannot-afford';
      if (settle) place(s, c.building, c.site);
      s.gold -= gold;
      for (const [p, q] of Object.entries(mats)) take(s, p, q);
      b.work = { to, daysLeft: def.days * to };
      return null;
    }
    case 'plant': {
      const p = s.plots[c.plot];
      if (!p || (c.crop !== null && !CROPS[c.crop])) return 'bad-argument';
      if (p.phase !== 'empty') return 'plot-busy';
      p.crop = c.crop;
      return null;
    }
    case 'buy': return buy(s, c.product, c.qty);
    case 'sell': return sell(s, c.product, c.qty);
    case 'buyCreature': {
      const def = CREATURES[c.kind];
      if (!def || (c.sex !== 'm' && c.sex !== 'f')) return 'bad-argument';
      if (freeRoom(s, c.kind) < 1) return 'no-pen-room';
      if (s.gold < def.price) return 'cannot-afford';
      s.gold -= def.price;
      addCreature(s, c.kind, c.sex, day - def.adult);
      return null;
    }
    case 'sellCreature': case 'slaughter': {
      const k = creatureFor(s, c.id);
      if (!k) return 'bad-argument';
      const def = CREATURES[k.kind]!, adult = day - k.born >= def.adult;
      if (c.type === 'slaughter' && !adult) return 'too-young';
      s.creatures.splice(s.creatures.indexOf(k), 1);
      if (c.type === 'slaughter') for (const [p, q] of Object.entries(def.slaughter)) add(s, p, q);
      else s.gold += worth(s, k);
      return null;
    }
    case 'separate':
      if (!CREATURES[c.kind]) return 'bad-argument';
      s.separated = s.separated.filter((k) => k !== c.kind).concat(c.separated ? [c.kind] : []);
      return null;
    case 'usePotion': {
      const m = s.mages.find((x) => x.id === c.mageId && !x.trip), p = s.plots[c.plot ?? -1], k = creatureFor(s, c.creatureId ?? -1);
      if (c.potion === 'growthTonic' ? p?.phase !== 'growing' : c.potion === 'beastSalve' ? !k : !['healthPotion', 'focusElixir', 'vigilWater'].includes(c.potion) || !m) return 'bad-argument';
      if (!take(s, c.potion, 1)) return 'not-enough';
      if (c.potion === 'growthTonic') p!.bonus += 0.1;
      else if (c.potion === 'beastSalve') { k!.hungry = Math.min(k!.hungry, 0) - 3; k!.health = Math.min(100, k!.health + 40); delete k!.ill; }
      else if (c.potion === 'vigilWater') { m!.fasting = day; m!.health -= 5; }
      else if (c.potion === 'healthPotion') m!.health = Math.min(maxHealth(m!, day), m!.health + 20);
      else m!.focus = Math.max(m!.focus, Math.min(B.focus.cap, m!.focus + 15));
      return null;
    }
    case 'resolveEvent': return resolve(s, c.option);
    case 'chooseArchmage': {
      const m = s.mages.find((x) => x.id === c.mageId);
      if (s.successionBy === null) return 'no-succession';
      if (!m || m.rank !== 'mage') return 'bad-argument';
      crown(s, m);
      return null;
    }
    case 'expel': {
      const m = s.mages.find((x) => x.id === c.mageId);
      if (!m || m.rank === 'archmage') return 'bad-argument';
      if (m.trip) return 'away';
      s.mages.splice(s.mages.indexOf(m), 1);
      for (const o of s.mages) o.focus = Math.max(0, o.focus - B.recruit.expelFocus);
      s.recruitBlockedUntil = day + B.recruit.expelBlock;
      log(s, 3, 'mage.expelled', { name: m.name });
      return null;
    }
    case 'specialize': {
      const m = s.mages.find((x) => x.id === c.mageId);
      const e = m?.trip ? 'away' : m ? studyError(s, m, c.specialty) : 'bad-argument';
      if (e) return e;
      s.gold -= B.advanced.studyGold; m!.specialty = c.specialty;
      log(s, 3, `study.${c.specialty}`, { name: m!.name });
      return null;
    }
    case 'dismissGuards': s.guards = 0; return null;
    case 'travel': {
      const e = travelError(s, c);
      if (!e) depart(s, c);
      return e;
    }
    case 'sendLetter': {
      const r = rivalOf(s, c.rival), cost = letterCost(c.kind), o = s.offices[s.region]!;
      if (!r || !['permit', 'vote', 'gift'].includes(c.kind)) return 'bad-argument';
      if (s.letters.some((l) => l.rival === c.rival)) return 'letter-pending';
      if (c.kind === 'vote' && (r.region !== s.region || o.election === null || !s.candidate)) return 'no-election';
      if (c.kind === 'permit' && r.permitUntil > day) return 'have-permit';
      if (s.gold < cost) return 'cannot-afford';
      s.gold -= cost; s.letters.push({ rival: r.id, kind: c.kind, due: day + letterDays(s, r.region) });
      return null;
    }
    case 'trade': {
      const r = rivalOf(s, c.rival), o = r && offersOf(s, r).find((x) => x.product === c.product && x.side === (c.side === 'buy' ? 'sells' : 'buys'));
      if (!r || !o || !(c.qty > 0) || !Number.isInteger(c.qty) || c.qty > o.qty) return 'bad-argument';
      if (c.side === 'buy') {
        const cost = Math.ceil(o.price * c.qty);
        if (s.gold < cost) return 'cannot-afford';
        if (room(s, c.product) < c.qty) return 'no-room';
        s.gold -= cost; add(s, c.product, c.qty, PRODUCTS[c.product]!.store === 'cellar' && c.product !== 'cheese' ? 2 : 0); r.stock[c.product]! -= c.qty;
      } else {
        if (!take(s, c.product, c.qty)) return 'not-enough';
        s.gold += Math.floor(o.price * c.qty); r.stock[c.product]! += c.qty;
      }
      dealt(s, r, B.world.tradeAttitude); s.tally.trade = (s.tally.trade ?? 0) + 1;
      return null;
    }
    case 'improve': return improve(s, c.building, c.upgrade);
    case 'adorn': return adorn(s, c.building, c.ornament);
    case 'paint': return paint(s, c.building, c.roof);
    case 'nameSteward': return appoint(s, c.mageId);
    case 'orderSteward': return instruct(s, c);
    case 'guide':
      if (c.on !== undefined) s.guide = c.on ? [] : null;
      else if (!c.tip) return 'bad-argument';
      else if (s.guide && !s.guide.includes(c.tip)) s.guide.push(c.tip);
      return null;
    case 'order': return order(s, c.trade, c.job);
    case 'provision': return provision(s);
    case 'hire': return hire(s, c.id, c.task);
    case 'celebrate': return celebrate(s, c.option);
    case 'custom': return setCustom(s, c.feast, c.option);
    case 'swapGoal': return swapGoal(s, c.term);
    case 'stand': {
      if (s.offices[s.region]!.holder === PLAYER) return 'bad-argument';
      if (c.candidate && !canStand(s)) return 'not-candidate';
      s.candidate = c.candidate; if (c.candidate) s.ballot = null;
      return null;
    }
    case 'vote': {
      const r = rivalOf(s, c.rival);
      if (!r || r.region !== s.region || s.offices[s.region]!.election === null) return 'no-election';
      s.ballot = r.id;
      return null;
    }
    case 'setTax': {
      const o = s.offices[s.region]!;
      if (o.holder !== PLAYER) return 'not-magister';
      if (!Number.isInteger(c.tax) || c.tax < 0 || c.tax > B.world.taxMax) return 'bad-argument';
      o.tax = c.tax;
      return null;
    }
    case 'grant': {
      const o = s.offices[s.region]!, r = rivalOf(s, c.rival);
      if (o.holder !== PLAYER) return 'not-magister';
      if (!r || r.region !== s.region) return 'bad-argument';
      if (o.treasury < B.world.grant) return 'empty-treasury';
      o.treasury -= B.world.grant; o.popularity = Math.min(99, o.popularity + 2); r.score += B.world.grant * B.score.buildingGold * 10; mood(r, 15);
      log(s, 2, 'office.grant', { rivalKind: r.kind, place: r.place });
      return null;
    }
    case 'resign':
      if (s.offices[s.region]!.holder !== PLAYER || !archmage(s)) return 'not-magister';
      vacate(s, s.region, 'resigned');
      return null;
  }
}
