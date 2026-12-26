/** El mundo fuera de la escuela: regiones, escuelas rivales, precios, cartas y Magísteres (§14, §16, §18). */
import type { GameState, Letter, Mage, Office, Rival, RivalKind } from '../shared/types.ts';
import { bonus } from './persona.ts';
import { B, NAMES, PRODUCTS, REGIONS, SPELLS } from './data.ts';
import { YEAR, archmage, boon, chance, clamp, dayOf, favor, int, levelOf, log, perk, pick, random, seasonOf } from './core.ts';

export const PLAYER = 0;
const KINDS: RivalKind[] = ['scribe', 'herbalist', 'breeder', 'political'];
/** Lo que cada tipo de escuela produce (y le sobra) y lo que siempre anda buscando. */
const TRADE: Record<RivalKind, { makes: string[]; needs: string[]; loves: string[] }> = {
  scribe: { makes: ['parchment', 'ink', 'quill'], needs: ['hide', 'galls', 'focusElixir'], loves: ['prime', 'tongues', 'architecture'] },
  herbalist: { makes: ['herbs', 'moss', 'healthPotion'], needs: ['flask', 'honey', 'parchment'], loves: ['healing', 'growth', 'preservation'] },
  breeder: { makes: ['hide', 'wool', 'cheese'], needs: ['hay', 'cereal', 'beastSalve'], loves: ['pocketPens', 'growth', 'pocketGranary'] },
  political: { makes: ['iron', 'salt', 'crystal'], needs: ['rune', 'cheese', 'robe'], loves: ['presence', 'offering', 'architecture'] },
};

// --- Geografía ---
/** Fronteras que hay que cruzar entre dos regiones. */
export function hops(a: string, b: string): number {
  let edge = [a], n = 0;
  const seen = new Set(edge);
  while (!edge.includes(b)) { edge = edge.flatMap((r) => REGIONS[r]!.near).filter((r) => !seen.has(r)); edge.forEach((r) => seen.add(r)); n++; }
  return n;
}
export const daysTo = (s: GameState, region: string, griffin = false): number => Math.ceil(B.travel.days[Math.min(2, hops(s.region, region))]! * (griffin ? B.travel.griffin : 1));

// --- Escuelas rivales ---
export const rivalOf = (s: GameState, id: number): Rival | undefined => s.rivals.find((r) => r.id === id);
export const inRegion = (s: GameState, region: string): Rival[] => s.rivals.filter((r) => r.region === region).sort((a, b) => b.score - a.score);
/** Grimorios que tiene: primero los que le gustan, y más cuantos más puntos haya llegado a tener. Del nivel III solo hay algunos en cada región; el IV es de quien lo guarda. */
export function booksOf(r: Rival): string[] {
  const thirds = REGIONS[r.region]!.thirds;
  const all = r.shelf.flatMap((id, i) => Array.from({ length: Math.min(SPELLS[id]!.levels, thirds.includes(id) ? 3 : 2) }, (_, n) => ({ key: `${id}:${n + 1}`, rank: n * 3 + i })));
  return [...new Set([...r.treasure, ...all.sort((a, b) => a.rank - b.rank).slice(0, r.known).map((b) => b.key)])];
}
/** Reparte los originales: cada nivel III de una región, en una de sus cuatro primeras escuelas; cada IV, en la primera de dos regiones que no son la nuestra. */
export function hide(s: GameState): void {
  for (const r of s.rivals) r.treasure = [];
  for (const region in REGIONS) for (const id of REGIONS[region]!.thirds) pick(s, inRegion(s, region).slice(0, 4)).treasure.push(`${id}:3`);
  const masters = Object.keys(SPELLS).filter((id) => SPELLS[id]!.levels >= B.travel.masterFrom), far = Object.keys(REGIONS).filter((r) => r !== s.region);
  let bag: string[] = [];
  for (let copy = 0; copy < 2; copy++) for (const id of masters) {
    const key = `${id}:4`, used = far.filter((r) => inRegion(s, r)[0]!.treasure.includes(key));
    if (!bag.some((r) => !used.includes(r))) bag.push(...far);
    const region = pick(s, bag.filter((r) => !used.includes(r)));
    bag = bag.filter((_, i) => i !== bag.indexOf(region));
    inRegion(s, region)[0]!.treasure.push(key);
  }
}
/** Escuelas que tienen un grimorio, las más cercanas primero. */
export const holders = (s: GameState, key: string): Rival[] => s.rivals.filter((r) => booksOf(r).includes(key)).sort((a, b) => hops(s.region, a.region) - hops(s.region, b.region) || b.attitude - a.attitude);
const knows = (score: number) => 4 + Math.floor(score / 700_000);

function found(s: GameState, region: string, score: number): Rival {
  const taken = s.rivals.filter((r) => r.region === region).map((r) => r.place), kind = pick(s, KINDS), loves = TRADE[kind].loves;
  const free = NAMES[region]!.places.filter((p) => !taken.includes(p) && !s.school.includes(p));
  const shelf = Object.keys(SPELLS).map((id) => ({ id, w: random(s) + (loves.includes(id) ? 0 : 1) })).sort((a, b) => a.w - b.w).map((x) => x.id);
  const r: Rival = { id: s.nextId++, place: pick(s, free), region, kind, ambition: random(s), attitude: 50, momentum: random(s) * 0.8 + 0.2, score, known: knows(score), shelf, stock: {}, permitUntil: 0, promised: false, dealt: -99, treasure: [] };
  for (const p of TRADE[kind].makes) r.stock[p] = int(s, 5, 25);
  for (const p of TRADE[kind].needs) r.stock[p] = -int(s, 5, 25);
  s.rivals.push(r);
  return r;
}
export function createWorld(s: GameState): void {
  const [lo, hi] = B.world.start as [number, number];
  for (const region in REGIONS) {
    for (let i = 0; i < B.world.rivals; i++) found(s, region, lo + (hi - lo) * random(s) ** 2.2);
    const boss = inRegion(s, region)[int(s, 0, 1)]!;
    s.offices[region] = { holder: boss.id, popularity: int(s, 40, 70), tax: int(s, 3, 9), treasury: int(s, 1000, 4000), election: null };
  }
  hide(s);
}
export const mood = (r: Rival, d: number): void => { r.attitude = clamp(r.attitude + d, 0, 100); };

function grow(s: GameState): void {
  const day = dayOf(s), w = B.world;
  for (const r of [...s.rivals]) {
    r.momentum = clamp(r.momentum + (random(s) - 0.5) * 0.05 + (0.35 + r.ambition * 0.5 - r.momentum) * 0.002, -0.8, 1.6);
    r.score = Math.max(100_000, r.score + (w.growth / YEAR) * (0.4 + r.ambition) * r.momentum);
    r.known = Math.max(r.known, knows(r.score));
    const t = TRADE[r.kind], size = 0.3 + r.score / 1e7;
    for (const p of t.makes) r.stock[p] = Math.min(60 * size, (r.stock[p] ?? 0) + random(s) * 1.5 * size * Math.min(1, 12 / PRODUCTS[p]!.price));
    for (const p of t.needs) r.stock[p] = Math.max(-60 * size, (r.stock[p] ?? 0) - random(s) * 1.5 * size * Math.min(1, 12 / PRODUCTS[p]!.price));
    if (day % 7 === 0) mood(r, clamp(50 - r.attitude, -1, 1));
    const peers = s.rivals.filter((x) => x.region === r.region).length;
    if (r.score < w.closeBelow && !r.treasure.length && r.momentum < 0 && peers > w.min && s.offices[r.region]!.holder !== r.id && !s.mages.some((m) => m.trip?.rival === r.id) && chance(s, 0.004)) {
      s.rivals.splice(s.rivals.indexOf(r), 1); s.letters = s.letters.filter((l) => l.rival !== r.id);
      if (r.region === s.region) log(s, 2, 'world.closed', { rivalKind: r.kind, place: r.place });
    }
  }
  for (const region in REGIONS) if (inRegion(s, region).length < w.rivals && chance(s, 0.002)) {
    const r = found(s, region, w.start[0]! * (0.6 + random(s)));
    if (region === s.region) log(s, 2, 'world.founded', { rivalKind: r.kind, place: r.place });
  }
}

// --- Precios de la ciudad y trato con otras escuelas ---
const noise = (n: number): number => { const v = Math.sin(n) * 43758.5453; return v - Math.floor(v); };
/** Variación del precio base en la región: producto local, estación, existencias de las rivales y feria (§14). */
export function priceFactor(s: GameState, p: string): number {
  const m = B.market, def = PRODUCTS[p]!, day = dayOf(s), season = seasonOf(day);
  let f = REGIONS[s.region]!.cheap.includes(p) ? m.cheap : 1;
  if (def.food) f *= season === 'winter' ? 1.15 : season === 'autumn' ? 0.9 : 1;
  const stock = s.rivals.reduce((t, r) => t + (r.region === s.region ? r.stock[p] ?? 0 : 0), 0);
  f *= clamp(1 - stock / 400, 0.85, 1.15) * (0.96 + 0.08 * noise(Math.floor(day / 7) * 7.3 + p.length * 31 + p.charCodeAt(0)));
  f = clamp(f, m.low, m.high);
  return s.fair?.product === p && day < s.fair.until ? f * m.fair : f;
}
export const buyPrice = (s: GameState, p: string): number => PRODUCTS[p]!.price * B.market.buy * priceFactor(s, p);
/** La ciudad se cansa de comprar siempre lo mismo: cuanto más se le vende, menos paga. */
export const glutFactor = (s: GameState, p: string, qty = 0): number => Math.max(B.market.glutFloor, 1 - ((s.glut[p] ?? 0) + (PRODUCTS[p]!.price * qty) / 2) / B.market.glut);
export const taxOf = (s: GameState): number => { const o = s.offices[s.region]!; return o.holder === PLAYER ? 0 : o.tax / 100; };
export const sellPrice = (s: GameState, p: string, stars = 0, qty = 1): number =>
  PRODUCTS[p]!.price * B.market.sell * perk(s, 'warehouse', 'sell', 1) * (1 + boon(s, 'world')) * (1 + favor(s, 'sell')) * priceFactor(s, p) * glutFactor(s, p, qty) * (1 - taxOf(s)) * (stars ? stars * B.market.quality : 1);

export type Offer = { product: string; side: 'sells' | 'buys'; qty: number; price: number };
/** Lo que una escuela vende y compra hoy. El precio mejora con la actitud y empeora con cada frontera. */
export function offersOf(s: GameState, r: Rival): Offer[] {
  const far = B.market.transit * hops(s.region, r.region), like = r.attitude / 100;
  return Object.entries(r.stock).flatMap(([product, q]): Offer[] => {
    const base = PRODUCTS[product]!.price, qty = Math.floor(Math.abs(q));
    if (!qty) return [];
    return q > 0 ? [{ product, side: 'sells', qty, price: base * (1.2 - 0.25 * like) * (1 + far) }] : [{ product, side: 'buys', qty, price: base * (0.7 + 0.2 * like) * (1 - far) * (1 - taxOf(s)) }];
  });
}
/** Como mucho una vez al día por escuela, para que no compense comprar de uno en uno. */
export function dealt(s: GameState, r: Rival, d: number): void { if (r.dealt !== dayOf(s)) { mood(r, d); r.dealt = dayOf(s); } }

// --- Cartas ---
export function deliver(s: GameState): void {
  const day = dayOf(s);
  for (const l of s.letters.filter((x) => x.due <= day)) {
    const r = rivalOf(s, l.rival); if (!r) continue;
    let ok = true;
    if (l.kind === 'permit') { ok = r.attitude >= B.travel.permit; if (ok) r.permitUntil = day + B.travel.permitDays; }
    else if (l.kind === 'vote') { ok = r.attitude >= 50; if (ok) r.promised = true; else mood(r, -2); }
    else mood(r, 6);
    log(s, 2, `letter.${l.kind}.${ok ? 'yes' : 'no'}`, { rivalKind: r.kind, place: r.place });
  }
  s.letters = s.letters.filter((x) => x.due > day);
}
export const letterDays = (s: GameState, region: string): number => [1, 3, 6][Math.min(2, hops(s.region, region))]!;
export const letterCost = (kind: Letter['kind']): number => B.world.letter + (kind === 'gift' ? B.world.gift : 0);
export const isMaster = (key: string): boolean => Number(key.split(':')[1]) >= B.travel.masterFrom;
/** Derechos de copia. El examen de un nivel IV se paga aparte y no se devuelve. */
export const copyFee = (r: Rival, key = ''): number => Math.round((B.travel.fee * (1 - r.attitude / 100)) / 10) * 10 + (isMaster(key) ? B.travel.fee * B.travel.masterFee : 0);
/** Probabilidad de aprobar el examen de una escuela para copiar su nivel IV. */
export const examOdds = (m: Mage, seen = false): number => clamp(bonus(m, 'exam', seen) + B.travel.examBase + (m.skills.talent - B.copy.talent[3]! + m.skills.erudition - B.copy.erudition[3]!) / B.travel.examSkill + m.skills.presence / B.travel.examPresence, 0.05, 0.95);

// --- Magíster regional (§18) ---
/** Escuelas de la región por puntos, con la del jugador si es la suya. */
export const standings = (s: GameState, region: string): { id: number; score: number }[] =>
  [...inRegion(s, region).map((r) => ({ id: r.id, score: r.score })), ...(region === s.region ? [{ id: PLAYER, score: s.score }] : [])].sort((a, b) => b.score - a.score);
export function candidates(s: GameState, region: string): number[] {
  const list = standings(s, region), n = Math.max(2, Math.ceil(list.length * B.world.candidates));
  return list.slice(0, n).map((x) => x.id).filter((id) => id !== PLAYER || (s.candidate && !!archmage(s)));
}
export const canStand = (s: GameState): boolean => { const list = standings(s, s.region); return !!archmage(s) && list.findIndex((x) => x.id === PLAYER) < Math.max(2, Math.ceil(list.length * B.world.candidates)); };
export function vacate(s: GameState, region: string, why: string): void {
  const o = s.offices[region]!;
  if (region === s.region) log(s, 3, `office.${why}`, {});
  o.holder = null; o.election = dayOf(s) + B.world.campaign;
}
function hold(s: GameState, region: string, o: Office): void {
  const w = B.world, list = standings(s, region), names = candidates(s, region), top = list[0]!.score, votes = new Map<number, number>(names.map((id) => [id, 0]));
  const voters = list.slice(0, Math.max(3, Math.round(list.length * w.voters)));
  for (const v of voters) {
    let choice: number | null = null;
    if (v.id === PLAYER) choice = s.ballot !== null && names.includes(s.ballot) ? s.ballot : s.candidate && names.includes(PLAYER) ? PLAYER : null;
    else if (names.includes(v.id)) choice = v.id;
    else {
      const r = rivalOf(s, v.id)!; let best = -1;
      for (const id of names) {
        const like = id === PLAYER ? r.attitude / 100 + 0.02 * w.council * levelOf(s, 'council') * 0.5 + (r.promised ? 0.5 : 0) : 0.3 + random(s) * 0.4;
        const score = (list.find((x) => x.id === id)!.score / top) * 0.4 + like * 0.4 + random(s) * 0.2;
        if (score > best) { best = score; choice = id; }
      }
    }
    if (choice !== null) votes.set(choice, votes.get(choice)! + 1);
  }
  const winner = [...names].sort((a, b) => votes.get(b)! - votes.get(a)!)[0]!, yes = votes.get(winner)!;
  Object.assign(o, { holder: winner, election: null, popularity: clamp(50 + 2 * yes - (voters.length - yes), 5, 99), tax: winner === PLAYER ? Math.min(o.tax, 5) : int(s, 3, 12) });
  if (region !== s.region) return;
  for (const id of names) { const r = rivalOf(s, id); if (r && s.candidate) mood(r, -5); if (r && s.ballot === id) mood(r, 8); }
  for (const r of s.rivals) r.promised = false;
  const r = rivalOf(s, winner);
  log(s, 3, r ? 'office.elected' : 'office.won', { votes: yes, total: voters.length, ...(r ? { rivalKind: r.kind, place: r.place } : {}) });
  s.ballot = null; s.candidate = false;
}
function offices(s: GameState): void {
  const day = dayOf(s), w = B.world;
  for (const region in REGIONS) {
    const o = s.offices[region]!;
    o.treasury += inRegion(s, region).reduce((t, r) => t + (3 + r.score / 1e6) * 2, 0) * (o.tax / 100);
    if (o.holder === null) { if (day >= (o.election ??= day + w.campaign)) hold(s, region, o); continue; }
    if (o.holder === PLAYER) {
      if (!archmage(s)) { vacate(s, region, 'orphan'); continue; }
      if (day % 30 === 0) o.popularity = clamp(o.popularity + (5 - o.tax) / 2, 0, 99);
      if (o.popularity <= 0) { vacate(s, region, 'deposed'); continue; }
    }
    if (o.holder !== PLAYER && (!rivalOf(s, o.holder) || chance(s, 1 / (w.termYears * YEAR)))) vacate(s, region, 'vacant');
  }
  // Visita anual del Magíster: solo si hay dónde alojarlo y no le caemos mal.
  const host = rivalOf(s, s.offices[s.region]!.holder ?? -1);
  if (day % YEAR === 200 && host && host.attitude >= 50 && levelOf(s, 'guesthouse')) {
    for (const m of s.mages) if (!m.trip) m.focus = Math.max(m.focus, Math.min(B.focus.cap, m.focus + 10));
    mood(host, 5); log(s, 2, 'office.visit', { rivalKind: host.kind, place: host.place });
  }
}
const FAIR = 268, WARES = ['wool', 'hide', 'crystal', 'cheese', 'herbs', 'healthPotion', 'parchment', 'cereal', 'silk'];
/** Lo que más se buscará en la próxima feria: se sabe con tiempo para prepararlo. */
export const fairWare = (s: GameState, day: number): string => WARES[Math.floor(noise(s.seed * 0.37 + Math.floor(day / YEAR) * 5.1) * WARES.length)]!;
/** Feria de San Miguel: un producto se paga y se cobra más durante una semana. */
function fair(s: GameState): void {
  const day = dayOf(s);
  if (s.fair && day >= s.fair.until) s.fair = null;
  if (day % YEAR !== FAIR) return;
  const product = fairWare(s, day);
  s.fair = { product, until: day + B.market.fairDays };
  log(s, 2, 'world.fair', { product });
}
export function closeWorld(s: GameState): void {
  grow(s); deliver(s); offices(s); fair(s);
  for (const p in s.glut) { s.glut[p]! *= 1 - B.market.glutFade; if (s.glut[p]! < 1) delete s.glut[p]; }
}
