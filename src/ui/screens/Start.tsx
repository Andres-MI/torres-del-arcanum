import { useState } from 'react';
import type { Orientation } from '../../shared/types.ts';
import { NAMES, REGIONS } from '../../engine/data.ts';
import { PRODUCT, REGION, SCRIPT } from '../es.ts';
import { Figure } from '../sprites/Figure.tsx';

const KINDS: [Orientation, string, string][] = [
  ['scribes', 'Escribas', 'Empiezas con biblioteca y un grimorio. De comida vas justo.'],
  ['herbalists', 'Herbolarios', 'Dos bancales y un laboratorio. Solo ha ardido una vez.'],
  ['breeders', 'Criadores', 'Gallinas de brasa y cabras de musgo. El heno, lejos de las gallinas.'],
];
const CAST = [['botanica', 'ocre'], ['tiempo', 'granate'], ['explosivo', 'azul']] as const;
export function Start({ onStart }: { onStart: (o: { school: string; orientation: Orientation; region: string }) => void }) {
  const [school, setSchool] = useState(''), [orientation, set] = useState<Orientation>('scribes'), [region, setRegion] = useState('castile-aragon');
  return (
    <form className="start" onSubmit={(e) => { e.preventDefault(); onStart({ school: school.trim() || 'Escuela sin nombre', orientation, region }); }}>
      <div className="troupe">{CAST.map(([figure, cloth]) => <Figure key={figure} look={{ figure, cloth, hair: 'cano', skin: 'clara' }} scale={1.25} label="" />)}</div>
      <h1>Torres del Arcanum</h1>
      <p>Europa, 1150. Tienes una torre, cinco magos y 10.000 monedas de oro. El anterior director dejó también una nota, pero está mojada y no se lee.</p>
      <label>Nombre de la escuela<input value={school} maxLength={40} onChange={(e) => setSchool(e.target.value)} placeholder={`Torre de ${NAMES[region]!.places[0]}`} /></label>
      <label>Región<select value={region} onChange={(e) => setRegion(e.target.value)}>{Object.keys(REGIONS).map((r) => <option key={r} value={r}>{REGION[r]}</option>)}</select></label>
      <p className="note">Escritura {SCRIPT[REGIONS[region]!.script]}. Aquí salen baratos: {REGIONS[region]!.cheap.map((p) => PRODUCT[p]!.toLowerCase()).join(' y ')}. {REGIONS[region]!.cold === 2 ? 'Inviernos muy fríos: sin Hogar de fuego se nota el doble.' : REGIONS[region]!.cold === 0 ? 'Inviernos suaves: se puede vivir sin Hogar de fuego.' : 'Inviernos corrientes.'}</p>
      <fieldset><legend>Orientación</legend>
        {KINDS.map(([id, name, text]) => <label key={id} className="choice"><input type="radio" name="o" checked={orientation === id} onChange={() => set(id)} /><span><b>{name}</b>{text}</span></label>)}
      </fieldset>
      <button className="primary">Fundar la escuela</button>
      <p className="note">El tiempo corre aunque cierres el juego: un día son dos horas reales.</p>
    </form>
  );
}
