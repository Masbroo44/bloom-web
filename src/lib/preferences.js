// Préférences et données locales (Paramètres et données, W08/W14/W15/W16).
// Tout reste dans ce navigateur (localStorage) : rien n'est envoyé à un serveur.
// Le site garde les réglages d'accessibilité (« bloom.preferences »), la session
// (« bloom.session », voir auth/session.js), les essais du code admin
// (« bloom.mfa », voir auth/totp.js) et les données de la
// démonstration (« bloom.serveur.* » : comptes créés, inscriptions, alertes,
// événements, modifications de l'admin, messages, signalements ; voir
// demo/serveur.js). Après une connexion, la clé qui signe la session est
// gardée dans IndexedDB (base « bloom.cles », auth/session.js).
// Pas de notification, aucun outil de mesure d'audience.

import { effacerCleDeSession } from '../auth/session.js';

const CLE = 'bloom.preferences';

export const PREFERENCES_DEFAUT = {
  reduireAnimations: false,
  contrasteRenforce: false,
};

export function lirePreferences() {
  try {
    const gardees = JSON.parse(localStorage.getItem(CLE) ?? '{}');
    // Seulement les réglages qui existent encore : les anciens (« statistiques »,
    // notifications) disparaissent au prochain enregistrement.
    const prefs = { ...PREFERENCES_DEFAUT };
    for (const cle of Object.keys(PREFERENCES_DEFAUT)) if (cle in gardees) prefs[cle] = gardees[cle];
    return prefs;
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

// « Effacer définitivement » : efface tout ce que le site a gardé dans ce
// navigateur, toutes les clés « bloom.* » (session, comptes créés, inscriptions,
// événements, messages, signalements), puis la clé de signature de la
// session. La page recharge ensuite le site.
export async function effacerDonneesLocales() {
  for (const cle of clesBloom()) {
    try {
      localStorage.removeItem(cle);
    } catch {
      /* rien à effacer */
    }
  }
  appliquerAccessibilite(PREFERENCES_DEFAUT);
  await effacerCleDeSession();
}
