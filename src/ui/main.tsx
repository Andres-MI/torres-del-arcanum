import { createRoot } from 'react-dom/client';
import '@fontsource/grenze-gotisch/500.css';
import '@fontsource/grenze-gotisch/700.css';
import '@fontsource/grenze/400.css';
import '@fontsource/grenze/600.css';
import './style.css';
import { App } from './App.tsx';
import { isApp } from './native.ts';
import { startPwa } from './install.ts';

if (!isApp) startPwa();

createRoot(document.getElementById('root')!).render(<App />);
