// Filtrage et tri des lieux. On ne propose QUE des filtres justifiables par les
// données réelles (catégorie, accès libre, accessibilité PSH, jour de marché).
// Aucun filtre « temps » ou « budget » : les données ne les portent pas et cela
// produirait de fausses recommandations.

export const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

// Normalise pour une recherche insensible à la casse ET aux accents (noms français).
function norm(s) {
  return (s ?? '')
    .toString()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

// Beaucoup de noms et d'adresses de la source sont TOUT EN MAJUSCULES.
// On les remet en casse normale (« JARDIN DES PLANTES » → « Jardin des Plantes »).
// Un texte qui contient déjà des minuscules est laissé tel quel.
const PETITS_MOTS = new Set(['de', 'des', 'du', 'la', 'le', 'les', 'et', 'à', 'au', 'aux', 'en', 'sur', 'd', 'l']);

export function casseNormale(texte) {
  if (!texte || texte !== texte.toUpperCase()) return texte;
  return texte
    .toLowerCase()
    .replace(/\p{L}+/gu, (mot, position) =>
      position > 0 && PETITS_MOTS.has(mot) ? mot : mot.charAt(0).toUpperCase() + mot.slice(1),
    );
}

// Ajoute à chaque lieu un `titre` et une `adresse` lisibles. Si plusieurs lieux
// portent le même nom (ex. « Jardinière »), on ajoute la rue (ou le secteur)
// au titre pour les distinguer.
export function preparerNoms(lieux) {
  const compte = new Map();
  for (const l of lieux) compte.set(norm(l.name), (compte.get(norm(l.name)) ?? 0) + 1);

  return lieux.map((l) => {
    const nom = casseNormale(l.name ?? '');
    const adresse = casseNormale(l.address ?? '');
    let titre = nom;
    if (compte.get(norm(l.name)) > 1) {
      if (adresse && norm(adresse) !== norm(nom)) titre = `${nom} · ${adresse}`;
      else if (l.quartier) titre = `${nom} · secteur ${l.quartier}`;
    }
    return { ...l, titre, adresse };
  });
}

export function filterPlaces(places, { cat, q, accesLibre, accessiblePsh, jour }) {
  const needle = norm(q?.trim());
  return places.filter((p) => {
    if (cat && p.cat !== cat) return false;
    if (accesLibre && p.acces_libre !== true) return false;
    if (accessiblePsh && p.accessible_psh !== true) return false;
    if (jour && !(Array.isArray(p.jours) && p.jours.includes(jour))) return false;
    if (needle) {
      const hay = norm(`${p.name ?? ''} ${p.address ?? ''} ${p.quartier ?? ''} ${p.type ?? ''}`);
      if (!hay.includes(needle)) return false;
    }
    return true;
  });
}

// Distance approximative (km) — équirectangulaire, suffisante à l'échelle d'une ville.
export function distanceKm(aLon, aLat, bLon, bLat) {
  const R = 6371;
  const x = ((bLon - aLon) * Math.PI) / 180 * Math.cos((((aLat + bLat) / 2) * Math.PI) / 180);
  const y = ((bLat - aLat) * Math.PI) / 180;
  return Math.sqrt(x * x + y * y) * R;
}

// Trie par distance à un point (centre carte ou position utilisateur) si fourni,
// sinon par nom. Renvoie une copie bornée pour ne pas afficher des milliers d'items.
export function rankPlaces(places, origin, limit = 80) {
  const arr = [...places];
  if (origin) {
    arr.forEach((p) => {
      p._d = distanceKm(origin.lon, origin.lat, p.lon, p.lat);
    });
    arr.sort((a, b) => a._d - b._d);
  } else {
    arr.sort((a, b) => (a.name ?? '').localeCompare(b.name ?? '', 'fr'));
  }
  return { visible: arr.slice(0, limit), total: arr.length };
}
