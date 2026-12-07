import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
// Le site construit est publié sur GitHub Pages, sous https://masbroo44.github.io/bloom-web/ :
// tous ses fichiers vivent sous « /bloom-web/ ». En local (npm run dev), il reste à la racine.
// « vite preview » sert le site construit : il lui faut la même adresse que le build.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/bloom-web/' : '/',
  plugins: [react()],
  // MapLibre GL crée un web worker ; le pré-bundling de Vite casse l'URL du worker
  // en dev (« Worker failed to load »). On exclut maplibre-gl de l'optimisation pour
  // qu'il soit servi tel quel, avec une résolution de worker correcte.
  optimizeDeps: {
    exclude: ['maplibre-gl'],
  },
}));
