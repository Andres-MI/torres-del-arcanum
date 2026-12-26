import { useCallback, useEffect, useRef, useState } from 'react';
import type { Command, GameState } from '../shared/types.ts';
import { advance, apply, newGame, pendingTicks, upgrade } from '../engine/game.ts';
import { attend } from '../engine/steward.ts';
import { dateOf, seasonOf, moonOf, dayOf } from '../engine/core.ts';
import { ERROR, MONTHS, MOON, SEASON, SLOTS } from './es.ts';
import { erase, load, store, type Save } from './save.ts';
import { onBack, planAlerts } from './native.ts';
import { Home } from './screens/Home.tsx';
import { Mages } from './screens/Mages.tsx';
import { Works } from './screens/Works.tsx';
import { Stores } from './screens/Stores.tsx';
import { Land } from './screens/Land.tsx';
import { Library } from './screens/Library.tsx';
import { World } from './screens/World.tsx';
import { Album } from './screens/Album.tsx';
import { Settings } from './screens/Settings.tsx';
import { Tip } from './screens/Guide.tsx';
import { Start } from './screens/Start.tsx';
import { Chronicle } from './screens/Chronicle.tsx';

const SLOT_MS = 30 * 60 * 1000;
export type Game = { s: GameState; act: (c: Command) => boolean; go: (tab: Tab) => void; /** Elegir en el plano la parcela de un edificio nuevo. */ place: (building: string | null) => void };
export type Tab = 'home' | 'mages' | 'works' | 'stores' | 'land' | 'library' | 'world' | 'settings' | 'album';
const TABS: [Tab, string][] = [['home', 'Escuela'], ['mages', 'Magos'], ['works', 'Obras'], ['stores', 'Almacén'], ['land', 'Campo'], ['library', 'Libros'], ['world', 'Mundo']];

/** Pone la partida al día con las franjas que han pasado en tiempo real. */
export function catchUp(save: Save, now: number): Save {
  const n = pendingTicks(save.realMs, now);
  if (!n) return save;
  const state = structuredClone(save.state);
  advance(state, n);
  return { ...save, state, realMs: save.realMs + n * SLOT_MS };
}

/** Solo para probar: todos los edificios, oro y magos con habilidad para especializarse. */
function sample(old: GameState): GameState {
  const s = structuredClone(old);
  if (s.hiring) apply(s, { type: 'hire', id: null });
  for (const b of Object.values(s.buildings)) { b.level = Math.max(1, b.level); b.work = null; }
  upgrade(s); s.gold += 50_000;
  for (const m of s.mages) if (m.rank !== 'apprentice') for (const k of ['vigor', 'dexterity', 'talent', 'erudition'] as const) m.skills[k] = Math.max(65, m.skills[k]);
  if (!s.graves.length) for (const name of ['Anselm de Reims', 'Hilda de York', 'Bernat de Vic']) s.graves.push({ name, day: 0, age: 71, enlightened: false });
  return s;
}

export function App() {
  const [save, setSave] = useState<Save | null | undefined>(undefined);
  const [tab, setTab] = useState<Tab>('home');
  const [reading, setReading] = useState(false);
  const [placing, setPlacing] = useState<string | null>(null);
  const [toast, setToast] = useState('');
  const ref = useRef(save), plan = useRef<ReturnType<typeof setTimeout>>(undefined);
  const put = useCallback((v: Save) => {
    ref.current = v; setSave(v);
    store(v).catch(() => setToast('No se ha podido guardar la partida en este dispositivo. Haz una copia en Ajustes por si acaso.'));
    // Los avisos se rehacen al dejar de tocar cosas: cada orden cambia lo que va a pasar.
    clearTimeout(plan.current); plan.current = setTimeout(() => void planAlerts(v).catch(() => {}), 2000);
  }, []);
  const where = useRef(tab); where.current = tab;
  useEffect(() => onBack(() => { if (where.current === 'home') return false; setPlacing(null); setTab('home'); return true; }), []);

  useEffect(() => {
    load().then((v) => {
      if (!v) { ref.current = null; setSave(null); return; }
      const next = catchUp({ ...v, state: upgrade(v.state) }, Date.now());
      attend(next.state);
      put(next);
      setReading(next.state.chronicle.some((e) => e.tick >= next.seenTick));
    }).catch(() => { ref.current = null; setSave(null); setToast('No se ha podido leer la partida guardada.'); });
  }, [put]);
  useEffect(() => {
    const tick = () => {
      const v = ref.current;
      if (!v) return;
      const next = catchUp(v, Date.now());
      if (next === v) return;
      if (!document.hidden) attend(next.state);
      put(next);
      if (next.state.tick - v.state.tick > 1) setReading(true);
    };
    const id = setInterval(tick, 10_000);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', tick); };
  }, [put]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(id);
  }, [toast]);

  if (save === undefined) return null;
  const message = <div role="status" className="toast" hidden={!toast}>{toast}</div>;
  const begin = (state: GameState) => { put({ state, realMs: Date.now(), seenTick: Math.max(1, state.tick) }); setTab('home'); window.scrollTo(0, 0); };
  if (save === null) return <>{message}<Start onStart={(o) => begin(newGame({ ...o, recruit: true, seed: crypto.getRandomValues(new Int32Array(1))[0]! }))} /></>;

  const s = save.state, d = dateOf(s.tick), day = dayOf(s);
  const act = (c: Command) => {
    const state = structuredClone(ref.current!.state), r = apply(state, c);
    if (!r.ok) { setToast(ERROR[r.error] ?? 'Eso no se puede hacer ahora mismo.'); return false; }
    put({ ...ref.current!, state });
    return true;
  };
  const go = (t: Tab) => { setTab(t); setPlacing(null); window.scrollTo(0, 0); };
  const game: Game = { s, act, go, place: (b) => { setPlacing(b); setTab('home'); window.scrollTo(0, 0); } };
  const closeChronicle = () => { setReading(false); put({ ...ref.current!, seenTick: ref.current!.state.tick }); };
  const skip = (ticks: number) => {
    if (ref.current!.state.hiring) { setToast(ERROR.hiring!); return; }
    const state = structuredClone(ref.current!.state);
    advance(state, ticks); put({ ...ref.current!, state }); setReading(true);
  };
  return (
    <div className="app" data-slot={d.slot}>
      <header>
        <div>
          <h1>{s.school}</h1>
          <p>{d.day} de {MONTHS[d.month - 1]} de {d.year}. {SLOTS[d.slot]}, {SEASON[seasonOf(day)].toLowerCase()}, {MOON[moonOf(day)]}</p>
        </div>
        <div className="purse"><b>{Math.floor(s.gold).toLocaleString('es')}</b> oro</div>
        <button className="quiet" onClick={() => go('settings')}>Ajustes</button>
      </header>
      <main key={tab}>
        {tab !== 'settings' && tab !== 'mages' && !placing && !reading && !s.hiring && <Tip s={s} act={act} id={tab} />}
        {tab === 'home' && <Home {...game} placing={placing} openChronicle={() => setReading(true)} />}
        {tab === 'mages' && <Mages {...game} />}
        {tab === 'works' && <Works {...game} />}
        {tab === 'stores' && <Stores {...game} />}
        {tab === 'land' && <Land {...game} />}
        {tab === 'library' && <Library {...game} />}
        {tab === 'world' && <World {...game} />}
        {tab === 'album' && <Album {...game} />}
        {tab === 'settings' && <Settings s={s} skip={skip} onImport={(v) => begin(upgrade(v))} onGuide={(on) => { if (act({ type: 'guide', on }) && on) go('home'); }} onSample={() => begin(sample(ref.current!.state))} onError={setToast} onAlerts={() => void planAlerts(ref.current!)} onErase={() => { void erase().then(() => { ref.current = null; setSave(null); }, () => setToast('No se pudo borrar la partida.')); }} />}
      </main>
      <nav>{TABS.map(([id, label]) => <button key={id} disabled={!!s.hiring && id !== 'home'} aria-current={tab === id ? 'page' : undefined} onClick={() => go(id)}>{label}</button>)}</nav>
      {reading && <Chronicle s={s} since={save.seenTick} onClose={closeChronicle} />}
      {message}
    </div>
  );
}
