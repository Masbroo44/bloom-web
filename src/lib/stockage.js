// Petit rangement dans le navigateur (localStorage), en JSON. Même outil que
// storage.js dans l'app : toutes les clés commencent par « bloom. », ce qui
// permet à « Effacer mes données » de tout retrouver (lib/preferences.js).
// Rien n'est envoyé.

const PREFIXE = 'bloom.';

// Lit une valeur. Si elle n'existe pas ou est illisible, renvoie `parDefaut`.
export function lire(cle, parDefaut = null) {
  try {
    const brut = localStorage.getItem(PREFIXE + cle);
    return brut === null ? parDefaut : JSON.parse(brut);
  } catch {
    return parDefaut; // stockage indisponible ou valeur abîmée
  }
}

// Enregistre une valeur. Renvoie false si le navigateur refuse (stockage plein,
// navigation privée stricte).
export function ecrire(cle, valeur) {
  try {
    localStorage.setItem(PREFIXE + cle, JSON.stringify(valeur));
    return true;
  } catch {
    return false;
  }
}

// Lit une liste. Une valeur qui n'est pas une liste (abîmée ou modifiée à la
// main) donne une liste vide, et chaque élément qui ne passe pas `estValide`
// est écarté : une page ne plante jamais sur une valeur inattendue.
export function lireListe(cle, estValide = () => true) {
  const valeur = lire(cle, []);
  return Array.isArray(valeur) ? valeur.filter(estValide) : [];
}

export function effacer(cle) {
  try {
    localStorage.removeItem(PREFIXE + cle);
  } catch {
    /* rien à effacer */
  }
}
