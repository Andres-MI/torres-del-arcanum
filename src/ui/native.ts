/** Lo que solo existe en la app instalada: avisos programados, botón Atrás y compartir la copia. En el navegador no hace nada. */
import { Capacitor } from '@capacitor/core';
import type { Save } from './save.ts';
import { alerts } from '../engine/forecast.ts';
import { alertText } from './es.ts';

export const isApp = Capacitor.isNativePlatform();
const KEY = 'avisos';
export const wantsAlerts = (): boolean => { try { return localStorage.getItem(KEY) === 'si'; } catch { return false; } };

/** Activa o quita los avisos. Devuelve si han quedado activos. */
export async function setAlerts(on: boolean): Promise<boolean> {
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  const ok = on && (await LocalNotifications.requestPermissions()).display === 'granted';
  localStorage.setItem(KEY, ok ? 'si' : 'no');
  if (!ok) await clear();
  return ok;
}
async function clear(): Promise<void> {
  const { LocalNotifications } = await import('@capacitor/local-notifications'), { notifications } = await LocalNotifications.getPending();
  if (notifications.length) await LocalNotifications.cancel({ notifications: notifications.map(({ id }) => ({ id })) });
}
/** Programa los avisos de los próximos tres días. Se llama al dejar la app: hasta que vuelva, nada puede cambiar. */
export async function planAlerts(save: Save): Promise<void> {
  if (!isApp || !wantsAlerts()) return;
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  await clear();
  const list = alerts(save.state, save.realMs, Date.now());
  if (list.length) await LocalNotifications.schedule({ notifications: list.map(({ at, entry }, i) => ({ id: i + 1, title: save.state.school, body: alertText(entry), isExactNotification: false, schedule: { at: new Date(at), allowWhileIdle: true } })) });
}
export async function dropAlerts(): Promise<void> { if (isApp && wantsAlerts()) await clear(); }

/** El botón Atrás cierra la hoja abierta, luego vuelve al plano y por último sale. */
export function onBack(home: () => boolean): () => void {
  if (!isApp) return () => {};
  const link = import('@capacitor/app').then(({ App }) => App.addListener('backButton', () => {
    const sheet = [...document.querySelectorAll('dialog[open]')].at(-1);
    if (sheet) sheet.dispatchEvent(new Event('cancel', { cancelable: true }));
    else if (!home()) void App.minimizeApp();
  }));
  return () => void link.then((l) => l.remove());
}
export async function saveCopy(name: string, text: string): Promise<void> {
  if (isApp) {
    const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')]);
    const { uri } = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 });
    await Share.share({ title: name, files: [uri] }).catch(() => {}); // cancelar no es un error
    return;
  }
  const a = document.createElement('a'), url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
