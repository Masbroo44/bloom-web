import { V5 } from './fichiers.js';

// Outils pour la carte MapLibre : couleurs du fond « crème et sauge » et images
// des repères Figma (composant « Repère carte », variante avec halo).

// Lit un jeton CSS (ex. « --carte-fond ») : la carte suit ainsi les mêmes
// couleurs que le reste du site, de jour comme de nuit.
export function jeton(nom) {
  return getComputedStyle(document.documentElement).getPropertyValue(nom).trim();
}

// Recolore le style OpenFreeMap « positron » avec nos jetons. On classe chaque
// calque par ce qu'il dessine (eau, parcs, routes…) plutôt que par son nom exact.
export function recolorerFond(map) {
  const c = {
    fond: jeton('--carte-fond'),
    parc: jeton('--carte-parc'),
    eau: jeton('--carte-eau'),
    batiment: jeton('--carte-batiment'),
    bordure: jeton('--carte-bordure'),
    route: jeton('--carte-route'),
    route2: jeton('--carte-route-secondaire'),
    texte: jeton('--carte-texte'),
    texteEau: jeton('--carte-texte-eau'),
  };
  for (const calque of map.getStyle().layers) {
    const { id, type } = calque;
    const couche = calque['source-layer'];
    const peindre = (prop, valeur) => map.setPaintProperty(id, prop, valeur);

    if (type === 'background') peindre('background-color', c.fond);
    else if (type === 'symbol') {
      // Les noms posés sur l'eau (Seine, canaux) ont leur propre couleur, lisible sur l'eau.
      peindre('text-color', couche === 'waterway' || couche === 'water_name' ? c.texteEau : c.texte);
      peindre('text-halo-color', c.fond);
    } else if (couche === 'water' || couche === 'waterway') {
      peindre(type === 'fill' ? 'fill-color' : 'line-color', c.eau);
    } else if (couche === 'park' || id === 'landcover_wood') {
      peindre('fill-color', c.parc);
    } else if (couche === 'building') {
      peindre('fill-color', c.batiment);
      peindre('fill-outline-color', c.bordure);
    } else if (type === 'fill') {
      peindre('fill-color', c.fond);
    } else if (type === 'line') {
      if (id.includes('casing') || couche === 'boundary') peindre('line-color', c.bordure);
      else if (id.includes('inner') || id.includes('dashline')) peindre('line-color', c.route);
      else peindre('line-color', c.route2);
    }
  }
}

// ---------- Repères (halo vert tendre + cœur vert + icône crème + pointe) ----------

const DOSSIER = V5;
const cache = new Map();

async function lireSvg(chemin) {
  if (!cache.has(chemin)) cache.set(chemin, fetch(chemin).then((r) => r.text()));
  return cache.get(chemin);
}

const enDataUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

// Assemble le repère Figma (68 × 76, halo débordant compris : 116 × 116) en une
// seule image, dessinée en double densité pour rester nette.
async function creerImageRepere(icone) {
  const [halo, coeur, pointe, svgIcone] = await Promise.all([
    lireSvg(`${DOSSIER}/carte/repere-halo.svg`),
    lireSvg(`${DOSSIER}/carte/repere-coeur.svg`),
    lireSvg(`${DOSSIER}/carte/repere-pointe.svg`),
    lireSvg(`${DOSSIER}/icons/${icone}.svg`),
  ]);
  // L'icône est verte dans le fichier ; sur le cœur vert elle passe en crème.
  const iconeCreme = svgIcone.replaceAll('#125B4A', jeton('--couleur-creme'));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="232" height="232" viewBox="0 0 116 116">
    <image href="${enDataUrl(halo)}" x="0" y="0" width="116" height="116"/>
    <image href="${enDataUrl(coeur)}" x="30" y="22" width="56" height="56"/>
    <image href="${enDataUrl(iconeCreme)}" x="46" y="38" width="24" height="24"/>
    <image href="${enDataUrl(pointe)}" x="50" y="82" width="16" height="10"/>
  </svg>`;
  const img = new Image(232, 232);
  img.src = enDataUrl(svg);
  await img.decode();
  return img;
}

// Ajoute à la carte une image « repere-<catégorie> » par usage, plus « ma-position ».
export async function ajouterImagesReperes(map, categories) {
  await Promise.all(
    categories.map(async ({ key, icone }) => {
      const nom = `repere-${key}`;
      if (!map.hasImage(nom)) map.addImage(nom, await creerImageRepere(icone), { pixelRatio: 2 });
    }),
  );
  if (!map.hasImage('ma-position')) {
    const img = new Image(80, 80);
    img.src = `${DOSSIER}/carte/ma-position.svg`;
    await img.decode();
    map.addImage('ma-position', img, { pixelRatio: 2 });
  }
}

// Pointe du repère à 24 px au-dessus du bas de l'image : décalage pour que la
// pointe tombe exactement sur le lieu.
export const DECALAGE_POINTE = [0, 24];
