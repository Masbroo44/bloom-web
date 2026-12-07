import { V5 } from './fichiers.js';

// Les quatre usages BLOOM V5 (bulles « Bouger / Souffler / Manger / Soin »).
// - icone : nom du fichier dans public/assets/v5/icons. Les quatre pictos ont été
//   redessinés le 30/11/2026 en contour de 2 px, comme le reste du jeu : un coureur
//   pour Bouger, un arbre pour Souffler (ses lieux sont des espaces verts ; le vent
//   « souffler » reste pour la respiration), panier et croix pour Manger et Soin.
// - illustration : illustration générique (Figma « Illustrations génériques par
//   type »), utilisée seulement quand un lieu n'a pas de photo réelle.

export const CATEGORIES = {
  bouger: { key: 'bouger', label: 'Bouger', icone: 'bouger', illustration: 'generique-sport' },
  souffler: { key: 'souffler', label: 'Souffler', icone: 'arbre', illustration: 'generique-parc-jardin' },
  manger: { key: 'manger', label: 'Manger', icone: 'manger', illustration: 'generique-marche' },
  soin: { key: 'soin', label: 'Soin', icone: 'soin', illustration: 'generique-centre-soin' },
};

export const CATEGORY_LIST = Object.values(CATEGORIES);

export function categoryOf(key) {
  return CATEGORIES[key] ?? null;
}

// Illustration générique d'un lieu : une pharmacie a la sienne, les autres
// lieux de soin (centres et maisons de santé) partagent « centre de soin ».
export function illustrationDe(lieu, { vignette = false } = {}) {
  const nom =
    lieu.cat === 'soin' && lieu.type === 'Pharmacie'
      ? 'generique-pharmacie'
      : (categoryOf(lieu.cat)?.illustration ?? 'generique-parc-jardin');
  return `${V5}/illustrations/${nom}${vignette ? '-vignette' : ''}.webp`;
}

// Photo d'un lieu dans les listes (7 décembre 2026) : une vraie photo de sa
// catégorie, deux à quatre par catégorie, toujours la même pour un lieu donné.
// Ce sont des photos d'illustration (Crédits photos), pas les lieux eux-mêmes.
// Copies recadrées dans public/assets/v5/photos : vignettes/ (112 × 112, lignes
// de liste) et cartes/ (480 × 300, grille d'Explorer).
const VIGNETTES = {
  bouger: ['carte-bouger', 'presentation-2', 'accueil-activites'],
  souffler: ['carte-souffler', 'respiration', 'arrivee', 'meditation'],
  manger: ['carte-manger', 'accueil-hero'],
  soin: ['carte-soin', 'se-soigner'],
};

// Un nombre tiré de l'identifiant du lieu : la même vignette à chaque visite
function numeroDe(texte) {
  let n = 0;
  for (const lettre of String(texte)) n = (n * 31 + lettre.charCodeAt(0)) >>> 0;
  return n;
}

function photoDe(lieu, dossier) {
  const liste = VIGNETTES[lieu.cat] ?? VIGNETTES.souffler;
  return `${V5}/photos/${dossier}/${liste[numeroDe(lieu.id) % liste.length]}.webp`;
}
export const vignetteDe = (lieu) => photoDe(lieu, 'vignettes');
export const photoCarteDe = (lieu) => photoDe(lieu, 'cartes');

// Sous-titre d'une ligne de liste, au format Figma « Bouger · agrès de fitness ».
export function sousTitreLieu(lieu) {
  const label = categoryOf(lieu.cat)?.label ?? '';
  const type = (lieu.type ?? '').trim();
  return type ? `${label} · ${type.charAt(0).toLowerCase()}${type.slice(1)}` : label;
}
