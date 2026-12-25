import { useEffect, useRef } from 'react';
import type { Appearance } from '../../shared/types.ts';
import { recolor } from './recolor.ts';

const urls = import.meta.glob<string>('../../../assets/sprites/{magos,reclutas,mascaras}/*.png', { eager: true, query: '?url', import: 'default' });
const find = (figure: string, mask: boolean) => Object.entries(urls).find(([p]) => p.endsWith(`/${figure}.png`) && p.includes('/mascaras/') === mask)![1];
const cache = new Map<string, Promise<ImageData>>();
const pixels = (url: string): Promise<ImageData> => {
  if (!cache.has(url)) cache.set(url, new Promise((ok, no) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = 80;
      const x = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' })!; x.drawImage(img, 0, 0); ok(x.getImageData(0, 0, 80, 80));
    };
    img.onerror = no; img.src = url;
  }));
  return cache.get(url)!;
};

/** Un mago pintado con sus colores. */
export function Figure({ look, scale = 1, label }: { look: Appearance; scale?: number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { figure, cloth, hair, skin } = look;
  useEffect(() => {
    let live = true;
    void Promise.all([pixels(find(figure, false)), pixels(find(figure, true))]).then(([sprite, m]) => {
      if (!live || !ref.current) return;
      const mask = Array.from({ length: 6400 }, (_, i) => m.data[i * 4]!);
      const out = new ImageData(80, 80); out.data.set(recolor(sprite.data, mask, { figure, cloth, hair, skin }));
      ref.current.getContext('2d')!.putImageData(out, 0, 0);
    });
    return () => { live = false; };
  }, [figure, cloth, hair, skin]);
  return <canvas ref={ref} width={80} height={80} className="figure" style={{ width: 80 * scale, height: 80 * scale }} role="img" aria-label={label} />;
}
