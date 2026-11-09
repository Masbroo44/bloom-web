// Métadonnées des trois entrées BLOOM. Chaque catégorie a une couleur ET une
// icône distinctes (lisibilité + daltonisme). Les libellés collent à la charte
// éditoriale : « Bouger / Souffler / Mieux manger ».

export const CATEGORIES = {
  bouger: {
    key: 'bouger',
    label: 'Bouger',
    subtitle: 'Équipements sportifs et modules de fitness',
    color: '#238485',
    labelColor: '#1e6f70',
    iconFile: 'icon-sport.svg',
    mascotte: 'pousse-sportive.png',
  },
  souffler: {
    key: 'souffler',
    label: 'Souffler',
    subtitle: 'Espaces verts où respirer',
    color: '#549f71',
    labelColor: '#2f6b47',
    iconFile: 'icon-souffler.svg',
    mascotte: 'pousse-zen.png',
  },
  manger: {
    key: 'manger',
    label: 'Mieux manger',
    subtitle: 'Marchés de plein-vent et couverts',
    color: '#125b4a',
    labelColor: '#125b4a',
    iconFile: 'icon-marches.svg',
    mascotte: 'pousse-panier.png',
  },
  // « Se soigner » : catégorie à part (page dédiée /se-soigner, données FINESS).
  // Volontairement absente de CATEGORY_LIST : ce n'est pas un filtre de l'explorateur.
  soin: {
    key: 'soin',
    label: 'Se soigner',
    subtitle: 'Pharmacies et centres de santé',
    color: '#1e6f70',
    labelColor: '#1e6f70',
    iconFile: 'icon-soin.svg',
    mascotte: 'pousse-soin.png',
  },
};

// Les trois catégories filtrables de l'explorateur (sans « soin »).
export const CATEGORY_LIST = [CATEGORIES.bouger, CATEGORIES.souffler, CATEGORIES.manger];

export function categoryOf(key) {
  return CATEGORIES[key] ?? null;
}
