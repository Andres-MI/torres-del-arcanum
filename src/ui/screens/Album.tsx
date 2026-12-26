import type { Game } from '../App.tsx';
import type { GameState } from '../../shared/types.ts';
import { ALBUM, SERIES as ORDER, found, sizeOf, type Series } from '../../engine/album.ts';
import { dateOf } from '../../engine/core.ts';
import { CREATURES, CROPS, GATHERING, RECIPES, SEASONS, SPELLS } from '../../engine/data.ts';
import { FEASTS } from '../../engine/feasts.ts';
import { bookFor } from '../../engine/game.ts';
import { mustTravel } from '../../engine/tasks.ts';
import { holders } from '../../engine/world.ts';
import { Moment } from './Chronicle.tsx';
import { BUILDING, CREATURE, CREATURE_USE, DEED, FEAST, MONTHS, PRODUCT, RARE, REGION, ROMAN, SEASON, SERIES, SPELL, line } from '../es.ts';

const list = (x: string[]) => (x.length > 1 ? `${x.slice(0, -1).join(', ')} y ${x.at(-1)}` : x[0] ?? '');
const seasons = (x: string[]) => `en ${list(x.map((k) => SEASON[k as keyof typeof SEASON].toLowerCase()))}`;
/** Nombre de una entrada y cómo se consigue. */
function entry(s: GameState, series: Series, id: string): [string, string] {
  const [a, b] = id.split(':') as [string, string];
  switch (series) {
    case 'deeds': return [DEED[id]![0], DEED[id]![1]];
    case 'beasts': return [CREATURE[id]!, `${CREATURE_USE[id]} ${CREATURES[id]!.stable ? 'Pide caballeriza.' : 'Se compra en Campo.'}`];
    case 'rare': return [RARE[id]!, `Aparece una de cada ${Math.round(1 / CREATURES[id]!.odds)} veces.`];
    case 'finds': {
      if (a === 'crop') return [`${PRODUCT[b]}, de cosecha`, `Se siembra ${seasons(CROPS[b]!.seasons)}.`];
      const g = GATHERING.find((x) => x.product === b)!, when = SEASONS.filter((_, i) => g.weights[i]! > 0);
      return [`${PRODUCT[b]}, del bosque`, `Se encuentra ${when.length === 4 ? 'todo el año' : seasons(when)}${g.moon ? `, con luna ${g.moon === 'new' ? 'nueva' : 'llena'}` : ''}.`];
    }
    case 'recipes': return a === 'made' ? [PRODUCT[b]!, `Pide Erudición ${RECIPES[b]!.erudition ?? 0}.`] : [`${PRODUCT[b]}, cinco estrellas`, s.tally[`stars.${b}`] ? `Lo mejor hasta ahora: ${s.tally[`stars.${b}`]} de 5.` : 'Las estrellas dependen de la Erudición y el Don arcano de quien la prepara.'];
    case 'works': return [BUILDING[id]![0], bookFor(id, 1) ? 'Pide el grimorio Arquitectura arcana I.' : 'Se construye en Obras.'];
    case 'feasts': { const d = dateOf(FEASTS[id]!.day * 4); return [FEAST[id]!.title, `Cae el ${d.day} de ${MONTHS[d.month - 1]}.`]; }
    case 'world': return [REGION[id]!, id === s.region ? 'Es la nuestra, pero también hay que salir a visitarla.' : 'Manda a alguien de viaje desde Mundo.'];
    default: return [`${SPELL[a]} ${ROMAN[Number(b)]}`, ''];
  }
}
const stamp = (f: { day: number | null; name?: string }): string => {
  if (f.day === null) return 'Lo conseguimos antes de empezar el libro.';
  const d = dateOf(f.day * 4);
  return `${d.day} de ${MONTHS[d.month - 1]} de ${d.year}${f.name ? `. ${f.name}` : ''}`;
};
const Gauge = ({ n, of }: { n: number; of: number }) => <span className="gauge"><i><b style={{ width: `${(n / of) * 100}%` }} /></i><span>{Math.floor((n / of) * 100)} %</span></span>;

/** Grimorios por hechizo: los que faltan dicen en qué región hay original. */
function Shelf({ s }: { s: GameState }) {
  return <ul className="shelf">{Object.entries(SPELLS).map(([id, d]) => <li key={id}><b>{SPELL[id]}</b>
    <ul className="books">{Array.from({ length: d.levels }, (_, i) => {
      const f = s.album.found[`library/${id}:${i + 1}`], key = `${id}:${i + 1}`;
      return <li key={i} data-done={!!f || undefined}><b>{ROMAN[i + 1]}</b>{f ? (f.day === null ? 'Lo tuvimos' : `${dateOf(f.day * 4).year}${f.name ? `, ${f.name.split(' de ')[0]}` : ''}`) : mustTravel(s, id, i + 1) ? [...new Set(holders(s, key).map((r) => REGION[r.region]))].slice(0, 2).join(' o ') || 'Nadie lo tiene ahora' : 'Se copia en casa'}</li>;
    })}</ul></li>)}</ul>;
}
/** Libro de la escuela: todo lo conseguido y los huecos de lo que falta. */
export function Album({ s, go }: Game) {
  const order: Series[] = ['deeds', ...ORDER.filter((x) => x !== 'deeds')], n = order.reduce((t, x) => t + found(s, x), 0), all = order.reduce((t, x) => t + sizeOf(x), 0);
  const people = s.chronicle.filter((e) => e.scene).reverse();
  return <section className="album"><h2>Libro de la escuela <small>{n} de {all}</small></h2>
    <Gauge n={n} of={all} />
    <p className="note">Aquí se va apuntando todo lo que consigue la escuela, y no se borra aunque luego se pierda. Cada hito da 2 de prestigio. Las series dan 3 al llegar a la mitad y 10 al completarse, y entonces dejan además una ventaja para siempre.</p>
    {order.map((x) => { const have = found(s, x), of = sizeOf(x), won = s.album.done[x] !== undefined; return (
      <details key={x} open={x === 'deeds' || undefined}><summary><b>{SERIES[x]![0]}</b><span>{have} de {of}</span><Gauge n={have} of={of} /></summary>
        <p>{SERIES[x]![1]}</p><p className={won ? 'won' : 'note'}>{won ? 'Ventaja conseguida' : 'Al completarla'}: {SERIES[x]![2].charAt(0).toLowerCase() + SERIES[x]![2].slice(1)}</p>
        {x === 'library' ? <Shelf s={s} /> : <ul className="stamps">{Object.keys(ALBUM[x]).map((id) => [id, s.album.found[`${x}/${id}`]] as const).sort((p, q) => Number(!!q[1]) - Number(!!p[1])).map(([id, f]) => { const [name, how] = entry(s, x, id); return <li key={id} data-got={!!f || undefined}><b>{name}</b><small>{f ? <>{x === 'deeds' && `${DEED[id]![2]} `}{stamp(f)}</> : how}</small></li>; })}</ul>}
      </details>); })}
    {people.length > 0 && <details><summary><b>Personas</b><span>{people.length}</span></summary><p className="note">Los momentos importantes de quienes han pasado por la escuela: relevos, iluminaciones y despedidas.</p><ol className="chronicle">{people.map((e, i) => <li key={i}><time>{dateOf(e.tick).year}</time><div><span>{line(e)}</span><Moment e={e} /></div></li>)}</ol></details>}
    <button className="quiet" onClick={() => go('home')}>Volver a la escuela</button></section>;
}
