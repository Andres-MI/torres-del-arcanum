import { useState } from 'react';
import type { GameState } from '../../shared/types.ts';

type Props = { s: GameState; skip: (ticks: number) => void; onImport: (s: GameState) => void; onErase: () => void; onSample: () => void; onError: (t: string) => void };
export function Settings({ s, skip, onImport, onErase, onError, onSample }: Props) {
  const [sure, setSure] = useState(false);
  const download = () => {
    const a = document.createElement('a'), url = URL.createObjectURL(new Blob([JSON.stringify(s)], { type: 'application/json' }));
    a.href = url; a.download = 'torres-del-arcanum.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const read = async (f?: File) => {
    if (!f) return;
    try {
      const v = JSON.parse(await f.text()) as GameState;
      if (v.version !== 1 || !Array.isArray(v.mages) || !Array.isArray(v.chronicle) || !v.store || !v.buildings || !Number.isInteger(v.tick)) throw new Error();
      onImport(v);
    } catch { onError('Ese archivo no es una partida válida.'); }
  };
  return (
    <><h2>Ajustes</h2>
      <section><h3>Partida</h3><p>Se guarda sola en este dispositivo.</p><div className="row"><button onClick={download}>Descargar copia</button><label className="file">Cargar copia<input type="file" accept=".json,application/json" onChange={(e) => void read(e.target.files?.[0])} /></label></div></section>
      <section><h3>Modo de prueba</h3><p>Adelanta el tiempo para probar el juego. No estará en la versión final.</p><div className="row">{([['Una franja', 1], ['Un día', 4], ['Una semana', 28], ['Un mes', 120]] as const).map(([t, n]) => <button key={n} onClick={() => skip(n)}>{t}</button>)}<button onClick={onSample}>Construirlo todo y dar 50.000 de oro</button></div></section>
      <section><h3>Empezar de nuevo</h3><button className="danger" onClick={() => (sure ? onErase() : setSure(true))}>{sure ? 'Confirmar: se borra esta escuela' : 'Borrar la partida'}</button></section></>
  );
}
