// Test 4 — « Tout effacer » (décision cyber du 30/11 : données gardées sur
// l'appareil, avec un bouton pour les effacer).
// On remplit toutes les clés BLOOM possibles (lues dans le code), on touche le
// bouton d'effacement, puis on vérifie qu'il ne reste aucune clé « bloom.* ».

import { APP, URL_APP, URL_WEB, WEB, aller, ouvrirPage, toutLeStockage } from './outils.mjs';
import { clesDuCode } from './03-stockage.mjs';

const TEST = '4. Tout effacer';

// Une valeur plausible pour chaque clé (le contenu n'importe pas ici)
const remplir = (cles) => {
  for (const cle of cles) localStorage.setItem(cle, cle === 'bloom.onboarding' ? 'true' : '{"test":"à effacer"}');
  localStorage.setItem('autre.cle', 'pas à BLOOM'); // une clé d'un autre site du même domaine
};

export default async function toutEffacer({ navigateur, rapport }) {
  // ---------- App : A41 « Effacer mes données » ----------
  {
    const cles = clesDuCode(APP);
    const page = await ouvrirPage(navigateur);
    await aller(page, URL_APP + '/parametres', 800);
    await page.evaluate(remplir, cles);
    await aller(page, URL_APP + '/parametres/effacer', 1200);
    const avant = Object.keys((await toutLeStockage(page)).local).filter((c) => c.startsWith('bloom.'));
    await page.getByRole('button', { name: 'Effacer définitivement' }).click();
    await page.waitForTimeout(2500); // l'app se recharge et repart de l'ouverture
    const apres = await toutLeStockage(page);
    const restent = Object.keys(apres.local).filter((c) => c.startsWith('bloom.'));
    // Une valeur restée telle qu'on l'avait écrite n'a pas été effacée ; une autre
    // valeur a été écrite de nouveau par l'app qui redémarre.
    const nonEffacees = restent.filter((c) => apres.local[c] === '{"test":"à effacer"}');
    const recreees = restent.filter((c) => !nonEffacees.includes(c));
    rapport.verifier(TEST, 'app', `« Effacer définitivement » : toutes les clés bloom.* écrites avant sont effacées (${avant.length} avant)`, nonEffacees.length === 0, nonEffacees.join(', '));
    rapport.verifier(TEST, 'app', 'après le redémarrage, aucune clé bloom.* recréée sans action de l’utilisateur', recreees.length === 0, recreees.map((c) => `${c} = ${apres.local[c]} (recréée au redémarrage)`).join(' | '));
    rapport.noter(TEST, 'app', 'clé d’un autre site gardée (normal : BLOOM n’efface que ses clés)', 'autre.cle' in apres.local ? 'OK' : 'ÉCHEC');
    rapport.verifier(TEST, 'app', 'rien dans sessionStorage, IndexedDB, caches ni cookies', Object.keys(apres.session).length === 0 && apres.indexedDB.length === 0 && apres.caches.length === 0 && apres.cookies.length === 0, JSON.stringify(apres.session));
    rapport.verifier(TEST, 'app', 'l’app repart de l’ouverture (premier jour)', new URL(page.url()).pathname === '/', page.url());
    await page.context().close();
  }

  // ---------- Site : « Effacer mes données de cet appareil » ----------
  {
    const cles = clesDuCode(WEB);
    const page = await ouvrirPage(navigateur, { largeur: 1280, hauteur: 900 });
    await aller(page, URL_WEB + '/', 800);
    await page.evaluate(remplir, [...cles, 'bloom.session']);
    await page.evaluate(() => localStorage.setItem('bloom.session', '{"compte":"utilisateur"}'));
    await aller(page, URL_WEB + '/parametres/supprimer', 1200);
    const avant = Object.keys((await toutLeStockage(page)).local).filter((c) => c.startsWith('bloom.'));
    await page.getByRole('button', { name: 'Effacer définitivement' }).click();
    await page.waitForTimeout(2500);
    const apres = await toutLeStockage(page);
    const restent = Object.keys(apres.local).filter((c) => c.startsWith('bloom.'));
    rapport.verifier(TEST, 'site', `« Effacer définitivement » : plus aucune clé bloom.*, session comprise (${avant.length} avant)`, restent.length === 0, restent.join(', '));
    await aller(page, URL_WEB + '/parametres', 1000);
    rapport.verifier(TEST, 'site', 'après l’effacement : plus de compte connecté', (await page.getByText('Aucun compte connecté sur cet appareil').count()) >= 1);
    await page.context().close();
  }

  rapport.noter(TEST, 'app et site', 'bouton « Supprimer mon compte »', 'N/A', 'prévu avec les vrais comptes et le serveur (décision cyber du 30/11)');
}
