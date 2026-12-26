import { useEffect, useRef, useState, type MouseEvent } from 'react';
import type { GameState, Mage } from '../../shared/types.ts';
import { dayOf, freeSites, seasonOf } from '../../engine/core.ts';
import { LOOKS, ROOFS, SITES } from '../../engine/data.ts';
import { BUILDING, OUTSIDE } from '../es.ts';
import { FREE, H, PLACES, W, draw, lotAt, project, type Place, type View } from './draw.ts';

const nameOf = (p: Place) => OUTSIDE[p]?.[0] ?? BUILDING[p]![0];
const LABEL: Partial<Record<Place, [number, number]>> = { river: [356, 70], garden: [106, 326], mine: [236, -76], forest: [-120, 60], yard: [144, 152] };
const css = (x: number, y: number) => ({ left: `${Math.max(9, Math.min(91, (x / W) * 100))}%`, top: `${(y / H) * 100}%` });
/** Centro de cada lugar, para su botón y su rótulo; null si aún no está en el plano. */
const spot = (p: Place, sites: Record<string, number>) => {
  const at = sites[p]; if (LABEL[p]) return css(...project(...LABEL[p])); if (at === undefined) return null;
  const l = lotAt(p, at); return css(...project(l.x + l.w / 2, l.y + l.d / 2, l.h / 2));
};

/** Último dibujo, para no repetirlo al volver a esta pantalla. */
let last: { key: string; map: ReturnType<typeof draw> } | undefined;
/** Lo que se toca: un lugar o el número de una parcela libre. */
export type Hit = Place | number;
export function SchoolMap({ s, at, onOpen, placing }: { s: GameState; at: Partial<Record<Place, Mage[]>>; onOpen: (p: Hit) => void; placing: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), frame = useRef<HTMLDivElement>(null), [hover, setHover] = useState<Hit | null>(null), [names, setNames] = useState(false), [whole, setWhole] = useState(false), places = useRef<Uint8Array | null>(null);
  const view: View = {
    slot: s.tick % 4, season: seasonOf(dayOf(s)),
    buildings: Object.fromEntries(Object.entries(s.buildings).map(([id, b]) => [id, { level: b.level, works: !!b.work, ...(b.ornament && { ornament: b.ornament }), ...(b.roof && { roof: ROOFS.colors[b.roof]! }) }])),
    sites: s.sites,
    plots: s.plots.map((p) => (p.phase === 'harvest' ? 'ripe' : p.phase === 'growing' ? p.crop! : '')),
    graves: Math.min(9, s.graves.length),
    people: Object.fromEntries(Object.entries(at).map(([p, list]) => [p, list.map((m) => ({ cloth: LOOKS.cloth[m.look.cloth]!.slice(1, 4), skin: LOOKS.skin[m.look.skin]!.at(-2)! }))])),
  };
  const key = JSON.stringify(view);
  // El dibujo tarda: se hace después de pintar la pantalla para no bloquearla.
  useEffect(() => {
    const show = () => { places.current = last!.map.places; ref.current?.getContext('2d')!.putImageData(new ImageData(last!.map.rgba, W, H), 0, 0); };
    if (last?.key === key) { show(); return; }
    const id = setTimeout(() => { last = { key, map: draw(JSON.parse(key) as View) }; show(); }, 30);
    return () => clearTimeout(id);
  }, [key]);
  // En el móvil el plano se ve ampliado y se arrastra: empieza centrado.
  useEffect(() => { const f = frame.current!; f.scrollLeft = (f.scrollWidth - f.clientWidth) / 2; }, [whole, names]);
  /** Lugar bajo el puntero, con unos píxeles de margen para los dedos. */
  const hit = (e: MouseEvent): Hit | null => {
    const r = ref.current!.getBoundingClientRect(), x = Math.floor(((e.clientX - r.left) / r.width) * W), y = Math.floor(((e.clientY - r.top) / r.height) * H), yard = PLACES.indexOf('yard') + 1;
    let first = 0;
    for (const [dx, dy] of [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]] as const) {
      const X = x + dx, Y = y + dy, n = X >= 0 && Y >= 0 && X < W && Y < H ? places.current?.[Y * W + X] ?? 0 : 0;
      if (n >= FREE) return n - FREE;
      if (n && n !== yard) return PLACES[n - 1]!;
      first ||= n;
    }
    return first ? PLACES[first - 1]! : null;
  };
  return (
    <div className="map">
      <div className="frame" ref={frame}><div className="plan" data-names={names || undefined} data-whole={(whole && !names) || undefined}>
        <canvas ref={ref} width={W} height={H} aria-hidden="true" style={{ cursor: hover ? 'pointer' : 'default' }} onMouseMove={(e) => setHover(hit(e))} onMouseLeave={() => setHover(null)} onClick={(e) => { const p = hit(e); if (p !== null) onOpen(p); }} />
        {PLACES.map((p) => [p, spot(p, s.sites)] as const).filter(([, at]) => at).map(([p, where]) => <button key={p} style={where!} data-on={hover === p || undefined} onClick={() => onOpen(p)}>{nameOf(p)}{at[p] && <span className="sr">, {at[p].length} {at[p].length === 1 ? 'persona' : 'personas'}</span>}</button>)}
        {freeSites(s).map((i) => <button key={i} className="plot" style={css(...project(SITES[i]!.x, SITES[i]!.y))} data-on={hover === i || placing || undefined} onClick={() => onOpen(i)}>{placing ? 'Aquí' : 'Parcela libre'}</button>)}
      </div></div>
      <div className="row"><button className="quiet narrow" onClick={() => { setWhole(names || !whole); setNames(false); }}>{whole && !names ? 'Acercar' : 'Ver entero'}</button><button className="quiet" onClick={() => setNames(!names)}>{names ? 'Ocultar nombres' : 'Ver nombres'}</button></div>
    </div>
  );
}
