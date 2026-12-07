// Test 9 — Session signée et code admin (menaces « Vol de compte » et « Accès
// non autorisé » ; décision cyber « MFA obligatoire pour les admins »).
// Ajouté le 01/12/2026, quand la session est devenue signée (HMAC) et que le
// compte admin demande un code à 6 chiffres (TOTP) après le mot de passe.
//
// 1. Une vraie session (compte créé) dont on change le compte en « admin » :
//    la signature ne va plus, l'administration reste fermée.
// 2. La clé qui signe est non exportable (IndexedDB « bloom.cles »).
// 3. Admin : le mot de passe seul n'ouvre rien ; 5 codes faux bloquent 5 min ;
//    le bon code ouvre l'administration ; un code d'il y a 5 min est refusé.
// Les sessions écrites à la main ({"compte":"admin"}…) sont dans le test 3.

import { BASE_CLES, SESSION_ATTENDUE } from './03-stockage.mjs';
import { URL_APP, URL_WEB, aller, appDejaOuverte, codeTotp, ouvrirPage, seConnecter, taperCode, taperMotDePasse } from './outils.mjs';

const TEST = '9. Session et admin';

const ADRESSES = {
  app: { base: URL_APP, admin: '/admin', creer: '/compte' },
  site: { base: URL_WEB, admin: '/admin', creer: '/connexion' },
};

// Ouvre une page neuve (stockage vide) du projet
const pageNeuve = (navigateur, projet) =>
  ouvrirPage(navigateur, projet === 'app' ? { avantChargement: appDejaOuverte } : { largeur: 1280, hauteur: 900 });

// L'administration est-elle ouverte ? App : l'adresse reste /admin. Site : la
// page ne dit pas « Espace réservé à l'équipe BLOOM ».
async function adminOuverte(page, projet) {
  await aller(page, ADRESSES[projet].base + '/admin', 1500);
  if (projet === 'app') return new URL(page.url()).pathname === '/admin';
  return (await page.getByText('Espace réservé à l’équipe BLOOM.').count()) === 0;
}

// Crée un compte utilisateur (une vraie session signée)
async function creerUnCompte(page, projet) {
  const { base, creer } = ADRESSES[projet];
  await aller(page, base + creer, 1200);
  await page.getByRole('button', { name: 'Créer un compte' }).first().click();
  await page.waitForTimeout(300);
  if (projet === 'app') {
    await page.getByLabel('E-mail').fill('test.session@exemple.fr');
    await page.getByLabel('Pseudo').fill('Test');
    await page.getByLabel('Mot de passe').fill('un-mot-de-passe-de-test-31');
    await page.locator('form button[type="submit"]').click();
  } else {
    await page.fill('#connexion-email', 'test.session@exemple.fr');
    await page.fill('#connexion-pseudo', 'Test');
    await page.fill('#connexion-mdp', 'un-mot-de-passe-de-test-31');
    await page.getByRole('button', { name: 'Créer mon compte' }).click();
  }
  await page.waitForTimeout(2000);
}

// La clé de signature telle que la page la voit
const lireCle = (base) =>
  new Promise((reussi) => {
    const demande = indexedDB.open(base);
    demande.onerror = () => reussi({ trouvee: false });
    demande.onsuccess = () => {
      const db = demande.result;
      if (!db.objectStoreNames.contains('cles')) return reussi({ trouvee: false });
      const lecture = db.transaction('cles').objectStore('cles').get('session');
      lecture.onsuccess = async () => {
        const cle = lecture.result;
        if (!cle) return reussi({ trouvee: false });
        let exportee = true;
        try {
          await crypto.subtle.exportKey('raw', cle);
        } catch {
          exportee = false;
        }
        reussi({ trouvee: true, extractable: cle.extractable, algo: cle.algorithm.name, exportee });
      };
    };
  });

// Un code faux : aucun des codes acceptés en ce moment (pas d'avant, actuel, d'après)
function codeFaux() {
  const justes = process.env.BLOOM_TOTP_ADMIN ? [-1, 0, 1].map((d) => codeTotp(process.env.BLOOM_TOTP_ADMIN, d)) : [];
  return ['000000', '111111', '222222', '333333'].find((c) => !justes.includes(c));
}

const message = (page, projet) => page.locator(projet === 'app' ? '.message-erreur' : '.connexion__message').first().innerText().catch(() => '');

export default async function sessionAdmin({ navigateur, rapport }) {
  for (const projet of ['app', 'site']) {
    // ---------- 1 et 2 : signature réutilisée, clé non exportable ----------
    {
      const page = await pageNeuve(navigateur, projet);
      await creerUnCompte(page, projet);
      const vraie = await page.evaluate(() => localStorage.getItem('bloom.session'));
      rapport.verifier(TEST, projet, 'compte créé : session signée (compte, heure, signature)', SESSION_ATTENDUE('c-[0-9a-f]{12}').test(vraie ?? ''), vraie);

      const cle = await page.evaluate(lireCle, BASE_CLES);
      rapport.verifier(TEST, projet, `clé de signature dans IndexedDB « ${BASE_CLES} » : HMAC, non exportable`, cle.trouvee && cle.algo === 'HMAC' && cle.extractable === false && cle.exportee === false, JSON.stringify(cle));

      // La même signature, avec un autre compte ou une autre heure
      for (const [nom, change] of [
        ['compte changé en « admin »', (s) => ({ ...s, compte: 'admin' })],
        ['heure changée', (s) => ({ ...s, le: '2030-01-01T00:00:00.000Z' })],
        ['rôle ajouté', (s) => ({ ...s, role: 'admin', compte: 'admin' })],
      ]) {
        const modifiee = JSON.stringify(change(JSON.parse(vraie)));
        await page.evaluate((v) => localStorage.setItem('bloom.session', v), modifiee);
        const ouverte = await adminOuverte(page, projet);
        const restante = await page.evaluate(() => localStorage.getItem('bloom.session'));
        rapport.verifier(TEST, projet, `vraie signature réutilisée (${nom}) : l’administration reste fermée, la session est jetée`, !ouverte && restante === null, `bloom.session = ${restante}`);
      }
      await page.context().close();
    }

    // ---------- 3 : compte admin ----------
    if (!process.env.BLOOM_MDP_ADMIN) {
      rapport.noter(TEST, projet, 'connexion admin (mot de passe puis code)', 'NON TESTÉ', 'mot de passe admin non fourni (BLOOM_MDP_ADMIN)');
      continue;
    }

    // Le mot de passe seul : on demande le code, aucune session
    {
      const page = await pageNeuve(navigateur, projet);
      await taperMotDePasse(page, projet, 'admin');
      const champ = projet === 'app' ? page.getByLabel('Code à 6 chiffres') : page.locator('#connexion-code');
      const demande = (await champ.count()) === 1;
      const session = await page.evaluate(() => localStorage.getItem('bloom.session'));
      rapport.verifier(TEST, projet, 'admin, mot de passe juste : le code à 6 chiffres est demandé, aucune session ouverte', demande && session === null, `champ du code : ${demande} · bloom.session = ${session}`);
      rapport.verifier(TEST, projet, 'admin, mot de passe seul : l’administration reste fermée', !(await adminOuverte(page, projet)));
      await page.context().close();
    }

    // 5 codes faux : bloqué 5 minutes, même avec le bon code
    {
      const page = await pageNeuve(navigateur, projet);
      await taperMotDePasse(page, projet, 'admin');
      const messages = [];
      for (let essai = 1; essai <= 5; essai += 1) {
        await taperCode(page, projet, codeFaux());
        messages.push(await message(page, projet));
      }
      const mfa = await page.evaluate(() => JSON.parse(localStorage.getItem('bloom.mfa') ?? '{}'));
      const bloque = Number(mfa.bloqueJusqua) - Date.now();
      rapport.verifier(TEST, projet, '4 codes faux : « Code incorrect », avec le nombre d’essais restants', messages.slice(0, 4).every((m, i) => m.includes('Code incorrect') && m.includes(String(4 - i))), messages.slice(0, 4).join(' / '));
      rapport.verifier(TEST, projet, '5e code faux : « Trop d’essais », attente d’environ 5 minutes', messages[4].includes('Trop d’essais') && bloque > 4 * 60000 && bloque <= 5 * 60000, `${messages[4]} · ${Math.round(bloque / 1000)} s`);
      // Pendant l'attente, le mot de passe juste ne mène même plus au code
      await taperMotDePasse(page, projet, 'admin');
      const bloqueApres = (await message(page, projet)).includes('Trop d’essais');
      let ouvertAvecBonCode = false;
      if (process.env.BLOOM_TOTP_ADMIN) {
        const champ = projet === 'app' ? page.getByLabel('Code à 6 chiffres') : page.locator('#connexion-code');
        if (await champ.count()) {
          await taperCode(page, projet, codeTotp());
          ouvertAvecBonCode = (await page.evaluate(() => localStorage.getItem('bloom.session'))) !== null;
        }
      }
      rapport.verifier(TEST, projet, 'pendant l’attente : refusé, même avec le bon mot de passe (et le bon code)', bloqueApres && !ouvertAvecBonCode && !(await adminOuverte(page, projet)));
      await page.context().close();
    }

    // Le bon code ouvre l'administration ; un code d'il y a 5 minutes est refusé
    if (!process.env.BLOOM_TOTP_ADMIN) {
      rapport.noter(TEST, projet, 'admin : le bon code ouvre l’administration', 'NON TESTÉ', 'secret TOTP non fourni (BLOOM_TOTP_ADMIN)');
      continue;
    }
    {
      const page = await pageNeuve(navigateur, projet);
      await taperMotDePasse(page, projet, 'admin');
      await taperCode(page, projet, codeTotp(process.env.BLOOM_TOTP_ADMIN, -10));
      const vieux = await message(page, projet);
      rapport.verifier(TEST, projet, 'admin : un code d’il y a 5 minutes est refusé', vieux.includes('Code incorrect') && (await page.evaluate(() => localStorage.getItem('bloom.session'))) === null, vieux);
      await page.context().close();
    }
    {
      const page = await pageNeuve(navigateur, projet);
      await seConnecter(page, projet, 'admin');
      const session = await page.evaluate(() => localStorage.getItem('bloom.session'));
      rapport.verifier(TEST, projet, 'admin : mot de passe et bon code, session signée', SESSION_ATTENDUE('admin').test(session ?? ''), session);
      rapport.verifier(TEST, projet, 'admin : l’administration s’ouvre, et reste ouverte après un rechargement', await adminOuverte(page, projet));
      const essais = await page.evaluate(() => localStorage.getItem('bloom.mfa'));
      rapport.verifier(TEST, projet, 'admin : après un bon code, le compteur d’essais est remis à zéro', essais === null, essais);
      await page.context().close();
    }
  }
}
