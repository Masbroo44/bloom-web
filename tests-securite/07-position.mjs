// Test 7 — Position (point d'entrée « géolocalisation » ; menace « Fuite de
// données » : base ou journaux exposés). Avec une position de test reconnaissable,
// on parcourt la carte, une fiche, un itinéraire, une Boucle et une Boucle avec
// escale (ajoutée le 02/12/2026), puis on vérifie
// que la position n'est jamais enregistrée ni écrite dans la console, et qu'elle
// ne part que vers le service d'itinéraire (décision cyber du 30/11).

import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { LIEU_TEST, WEB, POSITION_TEST, TRACES_POSITION, URL_APP, URL_WEB, aller, appDejaOuverte, domaine, ouvrirPage, toutLeStockage } from './outils.mjs';

const TEST = '7. Position';
const contientPosition = (texte) => TRACES_POSITION.some((t) => texte.includes(t));

export default async function position({ navigateur, rapport, resume }) {
  // ---------- App ----------
  {
    const page = await ouvrirPage(navigateur, { avantChargement: appDejaOuverte });
    for (const ecran of ['/carte', `/carte?lieu=${LIEU_TEST}`, `/carte?route=${LIEU_TEST}`, '/carte?boucle=1', '/carte?boucle=1&escale=parc&duree=45', '/carte/recherche', '/parametres/position', '/moi', '/moi/semaine']) {
      let attente = 1500;
      if (ecran.includes('escale')) attente = 9000; // jusqu'à 3 demandes, une seconde d'écart
      else if (ecran.includes('route') || ecran.includes('boucle')) attente = 4000;
      await aller(page, URL_APP + ecran, attente);
    }
    // La position bouge pendant la marche
    await page.context().setGeolocation({ latitude: POSITION_TEST.latitude + 0.001, longitude: POSITION_TEST.longitude });
    await page.waitForTimeout(1500);

    const stockage = JSON.stringify(await toutLeStockage(page));
    rapport.verifier(TEST, 'app', 'jamais enregistrée (localStorage, sessionStorage, IndexedDB, caches, cookies)', !contientPosition(stockage));
    const consoles = page.consoles.filter(contientPosition);
    rapport.verifier(TEST, 'app', `jamais écrite dans la console (${page.consoles.length} messages lus)`, consoles.length === 0, consoles.join(' | '));
    const sortantes = page.requetes.filter((r) => contientPosition(r.url + r.corps));
    const versItineraire = sortantes.filter((r) => domaine(r.url) === 'routing.openstreetmap.de');
    const ailleurs = sortantes.filter((r) => domaine(r.url) !== 'routing.openstreetmap.de');
    rapport.verifier(TEST, 'app', 'envoyée seulement au service d’itinéraire (départ d’un trajet, d’une Boucle ou d’une Boucle avec escale)', ailleurs.length === 0, ailleurs.map((r) => r.url).join(' | '));
    rapport.noter(TEST, 'app', 'demandes au service d’itinéraire qui contiennent le départ (information)', 'OK', `${versItineraire.length} : ${versItineraire.map((r) => r.url.split('/foot/')[1]?.split('?')[0]).join(' | ')}`);
    const tuiles = page.requetes.filter((r) => domaine(r.url) === 'tiles.openfreemap.org').length;
    rapport.noter(TEST, 'app', 'tuiles du fond de carte (information)', 'OK', `${tuiles} requêtes vers OpenFreeMap : elles disent la zone affichée (pas la position exacte) et l’adresse IP`);
    resume.positionApp = { versItineraire: versItineraire.length, tuiles };
    await page.context().close();
  }

  // ---------- Site ----------
  {
    const page = await ouvrirPage(navigateur, { largeur: 1280, hauteur: 900 });
    await aller(page, URL_WEB + '/explorer', 2000);
    await aller(page, `${URL_WEB}/lieu/${LIEU_TEST}`, 1500);
    await aller(page, `${URL_WEB}/lieu/${LIEU_TEST}/itineraire`, 2000);
    const stockage = JSON.stringify(await toutLeStockage(page));
    rapport.verifier(TEST, 'site', 'jamais enregistrée', !contientPosition(stockage));
    rapport.verifier(TEST, 'site', 'jamais écrite dans la console', !page.consoles.some(contientPosition), page.consoles.filter(contientPosition).join(' | '));
    rapport.verifier(TEST, 'site', 'jamais envoyée (aucune requête ne la contient)', !page.requetes.some((r) => contientPosition(r.url + r.corps)), page.requetes.filter((r) => contientPosition(r.url + r.corps)).map((r) => r.url).join(' | '));
    // Le site demande-t-il la position au navigateur ? On cherche l'appel dans le code.
    let appel = '';
    try {
      appel = execFileSync('grep', ['-rn', 'geolocation\\.', path.join(WEB, 'src')]).toString().trim();
    } catch {
      appel = '';
    }
    rapport.noter(TEST, 'site', 'demande de position au navigateur', appel ? 'OK' : 'N/A', appel ? appel.slice(0, 200) : 'le site ne demande jamais la position : aucun appel à navigator.geolocation dans src/ (le départ d’un itinéraire est un point touché ou une adresse tapée)');
    await page.context().close();
  }

  rapport.noter(TEST, 'app et site', 'journaux d’un serveur BLOOM', 'N/A', 'pas de serveur BLOOM');
  rapport.noter(TEST, 'app', 'journaux natifs de l’iPhone et d’Android', 'NON TESTÉ', 'demande un vrai téléphone ; le code n’écrit la position dans aucun journal (aucun console.* hors mode développement)');
  rapport.noter(TEST, 'app', 'journaux du service d’itinéraire', 'LIMITE', 'FOSSGIS peut garder la demande (départ, étapes, arrivée, adresse IP) dans les journaux de son serveur (page « Privacy » de routing.openstreetmap.de, lue le 30/11/2026)');
}
