// Métadonnées des trois entrées BLOOM. Chaque catégorie a une couleur ET une
// icône distinctes (lisibilité + daltonisme). Les libellés collent à la charte
// éditoriale : « Bouger / Souffler / Mieux manger ».

export const CATEGORIES = {
  bouger: {
    key: 'bouger',
    label: 'Bouger',
    subtitle: 'Équipements sportifs et modules de fitness',
    color: '#238485',
    iconFile: 'icon-sport.svg',
  },
  souffler: {
    key: 'souffler',
    label: 'Souffler',
    subtitle: 'Espaces verts où respirer',
    color: '#549f71',
    iconFile: 'icon-souffler.svg',
  },
  manger: {
    key: 'manger',
    label: 'Mieux manger',
    subtitle: 'Marchés de plein-vent et couverts',
    color: '#125b4a',
    iconFile: 'icon-marches.svg',
  },
};

export const CATEGORY_LIST = Object.values(CATEGORIES);

export function categoryOf(key) {
  return CATEGORIES[key] ?? null;
}
