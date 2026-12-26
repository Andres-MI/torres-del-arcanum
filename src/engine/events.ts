/** Sucesos básicos de F1 (§17). La primera opción posible de `fallback` se aplica si no hay respuesta en 2 días. */
import type { GameState } from '../shared/types.ts';
import { B, REGIONS } from './data.ts';
import { chance, dayOf, hasBook, levelOf, log, pick, seasonOf, take, usable } from './core.ts';

type Option = { id: string; can?: (s: GameState) => boolean; run: (s: GameState) => void };
type EventDef = { weight: (s: GameState) => number; fallback: number; options: Option[] };
const mageOf = (s: GameState) => s.mages.find((m) => m.id === s.event?.mageId);
const growing = (s: GameState) => s.plots.filter((p) => p.phase === 'growing');
const pay = (gold: number): Pick<Option, 'can'> => ({ can: (s) => s.gold >= gold });
const someone = (s: GameState) => mageOf(s) ?? s.mages.find((m) => !m.trip);

/** Niveles III de la región que aún no se pueden copiar en casa. Los demás no aparecen nunca en sucesos: hay que viajar. */
const wanted = (s: GameState): string[] => (levelOf(s, 'library') ? REGIONS[s.region]!.thirds.filter((id) => hasBook(s, id, 1) && !s.originals.includes(`${id}:3`) && !s.books.some((b) => b.spell === id && b.level === 3)) : []);
const gain = (s: GameState) => { if (s.event?.spell) s.originals.push(`${s.event.spell}:3`); };

export const EVENTS: Record<string, EventDef> = {
  villageGrain: { weight: () => 0, fallback: 1, options: [
    { id: 'give', can: (s) => usable(s, 'cereal') >= 100, run: (s) => { take(s, 'cereal', 100); const a = s.mages.find((m) => m.rank === 'archmage'); if (a) a.skills.presence = Math.min(100, a.skills.presence + 1); } },
    { id: 'refuse', run: (s) => { s.tithePenaltyUntil = dayOf(s) + 30; } } ] },
  plague: { weight: (s) => (seasonOf(dayOf(s)) === 'summer' && growing(s).length ? 3 : 0), fallback: 1, options: [
    { id: 'pay', ...pay(200), run: (s) => { s.gold -= 200; } },
    { id: 'lose', run: (s) => { for (const p of growing(s)) p.bonus -= 0.3; } },
    { id: 'tonic', can: (s) => usable(s, 'growthTonic') >= 1, run: (s) => { take(s, 'growthTonic', 1); } } ] },
  fever: { weight: (s) => (s.mages.length > 1 ? 2 : 0), fallback: 0, options: [
    { id: 'isolate', run: (s) => { const m = someone(s); if (m) m.isolatedUntil = dayOf(s) + 5; } },
    { id: 'risk', run: (s) => { for (const m of s.mages) if (m.id === s.event?.mageId || (!m.trip && chance(s, 0.3))) m.health -= 15; } } ] },
  escaped: { weight: (s) => (s.creatures.some((c) => c.hungry > 0) ? 4 : 0), fallback: 1, options: [
    { id: 'search', run: (s) => { const m = someone(s); if (m) m.focus = Math.max(0, m.focus - 5); } },
    { id: 'abandon', run: (s) => { const c = s.creatures.find((x) => x.hungry > 0) ?? s.creatures[0]; if (c) s.creatures.splice(s.creatures.indexOf(c), 1); } } ] },
  scholar: { weight: (s) => (levelOf(s, 'library') >= 2 ? 2 : 0), fallback: 1, options: [
    { id: 'host', ...pay(50), run: (s) => { s.gold -= 50; const m = someone(s); if (m) m.skills.scripts = Math.min(100, m.skills.scripts + 5); } },
    { id: 'refuse', run: () => {} } ] },
  bandits: { weight: (s) => (s.guards ? 0 : 1), fallback: 0, options: [
    { id: 'pay', run: (s) => { s.gold -= Math.min(s.gold, 150); } },
    { id: 'resist', run: (s) => { if (chance(s, 0.5)) { const m = someone(s); if (m) m.health -= 25; } } } ] },
  lord: { weight: (s) => (s.schoolLevel > 1 || dayOf(s) > 180 ? 1 : 0), fallback: 2, options: [
    { id: 'potions', can: (s) => usable(s, 'healthPotion') >= 5, run: (s) => { take(s, 'healthPotion', 5); const a = s.mages.find((m) => m.rank === 'archmage'); if (a) a.skills.presence = Math.min(100, a.skills.presence + 2); } },
    { id: 'pay', ...pay(400), run: (s) => { s.gold -= 400; } },
    { id: 'refuse', run: (s) => { s.tithePenaltyUntil = Math.max(s.tithePenaltyUntil, dayOf(s) + 60); } } ] },
  bookseller: { weight: (s) => (wanted(s).length ? 1 : 0), fallback: 1, options: [
    { id: 'buy', ...pay(B.events.bookseller), run: (s) => { s.gold -= B.events.bookseller; gain(s); } },
    { id: 'refuse', run: () => {} } ] },
  chest: { weight: (s) => (wanted(s).length ? 0.5 : 0), fallback: 1, options: [
    { id: 'open', run: (s) => { const m = someone(s); if (chance(s, B.events.chest)) gain(s); else { if (m) m.health -= 15; if (s.event) s.event.failed = true; } } },
    { id: 'leave', run: () => {} } ] },
};

const about = (s: GameState) => ({ ...(mageOf(s) ? { name: mageOf(s)!.name } : {}), ...(s.event?.spell ? { spell: s.event.spell, level: 3 } : {}) });
export function resolve(s: GameState, option: number): string | null {
  const e = s.event, o = e && EVENTS[e.kind]!.options[option];
  if (!e || !o) return 'no-event';
  if (o.can && !o.can(s)) return 'cannot-afford';
  o.run(s);
  log(s, 2, `event.${e.kind}.${o.id}${e.failed ? '.failed' : ''}`, about(s));
  s.event = null;
  return null;
}
export function dailyEvents(s: GameState): void {
  const day = dayOf(s), e = B.events;
  if (s.event) { if (day >= s.event.expires) resolve(s, EVENTS[s.event.kind]!.fallback); return; }
  if (day - s.lastEventDay < e.minGap) return;
  const home = s.mages.filter((m) => !m.trip);
  const start = (kind: string) => {
    s.event = { kind, expires: day + e.deadline, ...(home.length ? { mageId: pick(s, home).id } : {}) };
    s.lastEventDay = day;
    if (kind === 'bookseller' || kind === 'chest') s.event.spell = pick(s, wanted(s));
    log(s, 2, `event.${kind}`, about(s));
  };
  if (day - s.lastVillageDay >= 30) { s.lastVillageDay = day; return start('villageGrain'); }
  if (!chance(s, e.chance)) return;
  const bag = Object.entries(EVENTS).flatMap(([k, d]) => Array<string>(Math.round(d.weight(s) * 2)).fill(k));
  if (bag.length) start(pick(s, bag));
}
