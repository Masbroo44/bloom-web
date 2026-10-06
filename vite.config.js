import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // MapLibre GL crée un web worker ; le pré-bundling de Vite casse l'URL du worker
  // en dev (« Worker failed to load »). On exclut maplibre-gl de l'optimisation pour
  // qu'il soit servi tel quel, avec une résolution de worker correcte.
  optimizeDeps: {
    exclude: ['maplibre-gl'],
  },
});
