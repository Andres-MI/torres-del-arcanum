import { useState } from 'react';
import type { Orientation } from '../../shared/types.ts';
import { NAMES, REGIONS } from '../../engine/data.ts';
import { PRODUCT, REGION, SCRIPT } from '../es.ts';
import { Figure } from '../sprites/Figure.tsx';

const KINDS: [Orientation, string, string][] = [
  ['scribes', 'Escribas', 'La escuela ya tiene biblioteca y un primer grimorio, así que podrás copiar desde el primer día. A cambio, la comida habrá que buscarla.'],
  ['herbalists', 'Herbolarios', 'Empiezas con dos bancales y un laboratorio para preparar pociones, que se venden bien. El laboratorio solo ha ardido una vez.'],
  ['breeders', 'Criadores', 'Tienes un criadero con gallinas de brasa y cabras de musgo, que dan huevos y leche a diario. Conviene guardar el heno lejos de las gallinas.'],
];
const CAST = [['botanica', 'ocre'], ['tiempo', 'granate'], ['explosivo', 'azul']] as const;
export function Start({ onStart }: { onStart: (o: { school: string; orientation: Orientation; region: string }) => void }) {
  const [school, setSchool] = useState(''), [orientation, set] = useState<Orientation>('scribes'), [region, setRegion] = useState('castile-aragon');
  return (
    <form className="start" onSubmit={(e) => { e.preventDefault(); onStart({ school: school.trim() || 'Escuela sin nombre', orientation, region }); }}>
      <div className="troupe">{CAST.map(([figure, cloth]) => <Figure key={figure} look={{ figure, cloth, hair: 'cano', skin: 'clara' }} scale={1.25} label="" />)}</div>
      <h1>Torres del Arcanum</h1>
      <p>Corre el año 1150 y acabas de heredar una escuela de magia en lo alto de una peña, con buenas vistas y bastante viento. Te esperan cinco magos que no saben muy bien qué hacer y 10.000 monedas de oro, que son menos de lo que parecen.</p>
      <p>De ti depende que coman, que estudien y que, con los años, venga gente de toda Europa a aprender aquí. No hace falta saber nada para empezar: quien dirigía la escuela antes que tú te ha dejado una carta que lo explica paso a paso.</p>
      <label>Nombre de la escuela<input value={school} maxLength={40} onChange={(e) => setSchool(e.target.value)} placeholder={`Torre de ${NAMES[region]!.places[0]}`} /></label>
      <label>Región<select value={region} onChange={(e) => setRegion(e.target.value)}>{Object.keys(REGIONS).map((r) => <option key={r} value={r}>{REGION[r]}</option>)}</select></label>
      <p className="note">Aquí se usa la escritura {SCRIPT[REGIONS[region]!.script]}, y en el mercado salen baratos estos productos: {REGIONS[region]!.cheap.map((p) => PRODUCT[p]!.toLowerCase()).join(' y ')}. {REGIONS[region]!.cold === 2 ? 'Los inviernos son muy duros, y hasta que tengas un Hogar de fuego el frío hace el doble de daño. A cambio, esa estación también ayuda: la comida fresca aguanta el doble y, como las noches son tan largas, quien medita en la Vigilia recupera más maná.' : REGIONS[region]!.cold === 0 ? 'Los inviernos son tan suaves que se puede vivir sin Hogar de fuego, aunque la comida se estropea igual de rápido todo el año.' : 'Los inviernos son fríos, pero se llevan bien con un Hogar de fuego, y la comida fresca dura entonces un poco más.'}</p>
      <fieldset><legend>¿A qué se dedica la escuela?</legend>
        {KINDS.map(([id, name, text]) => <label key={id} className="choice"><input type="radio" name="o" checked={orientation === id} onChange={() => set(id)} /><span><b>{name}</b>{text}</span></label>)}
      </fieldset>
      <button className="primary">Fundar la escuela</button>
      <p className="note">La escuela sigue con su vida aunque cierres el juego. Cada día suyo dura dos horas de las tuyas.</p>
    </form>
  );
}
