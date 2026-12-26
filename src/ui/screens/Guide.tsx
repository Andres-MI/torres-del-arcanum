import { useEffect, type ReactNode } from 'react';
import type { Game } from '../App.tsx';
import { levelOf } from '../../engine/core.ts';
import { ADVICE, MENTOR, TIPS } from '../es.ts';
import { Figure } from '../sprites/Figure.tsx';

const LOOK = { figure: 'dormilon', cloth: 'noche', hair: 'cano', skin: 'clara' };
/** Baltasar diciendo algo, con su retrato. */
export function Says({ children }: { children: ReactNode }) {
  return <div className="says"><Figure look={LOOK} label={MENTOR} /><div>{children}</div></div>;
}
/** Consejo pequeño que sale la primera vez que se entra en una sección y señala de qué habla. No bloquea la pantalla. */
export function Tip({ s, act, id }: Pick<Game, 's' | 'act'> & { id: string }) {
  const tip = s.guide && !s.guide.includes(id) ? TIPS[id] : undefined, building = levelOf(s, 'library') ? 'workshop' : 'library';
  const point = tip?.point?.replace('{building}', building);
  useEffect(() => {
    const el = point ? document.querySelector<HTMLElement>(`main ${point}`) : null;
    if (!el) return;
    el.dataset.pointed = '';
    // Si lo señalado queda debajo del consejo, se sube a la vista.
    const id = requestAnimationFrame(() => { if (el.getBoundingClientRect().top > innerHeight * 0.45) el.scrollIntoView({ block: 'start' }); });
    return () => { cancelAnimationFrame(id); delete el.dataset.pointed; };
  }, [point]);
  if (!tip) return null;
  return (
    <aside className="tip" aria-label={`Consejo de ${MENTOR}`}>
      <Says><p>{tip.text.replace('{gold}', Math.floor(s.gold).toLocaleString('es')).replace('{advice}', ADVICE[building]!)}</p></Says>
      <div className="row"><button onClick={() => act({ type: 'guide', tip: id })}>Entendido</button><button className="quiet" onClick={() => act({ type: 'guide', on: false })}>No quiero más consejos</button></div>
    </aside>
  );
}
