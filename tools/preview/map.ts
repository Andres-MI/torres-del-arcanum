/** Hoja de prueba del plano: escuela nueva, a medias y completa. Uso: npm run preview:map [salida.png] */
import { writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { H, SIZE, W, draw, type View } from '../../src/ui/map/draw.ts';
import { SITES } from '../../src/engine/data.ts';
import looks from '../../data/appearance.json' with { type: 'json' };

const who = Object.values(looks.cloth).map((c) => ({ cloth: c.slice(1, 4), skin: 'd9a27a' }));
const first = ['tower', 'meditationHall', 'stoneGarden', 'dormitory', 'kitchen', 'refectory'];
/** Edificios iniciales en su sitio y el resto repartido por las parcelas libres. */
const free = SITES.flatMap((p, i) => (p.for ? [] : [i]));
const sitesFor = (ids: string[]) => { let k = 0; return Object.fromEntries(ids.map((id) => { const own = SITES.findIndex((p) => p.for === id); return [id, own >= 0 ? own : free[(k++ * 5) % free.length]!]; })); };
const make = (slot: number, season: View['season'], level: (id: string) => number, works: string[], plots: string[], people: View['people']): View => { const ids = Object.keys(SIZE).filter((id) => level(id) || works.includes(id)); return { slot, season, plots, people, graves: 4, sites: sitesFor(ids), buildings: Object.fromEntries(ids.map((id) => [id, { level: level(id), works: works.includes(id) }])) }; };
const views = [
  make(1, 'spring', (id) => (first.includes(id) ? 1 : 0), ['library'], [''], { yard: who.slice(0, 3), tower: who.slice(4, 5) }),
  make(1, 'summer', () => 1, [], ['herbs', 'cereal'], { library: who.slice(0, 2), garden: who.slice(2, 4), forest: who.slice(4, 5), mine: who.slice(5, 6), river: who.slice(6, 7) }),
  make(2, 'autumn', () => 3, ['mausoleum'], ['ripe', 'herbs', 'cereal', 'legume', 'vegetable', ''], { library: who.slice(0, 2), kitchen: who.slice(7, 8), pens: who.slice(8, 9) }),
  make(3, 'winter', () => 2, [], ['', ''], { meditationHall: who.slice(0, 6), library: who.slice(6, 8), laboratory: who.slice(8, 9), necroTower: who.slice(9, 10), summoningCircle: who.slice(10, 11), runeForge: who.slice(11, 12) }),
];
const out = new PNG({ width: W * 2, height: H * 2 });
views.forEach((v, k) => { const d = draw(v).rgba; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 4; c++) out.data[((y + Math.floor(k / 2) * H) * W * 2 + x + (k % 2) * W) * 4 + c] = d[(y * W + x) * 4 + c]!; });
writeFileSync(process.argv[2] ?? 'plano.png', PNG.sync.write(out));
