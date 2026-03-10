/**
 * main.tsx
 *
 * Application entry point.
 * Mounts the React app into #root and imports global CSS.
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
