/** Instalación desde el navegador (PWA): funcionamiento sin conexión y botón de instalar. */
type Prompt = Event & { prompt: () => Promise<unknown> };
let waiting: Prompt | null = null;
const listeners = new Set<() => void>();
export const watchInstall = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const canInstall = (): boolean => !!waiting;
export async function install(): Promise<void> { const p = waiting; waiting = null; await p?.prompt(); listeners.forEach((f) => f()); }
export const isInstalled = (): boolean => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
export const isApple = (): boolean => /iPhone|iPad/.test(navigator.userAgent) || (navigator.userAgent.includes('Mac') && navigator.maxTouchPoints > 1);

export function startPwa(): void {
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); waiting = e as Prompt; listeners.forEach((f) => f()); });
  // El navegador podría borrar la partida si le falta espacio; así se le pide que no.
  void navigator.storage?.persist?.().catch(() => {});
  if (import.meta.env.PROD && location.protocol === 'https:' || import.meta.env.PROD && location.hostname === 'localhost') navigator.serviceWorker?.register('./sw.js').catch(() => {});
}
