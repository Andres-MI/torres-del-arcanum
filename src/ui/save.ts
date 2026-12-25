/** Guardado en IndexedDB: una partida, con la hora real de la última franja simulada. */
import type { GameState } from '../shared/types.ts';
export type Save = { state: GameState; realMs: number; seenTick: number };

const open = (): Promise<IDBDatabase> => new Promise((ok, no) => {
  const r = indexedDB.open('torres-del-arcanum', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('saves');
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const run = async <T,>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> => {
  const db = await open();
  return new Promise((ok, no) => {
    const tx = db.transaction('saves', mode), r = f(tx.objectStore('saves'));
    tx.oncomplete = () => { db.close(); ok(r.result); };
    tx.onerror = tx.onabort = () => { db.close(); no(tx.error); };
  });
};
export const load = (): Promise<Save | undefined> => run('readonly', (s) => s.get('main') as IDBRequest<Save | undefined>);
export const store = (v: Save): Promise<IDBValidKey> => run('readwrite', (s) => s.put(v, 'main'));
export const erase = (): Promise<undefined> => run('readwrite', (s) => s.delete('main'));
