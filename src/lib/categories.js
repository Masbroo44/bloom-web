// Les quatre usages BLOOM V5 (bulles « Bouger / Souffler / Manger / Soin »).
// - icone : nom du fichier dans public/assets/v5/icons
// - illustration : illustration générique (Figma « Illustrations génériques par
//   type »), utilisée seulement quand un lieu n'a pas de photo réelle.

export const CATEGORIES = {
  bouger: { key: 'bouger', label: 'Bouger', icone: 'bouger', illustration: 'generique-sport' },
  souffler: { key: 'souffler', label: 'Souffler', icone: 'souffler', illustration: 'generique-parc-jardin' },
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
  return `/assets/v5/illustrations/${nom}${vignette ? '-vignette' : ''}.webp`;
}

// Sous-titre d'une ligne de liste, au format Figma « Bouger · agrès de fitness ».
export function sousTitreLieu(lieu) {
  const label = categoryOf(lieu.cat)?.label ?? '';
  const type = (lieu.type ?? '').trim();
  return type ? `${label} · ${type.charAt(0).toLowerCase()}${type.slice(1)}` : label;
}
