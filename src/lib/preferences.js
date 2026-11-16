// Préférences et données locales (Paramètres et données, W08/W14/W15/W16).
// Tout reste sur cet appareil (localStorage) : rien n'est envoyé à un serveur
// tant que la cyber n'a pas validé les vrais comptes. Aucun outil de mesure
// d'audience n'est installé : le réglage « Statistiques anonymes » est mémorisé,
// mais il n'y a rien à activer.

const CLE = 'bloom.preferences';

// Valeurs par défaut reprises de Figma (statistiques activées, le reste non).
export const PREFERENCES_DEFAUT = {
  reduireAnimations: false,
  contrasteRenforce: false,
  statistiques: true,
  placesLiberees: false,
  rappelPause: false,
};

export function lirePreferences() {
  try {
    return { ...PREFERENCES_DEFAUT, ...JSON.parse(localStorage.getItem(CLE) ?? '{}') };
  } catch {
    return { ...PREFERENCES_DEFAUT };
  }
}

export function ecrirePreferences(prefs) {
  try {
    localStorage.setItem(CLE, JSON.stringify(prefs));
  } catch {
    /* navigation privée : le réglage vaut pour la session */
  }
  appliquerAccessibilite(prefs);
}

// Les réglages d'accessibilité agissent sur tout le site via une classe sur <html>.
// L'événement « bloom:preferences » prévient l'App (animations framer-motion).
export function appliquerAccessibilite(prefs) {
  const html = document.documentElement;
  html.classList.toggle('reduire-animations', prefs.reduireAnimations);
  html.classList.toggle('contraste-renforce', prefs.contrasteRenforce);
  window.dispatchEvent(new Event('bloom:preferences'));
}

// Toutes les clés « bloom.* » enregistrées par le site sur cet appareil.
function clesBloom() {
  try {
    return Object.keys(localStorage).filter((k) => k.startsWith('bloom.'));
  } catch {
    return [];
  }
}

// « Exporter mes données » : un fichier JSON avec tout ce que le site garde ici.
export function exporterDonnees() {
  const contenu = { exporteLe: new Date().toISOString(), appareil: {} };
  for (const cle of clesBloom()) {
    try {
      contenu.appareil[cle] = JSON.parse(localStorage.getItem(cle));
    } catch {
      contenu.appareil[cle] = localStorage.getItem(cle);
    }
  }
  const fichier = new Blob([JSON.stringify(contenu, null, 2)], { type: 'application/json' });
  const lien = document.createElement('a');
  lien.href = URL.createObjectURL(fichier);
  lien.download = 'bloom-mes-donnees.json';
  lien.click();
  URL.revokeObjectURL(lien.href);
}

// « Supprimer définitivement » : efface tout ce que le site a gardé sur l'appareil.
export function effacerDonneesLocales() {
  for (const cle of clesBloom()) {
    try {
      localStorage.removeItem(cle);
    } catch {
      /* rien à effacer */
    }
  }
  appliquerAccessibilite(PREFERENCES_DEFAUT);
}
