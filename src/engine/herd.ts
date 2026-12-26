/** Vida de las criaturas: comida, cuidados, enfermedad, vejez y crías (§9). */
import type { Creature, GameState, Mage, Sex } from '../shared/types.ts';
import { B, CREATURES, REGIONS } from './data.ts';
import { SLOTS, add, boon, chance, clamp, dayOf, freeRoom, housing, int, log, perk, random, seasonOf, take, usable, whole } from './core.ts';
import { focusFactor, healthFactor, skillFactor } from './mages.ts';

export function addCreature(s: GameState, kind: string, sex: Sex, born: number, more: Partial<Creature> = {}): Creature {
  const day = dayOf(s), c = B.creatures;
  const k: Creature = { id: s.nextId++, kind, sex, born, hungry: 0, lastBirth: day, fedToday: false, health: 100, care: 0.5, worn: day - born, life: Math.round(CREATURES[kind]!.life * (1 - c.lifeSpread + 2 * c.lifeSpread * random(s))), touch: 0, ...more };
  s.creatures.push(k);
  return k;
}
/** Una cría o una invocación puede salir rara, y más si ya hay un adulto raro de su especie. Azar propio: no altera el de la partida. */
export function maybeRare(s: GameState, c: Creature): void {
  const line = s.creatures.some((o) => o !== c && o.kind === c.kind && o.rare && isAdult(s, o)) ? B.album.rareLine : 1;
  if (random({ rng: (Math.imul(s.seed ^ 0x51ed270b, 0x9e3779b1) + Math.imul(c.id, 0x85ebca6b)) | 0 }) >= Math.min(0.5, CREATURES[c.kind]!.odds * line)) return;
  c.rare = true;
  log(s, 3, 'album.rare', { rare: c.kind });
}
export const isAdult = (s: GameState, c: Creature): boolean => dayOf(s) - c.born >= CREATURES[c.kind]!.adult;
export const isOld = (c: Creature): boolean => c.worn >= c.life * B.creatures.old;
/** Días de vejez que suma cada día: con buenos cuidados envejece más despacio. */
export const wear = (care: number): number => B.creatures.wearBad + (B.creatures.wearGood - B.creatures.wearBad) * care;
/** Días que le quedan si se la sigue cuidando igual. */
export const daysLeft = (c: Creature): number => Math.max(0, Math.round((c.life - c.worn) / wear(c.care)));
/** Lo bien que cuida un mago: sobre todo, su Maña. */
export const keeping = (m: Mage, k = 1): number => clamp(k * (B.creatures.touchBase + B.creatures.touchSkill * (m.skills.dexterity / 100)) * focusFactor(m.focus) * healthFactor(m), 0, 1);
/** Lo que paga la ciudad por ella: enferma o vieja vale menos. */
export const worth = (s: GameState, c: Creature): number => Math.floor(CREATURES[c.kind]!.price * B.market.sell * (isAdult(s, c) ? 1 : 0.5) * (c.rare ? B.album.rareWorth : 1) * (c.health / 100) * (1 - 0.7 * Math.min(1, c.worn / c.life)));

/** En Cénit comen; en las demás franjas, el cuidador limpia, atiende y cura (§9.1). */
export function tend(s: GameState, m: Mage, k = 1): boolean {
  if (!s.creatures.length) return false;
  const b = B.creatures, noon = s.tick % SLOTS === 1, skill = keeping(m, k);
  let left = Math.floor(b.perKeeper * skillFactor(m.skills.dexterity, m.skills.dexterity) * healthFactor(m));
  const first = (c: Creature) => (noon ? c.hungry : c.ill !== undefined ? 1000 : -c.touch);
  for (const c of [...s.creatures].sort((x, y) => first(y) - first(x) || x.id - y.id)) {
    if (!left) break;
    if (noon) {
      if (c.fedToday) continue;
      const feed = Object.entries(CREATURES[c.kind]!.feed);
      if (!feed.every(([p, q]) => usable(s, p) >= q)) continue;
      feed.forEach(([p, q]) => take(s, p, q));
      c.fedToday = true; c.touch += skill * b.touchFeed;
    } else c.touch += skill * b.touchVisit;
    left--;
    if (c.ill !== undefined && chance(s, b.cure * skill)) { delete c.ill; log(s, 1, 'creature.cured', { kind: c.kind, name: m.name }); }
  }
  return true;
}

export function closeHerd(s: GameState): void {
  const day = dayOf(s), b = B.creatures, tally = new Map<string, number>();
  const note = (key: string, c: Creature) => { const k = `${key}:${c.kind}`; tally.set(k, (tally.get(k) ?? 0) + 1); };
  const barn = (c: Creature) => !!CREATURES[c.kind]!.stable;
  const sick = [false, true].map((x) => s.creatures.filter((c) => barn(c) === x && c.ill !== undefined).length);
  const full = [false, true].map((x) => { const herd = s.creatures.filter((c) => barn(c) === x); return herd.length > 0 && herd.length > housing(s, herd[0]!.kind) * b.crowdFrom; });
  const winter = seasonOf(day) === 'winter' ? 1 + (b.winter - 1) * REGIONS[s.region]!.cold : 1;
  for (const c of [...s.creatures]) {
    const def = CREATURES[c.kind]!, where = Number(barn(c)), adult = isAdult(s, c);
    const gone = (key: string) => { s.creatures.splice(s.creatures.indexOf(c), 1); note(key, c); };
    c.hungry = c.fedToday ? 0 : c.hungry + 1;
    if (c.hungry >= b.starveDays) { gone('creature.starved'); continue; }
    c.care = clamp(c.care + (Math.min(1, c.touch) - c.care) * b.careFade, 0, 1); c.touch = 0;
    c.worn += wear(c.care);
    if (c.worn >= c.life) { gone('creature.death.age'); continue; }
    if (c.ill !== undefined) { c.ill++; c.health -= b.illLoss * (1.4 - 0.8 * c.care); }
    else if (c.hungry > 0) c.health -= b.hungerLoss;
    else c.health = Math.min(100, c.health + b.recover);
    if (c.health <= 0) { gone('creature.death.illness'); continue; }
    if (c.ill === undefined && chance(s, perk(s, 'pens', 'ill', 1) * (b.ill * winter * (full[where] ? b.crowdIll : 1) * (isOld(c) ? 2 : 1) + (sick[where] ? b.contagion : 0)) * (b.careWorst - (b.careWorst - b.careBest) * c.care))) { c.ill = 0; note('creature.ill', c); }
    const well = c.fedToday && c.ill === undefined, age = day - c.born;
    c.fedToday = false;
    if (!adult || !well) continue;
    for (const y of def.yields) if ((age + c.id) % y.every === 0 && (!y.femaleOnly || c.sex === 'f')) add(s, y.product, whole(s, `herd.${y.product}`, perk(s, 'pens', 'give', 1) + boon(s, 'beasts')));
    if (def.breed && c.sex === 'f' && !s.separated.includes(c.kind) && day - c.lastBirth >= def.breed.every && s.creatures.some((o) => o.kind === c.kind && o.sex === 'm' && o.ill === undefined && isAdult(s, o))) {
      const n = Math.min(int(s, def.breed.min, def.breed.max), freeRoom(s, c.kind));
      if (n <= 0) continue;
      c.lastBirth = day;
      for (let i = 0; i < n; i++) maybeRare(s, addCreature(s, c.kind, chance(s, 0.5) ? 'f' : 'm', day, { care: c.care }));
      log(s, 2, 'creature.born', { kind: c.kind, qty: n });
    }
  }
  for (const [k, qty] of tally) { const [key, kind] = k.split(':') as [string, string]; log(s, key === 'creature.ill' ? 1 : 2, key, { kind, qty }); }
}
