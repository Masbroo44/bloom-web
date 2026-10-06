// Métadonnées des trois entrées BLOOM. Chaque catégorie a une couleur ET une
// icône distinctes (lisibilité + daltonisme). Les libellés collent à la charte
// éditoriale : « Bouger / Souffler / Mieux manger ».

export const CATEGORIES = {
  bouger: {
    key: 'bouger',
    label: 'Bouger',
    subtitle: 'Équipements sportifs et modules de fitness',
    color: '#238485',
    // haltère
    icon: 'M6.5 6.5l11 11M4 9l-1 1 1 1M20 15l1-1-1-1M7.5 5.5l-2 2 3 3 2-2zM16.5 18.5l2-2-3-3-2 2z',
  },
  souffler: {
    key: 'souffler',
    label: 'Souffler',
    subtitle: 'Espaces verts où respirer',
    color: '#549f71',
    // feuille
    icon: 'M5 19c7 1 14-4 14-13 0 0-10-2-13 4-1.8 3.6 0 7 0 7l-2 2m2-2c2-3 5-5 8-6',
  },
  manger: {
    key: 'manger',
    label: 'Mieux manger',
    subtitle: 'Marchés de plein-vent et couverts',
    color: '#125b4a',
    // panier
    icon: 'M4 9h16l-1.4 9.2a2 2 0 0 1-2 1.8H7.4a2 2 0 0 1-2-1.8L4 9zm4 0a4 4 0 0 1 8 0M9 12v4M15 12v4',
  },
};

export const CATEGORY_LIST = Object.values(CATEGORIES);

export function categoryOf(key) {
  return CATEGORIES[key] ?? null;
}
