# Torres del Arcanum

Juego de gestión en tiempo real: diriges una escuela de magia en la Europa medieval.
Organiza el día de tus magos, copia hechizos en otras escuelas, recolecta ingredientes, cría e invoca criaturas, destila pociones y asciende hasta Archimago Supremo.

> Estado: fase 2 jugable. Ocho regiones con 96 escuelas rivales, viajes, cartas, trueque y elecciones a Magíster. La escuela empieza vacía y el anterior director ayuda a elegir a los cinco primeros magos y a conocer cada sección. Cada mago tiene su pasado y sus rasgos. Un tablero propone metas y los edificios se mejoran y se adornan. El libro de la escuela guarda lo conseguido y enseña lo que falta. El año tiene ocho fechas señaladas, de Carnaval a Navidad, y la crónica guarda un relato breve de las despedidas, los relevos y las iluminaciones.

## Probarlo
```
npm install
npm run dev
```
En Ajustes hay un modo de prueba que adelanta el tiempo.

| Orden | Qué hace |
|---|---|
| `npm test` | Pruebas del motor y de los colores |
| `npm run sim -- 5 3` | Simula 5 años con 3 partidas por orientación |
| `npm run balance` | Compara las dos mejoras de cada edificio (`npm run balance -- mill,pens` para unos cuantos) |
| `npm run build` | Genera la versión web en `dist/`, instalable y sin conexión |
| `npm run android` | Genera la app de prueba en `android/app/build/outputs/apk/debug/` (pide JDK 21 y el SDK de Android 36) |
| `npm run parchment` | Rehace el pergamino de los menús |
| `npm run icons` | Rehace los iconos a partir del plano |

## Plataformas
App de Android y web instalable (PWA) para móvil y escritorio. Un jugador. Los avisos solo existen en la app.

## Stack
- TypeScript
- Motor de simulación determinista, sin dependencias (`src/engine`)
- React + Vite
- Guardado local en IndexedDB
- Capacitor para la app de Android
- Vitest y Playwright
