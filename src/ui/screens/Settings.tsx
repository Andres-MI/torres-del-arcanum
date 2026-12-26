import { useEffect, useState } from 'react';
import type { GameState } from '../../shared/types.ts';
import { canInstall, install, isApple, isInstalled, watchInstall } from '../install.ts';
import { isApp, saveCopy, setAlerts, wantsAlerts } from '../native.ts';

type Props = { s: GameState; skip: (ticks: number) => void; onImport: (s: GameState) => void; onErase: () => void; onSample: () => void; onGuide: () => void; onError: (t: string) => void; onAlerts: () => void };
export function Settings({ s, skip, onImport, onErase, onError, onSample, onGuide, onAlerts }: Props) {
  const [sure, setSure] = useState(false);
  const [warn, setWarn] = useState(wantsAlerts), [ready, setReady] = useState(canInstall);
  useEffect(() => watchInstall(() => setReady(canInstall())), []);
  const download = () => { saveCopy('torres-del-arcanum.json', JSON.stringify(s)).catch(() => onError('No se pudo guardar la copia.')); };
  const toggle = async () => {
    const want = !warn, on = await setAlerts(want).catch(() => false);
    setWarn(on);
    if (on) onAlerts(); else if (want) onError('El móvil no da permiso para avisar. Se cambia en sus ajustes, en Notificaciones.');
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
      <section><h3>Ayuda</h3><p>La carta de bienvenida explica lo básico paso a paso.</p><div className="row"><button onClick={onGuide}>Volver a leer la carta</button></div></section>
      <section><h3>Partida</h3><p>Se guarda sola en este dispositivo.</p><div className="row"><button onClick={download}>{isApp ? 'Enviar copia' : 'Descargar copia'}</button><label className="file">Cargar copia<input type="file" accept=".json,application/json" onChange={(e) => void read(e.target.files?.[0])} /></label></div></section>
      <section><h3>Avisos</h3>{isApp ? <><label className="check"><input type="checkbox" checked={warn} onChange={() => void toggle()} />Avisar de lo importante</label><p className="note">Como mucho uno al día, entre las 9 y las 22. Si algo va a salir mal, se avisa antes de que ocurra.</p></> : <p className="note">El navegador no puede avisar con el juego cerrado. Para eso hace falta la app de Android.</p>}</section>
      {!isApp && !isInstalled() && <section><h3>Instalar</h3>{ready ? <button onClick={() => void install()}>Instalar en este dispositivo</button> : <p className="note">{isApple() ? 'En Safari: Compartir y después «Añadir a pantalla de inicio».' : 'En el menú del navegador, elige «Instalar» o «Añadir a pantalla de inicio». Hace falta abrir el juego desde su página web.'}</p>}</section>}
      <section><h3>Modo de prueba</h3><p>Adelanta el tiempo para probar el juego. No estará en la versión final.</p><div className="row">{([['Una franja', 1], ['Un día', 4], ['Una semana', 28], ['Un mes', 120]] as const).map(([t, n]) => <button key={n} onClick={() => skip(n)}>{t}</button>)}<button onClick={onSample}>Construirlo todo y dar 50.000 de oro</button></div></section>
      <section><h3>Empezar de nuevo</h3><button className="danger" onClick={() => (sure ? onErase() : setSure(true))}>{sure ? 'Confirmar: se borra esta escuela' : 'Borrar la partida'}</button></section></>
  );
}
