/** Jugador automático sencillo: sirve para probar que la partida se sostiene y para medir el ritmo. */
import type { Command, GameState, Mage, Specialty, Task } from '../../src/shared/types.ts';
import { apply, buildCost, needsSite, studyError } from '../../src/engine/game.ts';
import { archmage, dayOf, freeSites, hasBook, levelOf, penRoom, room, seasonOf, usable } from '../../src/engine/core.ts';
import { toTrade } from '../../src/engine/trades.ts';
import { canCopy, mustTravel } from '../../src/engine/tasks.ts';
import { FEASTS } from '../../src/engine/feasts.ts';
import { packFor, travelError } from '../../src/engine/travel.ts';
import { canStand, holders, isMaster, offersOf } from '../../src/engine/world.ts';
import { dietOf } from '../../src/engine/daily.ts';
import { CREATURES, PRODUCTS, SPECIALTIES, SPELLS, UPGRADES } from '../../src/engine/data.ts';

const MED: Task = { kind: 'meditate' };
const PLAN = ['library', 'granary', 'infirmary', 'warehouse', 'mill', 'workshop', 'mausoleum', 'hearth', 'laboratory', 'cellar', 'garden', 'meditationHall', 'library', 'dormitory', 'stoneGarden', 'runeForge', 'observatory', 'pens', 'summoningCircle', 'necroTower', 'apprenticeHall', 'classroom', 'weavery', 'council', 'guesthouse', 'stable'];
const WANT = ['architecture:1', 'prime:1', 'prime:2', 'growth:1', 'healing:1', 'offering:1', 'presence:1', 'architecture:2', 'preservation:1', 'tongues:1', 'offering:2', 'growth:2', 'healing:2', 'presence:2', 'prime:3', 'offering:3', 'prime:4'];

export function play(s: GameState): void {
  const day = dayOf(s), did = (c: Command) => apply(s, c).ok;
  if (s.event) for (const o of [0, 1]) if (did({ type: 'resolveEvent', option: o })) break;
  if (s.feast && !s.feast.choice && s.gold > 1500) for (const o of Object.keys(FEASTS[s.feast.id]!.options)) if (did({ type: 'celebrate', option: o })) break;
  if (s.successionBy !== null) {
    const heir = s.mages.filter((m) => m.rank === 'mage').sort((a, b) => b.skills.presence - a.skills.presence)[0];
    if (heir && did({ type: 'chooseArchmage', mageId: heir.id })) did({ type: 'setSchedule', mageIds: [heir.id], schedule: [{ kind: 'lead' }, { kind: 'lead' }, MED, MED] });
  }
  const sick = s.mages.some((m) => m.illness);
  const next = WANT.concat(Object.keys(SPELLS).flatMap((id) => Array.from({ length: SPELLS[id]!.levels }, (_, i) => `${id}:${i + 1}`)))
    .filter((k) => { const [id, n] = k.split(':') as [string, string]; return !hasBook(s, id, +n) && (+n === 1 || hasBook(s, id, +n - 1)); });
  for (const k of Object.keys(SPECIALTIES) as Specialty[]) if (s.gold > 4000 && !s.mages.some((m) => m.specialty === k)) { const m = s.mages.find((x) => x.rank === 'mage' && !studyError(s, x, k)); if (m) did({ type: 'specialize', mageId: m.id, specialty: k }); }
  // El mejor copista se prepara para el examen de los niveles IV: destilar da Erudición.
  const scholar = levelOf(s, 'laboratory') && hasBook(s, 'prime', 3) ? [...s.mages].filter((m) => m.rank === 'mage' && !m.specialty && !m.trip).sort((a, b) => b.skills.talent + b.skills.erudition - a.skills.talent - a.skills.erudition)[0] : undefined;
  const work = (m: Mage, i: number): Task => {
    if (i === 2 && s.creatures.length) return { kind: 'tend' };
    if (m === scholar && m.skills.erudition < 85) return { kind: 'distill', arg: 'healthPotion' };
    if (m.specialty === 'runesmith') return { kind: 'forge', arg: 'rune' };
    if (m.specialty === 'summoner' && s.creatures.length < penRoom(s)) return { kind: 'summon', arg: 'mossGoat' };
    if (m.specialty === 'necromancer' && s.graves.length > 3) return { kind: 'necromancy' };
    if (sick && levelOf(s, 'infirmary') && m.rank === 'mage' && !m.illness && i === 1) return { kind: 'heal' };
    const mine = next.find((k) => { const [id, n] = k.split(':') as [string, string]; return canCopy(m, +n) && !mustTravel(s, id, +n); });
    if (m.rank === 'mage' && levelOf(s, 'library') && mine && (s.gold > 1200 || (i === 1 && s.gold > 700))) return { kind: 'copy', arg: mine };
    if (i % 3 === 0 && seasonOf(day) !== 'winter') return { kind: 'garden' };
    if (levelOf(s, 'laboratory') && room(s, 'healthPotion') > 15 && m.rank === 'mage' && m.skills.erudition >= 25 && usable(s, 'herbs') >= 2) return { kind: 'distill', arg: 'healthPotion' };
    if (s.forest > 60 && seasonOf(day) !== 'winter' && i % 2) return { kind: 'gather' };
    if (levelOf(s, 'weavery') && usable(s, 'wool') > 5 && i % 4 === 2) return { kind: 'weave', arg: 'robe' };
    if (levelOf(s, 'classroom') && m.rank === 'apprentice') return { kind: 'learn' };
    // Con la ciudad harta de piedra, cristal.
    if (m.rank === 'mage' && i % 3 !== 1) return { kind: 'mine', arg: (s.glut.stone ?? 0) > 6000 ? 'crystal' : 'stone' };
    return i % 2 ? { kind: 'fish' } : { kind: 'chop' };
  };
  s.mages.forEach((m, i) => {
    if (m.rank === 'archmage' || m.id === s.steward?.mageId || s.steward?.hands.includes(m.id)) return;
    const t = work(m, i), third = m.focus < 55 ? MED : t;
    did({ type: 'setSchedule', mageIds: [m.id], schedule: (m.specialty === 'astrologer' ? [t, MED, { kind: 'stargaze' } as Task, MED] : [t, t, MED, MED]).map((x, k) => toTrade(k === 1 ? third : x)) as Mage['schedule'] });
  });
  // Fija lo que quiere hacer en los oficios donde tiene preferencia.
  const book = next.find((k) => { const [id, n] = k.split(':') as [string, string]; return !mustTravel(s, id, +n) && s.mages.some((m) => m.rank === 'mage' && canCopy(m, +n)); });
  if (book) did({ type: 'order', trade: 'library', job: `copy:${book}` });
  did({ type: 'order', trade: 'laboratory', job: 'distill:healthPotion' });
  s.plots.forEach((p, i) => { if (p.phase === 'empty') did({ type: 'plant', plot: i, crop: seasonOf(day) === 'autumn' ? 'cereal' : i % 2 ? 'herbs' : 'vegetable' }); });
  if (usable(s, 'seeds') < 20) did({ type: 'buy', product: 'seeds', qty: 20 });
  const wants = Object.keys(PRODUCTS).filter((p) => s.mages.some((m) => dietOf(m) === PRODUCTS[p]!.food));
  // Lo que sobra en la cocina se vende antes de que se pudra; a los enfermos, poción.
  for (const p in PRODUCTS) if (PRODUCTS[p]!.store === 'kitchen' && p !== 'honey') { const q = Math.floor(usable(s, p)) - (wants.includes(p) ? 40 : 5); if (q > 0) did({ type: 'sell', product: p, qty: q }); }
  for (const m of s.mages) for (let i = 0; i < 3 && (m.illness || m.health < 45); i++) {
    if (usable(s, 'healthPotion') < 1) did({ type: 'buy', product: 'healthPotion', qty: 1 });
    if (!did({ type: 'usePotion', potion: 'healthPotion', mageId: m.id })) break;
  }
  // Comida: 6 días de lo que marca la dieta de cada uno.
  const need: Record<string, number> = {};
  for (const m of s.mages) { const g = dietOf(m); need[g] = (need[g] ?? 0) + 1; }
  for (const [g, n] of Object.entries(need)) {
    const p = Object.keys(PRODUCTS).find((k) => PRODUCTS[k]!.food === g)!, days = Math.min(6, (PRODUCTS[p]!.shelf ?? 9) - 1);
    if (usable(s, p) < n * 2) did({ type: 'buy', product: p, qty: n * days });
  }
  if (levelOf(s, 'library')) for (const p of ['parchment', 'ink', 'quill']) if (usable(s, p) < 4) did({ type: 'buy', product: p, qty: 10 });
  for (const p of [...(levelOf(s, 'laboratory') ? [] : ['herbs', 'honey']), 'mandrake', 'moonflower', 'mushroom', 'vegetable', 'moss', 'galls']) { const q = Math.floor(usable(s, p)) - (wants.includes(p) ? 40 : 10); if (q > 0) did({ type: 'sell', product: p, qty: q }); }
  // Criaturas: comida para diez días y se vende lo que no cabe.
  const feed: Record<string, number> = {};
  for (const c of s.creatures) for (const [p, q] of Object.entries(CREATURES[c.kind]!.feed)) feed[p] = (feed[p] ?? 0) + q;
  for (const [p, q] of Object.entries(feed)) if (usable(s, p) < q * 3) did({ type: 'buy', product: p, qty: Math.ceil(q * 10) });
  if (s.creatures.length > 24) for (const c of [...s.creatures].sort((a, b) => b.worn / b.life - a.worn / a.life).slice(0, s.creatures.length - 24)) did({ type: 'sellCreature', id: c.id });
  // El mundo: permisos, viajes para copiar los niveles altos, trueque, visitas y elecciones.
  if (levelOf(s, 'weavery') && usable(s, 'wool') < 12) did({ type: 'buy', product: 'wool', qty: 12 });
  const away = next.find((k) => { const [id, n] = k.split(':') as [string, string]; return mustTravel(s, id, +n) && !s.mages.some((m) => m.trip?.book === k) && s.mages.some((m) => m.rank === 'mage' && canCopy(m, +n)); });
  if (away && s.gold > 5000 && !s.mages.some((m) => m.trip)) {
    const hosts = holders(s, away), host = hosts.find((r) => r.permitUntil > day + 15) ?? hosts[0];
    if (host && isMaster(away) && host.attitude < 75) did({ type: 'sendLetter', rival: host.id, kind: 'gift' });
    else if (host && host.permitUntil <= day) did({ type: 'sendLetter', rival: host.id, kind: host.attitude >= 40 ? 'permit' : 'gift' });
    else if (host) {
      for (const [p, q] of Object.entries(packFor(s, away))) { const n = Math.ceil(q - usable(s, p)); if (n > 0) did({ type: 'buy', product: p, qty: n }); }
      const m = s.mages.find((x) => !travelError(s, { mageId: x.id, rival: host.id, purpose: 'copy', book: away }));
      if (m) did({ type: 'travel', mageId: m.id, rival: host.id, purpose: 'copy', book: away });
    }
  }
  if (day % 5 === 0) for (const r of s.rivals.filter((x) => x.region === s.region)) for (const o of offersOf(s, r)) if (o.side === 'buys') { const n = Math.min(o.qty, Math.floor(usable(s, o.product)) - 5); if (n > 0) did({ type: 'trade', rival: r.id, product: o.product, side: 'sell', qty: n }); }
  const office = s.offices[s.region]!;
  if (office.election !== null) {
    if (canStand(s) && archmage(s)) { did({ type: 'stand', candidate: true }); for (const r of s.rivals) if (r.region === s.region && r.attitude >= 50) did({ type: 'sendLetter', rival: r.id, kind: 'vote' }); }
  } else if (office.holder === 0 && office.treasury > 1500) did({ type: 'grant', rival: s.rivals.find((r) => r.region === s.region)!.id });
  const busy = Object.values(s.buildings).some((b) => b.work);
  if (levelOf(s, 'laboratory')) for (const [p, n] of [['honey', 3], ['flask', 9], ['water', 5]] as const) if (usable(s, p) < n) did({ type: 'buy', product: p, qty: 12 });
  if (levelOf(s, 'runeForge') && usable(s, 'iron') < 20) did({ type: 'buy', product: 'iron', qty: 40 });
  for (const p of ['healthPotion', 'rune', 'crystal']) { const q = Math.floor(usable(s, p)) - (p === 'crystal' ? 150 : 2); if (q > 0) did({ type: 'sell', product: p, qty: q }); }
  for (const p of ['wood', 'stone', 'fish']) { const q = Math.floor(usable(s, p)) - (s.gold < 1200 ? 0 : busy ? 300 : 900); if (q > 0) did({ type: 'sell', product: p, qty: q }); }
  if (s.guards) did({ type: 'dismissGuards' });
  // Con oro de sobra, mejoras y adornos.
  if (!busy && s.gold > 14000 + 250 * s.mages.length) {
    const id = Object.keys(UPGRADES).find((u) => { const at = s.buildings[UPGRADES[u]!.building]!; return at.level > 0 && !at.upgrade; });
    if (id) { const u = UPGRADES[id]!; for (const [p, q] of Object.entries(u.mats)) { const n = Math.ceil(q - usable(s, p)); if (n > 0) did({ type: 'buy', product: p, qty: n }); } did({ type: 'improve', building: u.building, upgrade: id }); }
    const plain = Object.keys(s.buildings).find((b) => levelOf(s, b) && b !== 'garden' && !s.buildings[b]!.ornament);
    if (plain) did({ type: 'adorn', building: plain, ornament: 'banners' });
  }
  if (!busy) for (const id of PLAN) {
    const lvl = levelOf(s, id), seen = PLAN.slice(0, PLAN.indexOf(id) + 1).length;
    if (lvl >= (['garden', 'meditationHall', 'dormitory', 'stoneGarden', 'library'].includes(id) ? 2 : 1) || !seen) continue;
    const cost = buildCost(id, lvl + 1);
    if (s.gold < cost.gold + 3500 + 250 * s.mages.length) continue;
    for (const p of ['wood', 'stone', 'iron', 'crystal'] as const) { const q = Math.ceil(cost[p] - usable(s, p)); if (q > 0) did({ type: 'buy', product: p, qty: q }); }
    if (did({ type: 'build', building: id, ...(needsSite(s, id) ? { site: freeSites(s)[0]! } : {}) })) break;
  }
}
