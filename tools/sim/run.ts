/** Simula partidas con el jugador automático. Uso: npm run sim -- [años] [partidas] [orientación] */
import { advance, newGame } from '../../src/engine/game.ts';
import { averageFocus } from '../../src/engine/core.ts';
import { play } from './bot.ts';
import type { Orientation } from '../../src/shared/types.ts';

const years = Number(process.argv[2] ?? 5), runs = Number(process.argv[3] ?? 3);
const only = process.argv[4];
for (const orientation of (only ? [only] : ['scribes', 'herbalists', 'breeders']) as Orientation[]) for (let seed = 1; seed <= runs; seed++) {
  const s = newGame({ school: 'Prueba', seed, orientation }), t0 = performance.now(), row: string[] = [];
  for (let y = 1; y <= years; y++) {
    for (let d = 0; d < 360; d++) { play(s); advance(s, 4); }
    row.push(`a${y}: ${Math.round(s.gold)} oro, ${s.mages.length} magos, foco ${averageFocus(s).toFixed(0)}, ${s.books.filter((b) => b.pages >= b.total).length} grim., ${(s.score / 1e6).toFixed(2)} M`);
  }
  console.log(`${orientation} #${seed} (${((performance.now() - t0) / years).toFixed(0)} ms/año, ${s.graves.length} muertes, ${s.chronicle.filter((e) => e.key.startsWith('office.')).map((e) => e.key.slice(7)).join(' ') || 'sin elecciones'}, ${s.chronicle.filter((e) => e.key.startsWith('trip.out')).length} viajes, grim. III/IV ${[3, 4].map((n) => s.books.filter((b) => b.level === n && b.pages >= b.total).length).join('/')}, exámenes ${['yes', 'no'].map((k) => s.chronicle.filter((e) => e.key === `trip.exam.${k}`).length).join('/')}, ${s.creatures.length} criaturas, rivales ${Math.min(...s.rivals.map((r) => r.score / 1e6)).toFixed(1)}-${Math.max(...s.rivals.map((r) => r.score / 1e6)).toFixed(1)} M, ${s.rivals.length} escuelas, ${s.chronicle.filter((e) => e.key.startsWith('world.')).length} avisos)\n  ${row.join('\n  ')}`);
}
