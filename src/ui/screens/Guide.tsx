import type { Game, Tab } from '../App.tsx';
import type { GameState, Schedule } from '../../shared/types.ts';
import { levelOf } from '../../engine/core.ts';
import { ADVICE, LETTER } from '../es.ts';

/** Dónde se hace cada paso y cuándo está hecho. Los que no tienen `done` solo se leen. */
export const STEPS: { tab: Tab; to: string; done?: (s: GameState) => boolean }[] = [
  { tab: 'home', to: 'Ir a la escuela' },
  { tab: 'mages', to: 'Ir a Magos', done: (s) => s.mages.every((m) => m.trip || m.schedule.some(Boolean)) },
  { tab: 'mages', to: 'Ir a Magos', done: (s) => s.mages.every((m) => m.trip || m.schedule.filter((t) => t?.kind === 'meditate').length > 1) },
  { tab: 'stores', to: 'Ir a Almacén' },
  { tab: 'works', to: 'Ir a Obras', done: (s) => Object.values(s.buildings).some((b) => b.work) },
  { tab: 'home', to: 'Ir a la escuela' },
];
/** Carta de quien dirigía antes la escuela: se queda arriba mientras se sigue y se puede cerrar cuando se quiera. */
export function Guide({ s, act, go, tab }: Pick<Game, 's' | 'act' | 'go'> & { tab: Tab }) {
  const n = s.guide ?? 0, step = STEPS[n], page = LETTER[n];
  if (!step || !page) return null;
  const done = !!step.done?.(s), last = n === STEPS.length - 1;
  const next = () => { if (act({ type: 'guide', step: last ? null : n + 1 })) go(last ? 'home' : STEPS[n + 1]!.tab); };
  // Rellena solo lo que está vacío, empezando por la noche.
  const rest = () => { for (const m of s.mages) if (!m.trip) { const day = [...m.schedule]; for (let i = 3; i >= 0 && day.filter((t) => t?.kind === 'meditate').length < 2; i--) day[i] ??= { kind: 'meditate' }; act({ type: 'setSchedule', mageIds: [m.id], schedule: day as Schedule }); } };
  return (
    <section className="letter" aria-label="Carta de bienvenida"><h2>{page.title}</h2>
      {done ? <p>{page.done}</p> : page.text.map((t) => <p key={t}>{t.replace('{advice}', ADVICE[levelOf(s, 'library') ? 'workshop' : 'library']!).replace('{gold}', Math.floor(s.gold).toLocaleString('es'))}</p>)}
      <div className="row">
        {tab !== step.tab && !done ? <button className="primary" onClick={() => go(step.tab)}>{step.to}</button> : (done || !step.done) && <button className="primary" onClick={next}>{last ? 'Empezar' : 'Seguir leyendo'}</button>}
        {n === 2 && !done && <button onClick={rest}>Que mediten en las horas libres</button>}
        {step.done && !done && <button onClick={next}>Más tarde</button>}
        {!last && <button className="quiet" onClick={() => act({ type: 'guide', step: null })}>Guardar la carta</button>}</div>
      <small>Página {n + 1} de {STEPS.length}</small></section>
  );
}
