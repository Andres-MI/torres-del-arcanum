import { useEffect, useRef, useState, type MouseEvent } from 'react';
import type { GameState, Mage } from '../../shared/types.ts';
import { dayOf, seasonOf } from '../../engine/core.ts';
import { LOOKS } from '../../engine/data.ts';
import { BUILDING, OUTSIDE } from '../es.ts';
import { H, LOTS, PLACES, SPOTS, W, draw, project, type Place, type View } from './draw.ts';

const nameOf = (p: Place) => OUTSIDE[p]?.[0] ?? BUILDING[p]![0];
const LABEL: Partial<Record<Place, [number, number]>> = { river: [316, 60], garden: [96, 312], mine: [220, -84], forest: [-120, 40], cellar: [134, 188], granary: [66, 226], mausoleum: [186, 208], stoneGarden: [206, 136], kitchen: [66, 176] };
/** Centro de cada lugar, para su botón y su rótulo. */
const spot = (p: Place) => { const l = LABEL[p] ? undefined : LOTS[p], [x, y] = l ? project(l.x + l.w / 2, l.y + l.d / 2, l.h / 2) : project(...(LABEL[p] ?? SPOTS[p])); return { left: `${Math.max(9, Math.min(91, (x / W) * 100))}%`, top: `${(y / H) * 100}%` }; };

export function SchoolMap({ s, at, onOpen }: { s: GameState; at: Partial<Record<Place, Mage[]>>; onOpen: (p: Place) => void }) {
  const ref = useRef<HTMLCanvasElement>(null), frame = useRef<HTMLDivElement>(null), [hover, setHover] = useState<Place | null>(null), [names, setNames] = useState(false), [whole, setWhole] = useState(false), places = useRef<Uint8Array | null>(null);
  const view: View = {
    slot: s.tick % 4, season: seasonOf(dayOf(s)),
    buildings: Object.fromEntries(Object.entries(s.buildings).map(([id, b]) => [id, { level: b.level, works: !!b.work }])),
    plots: s.plots.map((p) => (p.phase === 'harvest' ? 'ripe' : p.phase === 'growing' ? p.crop! : '')),
    graves: Math.min(9, s.graves.length),
    people: Object.fromEntries(Object.entries(at).map(([p, list]) => [p, list.map((m) => ({ cloth: LOOKS.cloth[m.look.cloth]!.slice(1, 4), skin: LOOKS.skin[m.look.skin]!.at(-2)! }))])),
  };
  const key = JSON.stringify(view);
  // El dibujo tarda: se hace después de pintar la pantalla para no bloquearla.
  useEffect(() => {
    const id = setTimeout(() => { const map = draw(JSON.parse(key) as View); places.current = map.places; ref.current?.getContext('2d')!.putImageData(new ImageData(map.rgba, W, H), 0, 0); }, 30);
    return () => clearTimeout(id);
  }, [key]);
  // En el móvil el plano se ve ampliado y se arrastra: empieza centrado.
  useEffect(() => { const f = frame.current!; f.scrollLeft = (f.scrollWidth - f.clientWidth) / 2; }, [whole, names]);
  /** Lugar bajo el puntero, con unos píxeles de margen para los dedos. */
  const hit = (e: MouseEvent): Place | null => {
    const r = ref.current!.getBoundingClientRect(), x = Math.floor(((e.clientX - r.left) / r.width) * W), y = Math.floor(((e.clientY - r.top) / r.height) * H), yard = PLACES.indexOf('yard') + 1;
    let first = 0;
    for (const [dx, dy] of [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]] as const) {
      const X = x + dx, Y = y + dy, n = X >= 0 && Y >= 0 && X < W && Y < H ? places.current?.[Y * W + X] ?? 0 : 0;
      if (n && n !== yard) return PLACES[n - 1]!;
      first ||= n;
    }
    return first ? PLACES[first - 1]! : null;
  };
  return (
    <div className="map">
      <div className="frame" ref={frame}><div className="plan" data-names={names || undefined} data-whole={(whole && !names) || undefined}>
        <canvas ref={ref} width={W} height={H} aria-hidden="true" style={{ cursor: hover ? 'pointer' : 'default' }} onMouseMove={(e) => setHover(hit(e))} onMouseLeave={() => setHover(null)} onClick={(e) => { const p = hit(e); if (p) onOpen(p); }} />
        {PLACES.map((p) => <button key={p} style={spot(p)} data-on={hover === p || undefined} onClick={() => onOpen(p)}>{nameOf(p)}{at[p] && <span className="sr">, {at[p].length} {at[p].length === 1 ? 'persona' : 'personas'}</span>}</button>)}
      </div></div>
      <div className="row"><button className="quiet narrow" onClick={() => { setWhole(names || !whole); setNames(false); }}>{whole && !names ? 'Acercar' : 'Ver entero'}</button><button className="quiet" onClick={() => setNames(!names)}>{names ? 'Ocultar nombres' : 'Ver nombres'}</button></div>
    </div>
  );
}
