// L'adresse des fichiers de public/ (images, icônes, données de la carte).
// Le site est servi à la racine en local (« / ») et sous un sous-chemin sur
// GitHub Pages (« /bloom-web/ », voir vite.config.js). On n'écrit donc jamais
// ces chemins avec un « / » en dur : on part toujours de BASE.
export const BASE = import.meta.env.BASE_URL;

// Le dossier des fichiers de la maquette V5 (public/assets/v5)
export const V5 = `${BASE}assets/v5`;
