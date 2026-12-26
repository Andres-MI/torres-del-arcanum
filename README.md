# Torres del Arcanum

Juego de gestión en tiempo real: diriges una escuela de magia en la Europa medieval.
Organiza el día de tus magos, copia hechizos en otras escuelas, recolecta ingredientes, cría e invoca criaturas, destila pociones y asciende hasta Archimago Supremo.

> Estado: fase 2 jugable. Ocho regiones con 96 escuelas rivales, viajes, cartas, trueque y elecciones a Magíster.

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
| `npm run build` | Genera la versión web en `dist/` |

## Plataformas
Web para móvil y escritorio; instalable (PWA) más adelante. Un jugador.

## Stack
- TypeScript
- Motor de simulación determinista, sin dependencias (`src/engine`)
- React + Vite
- Guardado local en IndexedDB
- Vitest y Playwright
