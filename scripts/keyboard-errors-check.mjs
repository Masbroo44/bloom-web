// Vérifie : (A) la traversée clavier du parcours d'inscription, (B) une fenêtre
// (le menu mobile : ouverture, focus dedans, Échap, retour du focus), (C) le rejeu
// des erreurs carte/données indisponibles (via interception réseau, sans toucher au code).
// Mis à jour le 7 décembre 2026 pour le site V5 : « Je m’inscris » sur la fiche d'une
// activité, création de compte, menu mobile (la fenêtre « Informations et crédits »
// n'existe plus), bannière « Carte momentanément indisponible », grille d'Explorer.
//
// Usage : dev server lancé, puis `node scripts/keyboard-errors-check.mjs [baseURL]`

import { chromium } from 'playwright';

const BASE = process.argv[2] || 'http://localhost:5174';
const results = [];
const log = (ok, msg) => {
  results.push({ ok, msg });
  console.log(`${ok ? '✓' : '✗'} ${msg}`);
};

const active = (page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    if (!el) return null;
    return {
      tag: el.tagName.toLowerCase(),
      type: el.getAttribute('type') || '',
      label: el.getAttribute('aria-label') || '',
      cls: (el.className && el.className.toString()) || '',
      text: (el.textContent || '').trim().slice(0, 30),
    };
  });

// Presse Tab jusqu'à ce que l'élément actif satisfasse pred (max 60 tabulations).
async function tabUntil(page, pred, max = 60) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const a = await active(page);
    if (a && pred(a)) return { a, steps: i + 1 };
  }
  return null;
}

async function main() {
  const browser = await chromium.launch();

  // ---------- A. Traversée clavier du parcours d'inscription ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/activites`, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    const fiche = await page.locator('a[href^="/activites/"]').filter({ hasNotText: 'Complet' }).first().getAttribute('href');
    await page.goto(`${BASE}${fiche}`, { waitUntil: 'load' });
    // la fiche se charge un instant après la page : on attend son bouton
    await page.getByRole('button', { name: 'Je m’inscris' }).first().waitFor({ timeout: 6000 }).catch(() => {});
    await page.locator('body').focus();

    const insc = await tabUntil(page, (a) => a.text.startsWith('Je m’inscris'));
    log(!!insc, `clavier — bouton « Je m’inscris » atteignable au clavier${insc ? ` (${insc.steps} tab)` : ''}`);
    if (insc) {
      await page.keyboard.press('Enter');
      await page.waitForURL(/\/connexion/, { timeout: 5000 }).catch(() => {});
      log(/\/connexion/.test(page.url()), 'clavier — Entrée sur « Je m’inscris » ouvre la connexion');
      await page.getByRole('button', { name: 'Créer un compte' }).first().waitFor({ timeout: 6000 }).catch(() => {});
      await page.locator('body').focus();
    }

    // Création de compte au clavier : e-mail, pseudo, mot de passe, envoi (Entrée)
    const creer = await tabUntil(page, (a) => a.text === 'Créer un compte');
    log(!!creer, 'clavier — bouton « Créer un compte » atteint au clavier');
    if (creer) {
      await page.keyboard.press('Enter');
      await page.locator('body').focus();
      const email = await tabUntil(page, (a) => a.tag === 'input' && a.type === 'email');
      log(!!email, 'clavier — champ « E-mail » atteint au clavier');
      await page.keyboard.type('clavier.test@exemple.fr');
      const pseudo = await tabUntil(page, (a) => a.tag === 'input' && a.type !== 'email' && a.type !== 'password');
      log(!!pseudo, 'clavier — champ « Pseudo » atteint au clavier');
      await page.keyboard.type('Clavier');
      const secretChamp = await tabUntil(page, (a) => a.tag === 'input' && a.type === 'password');
      log(!!secretChamp, 'clavier — champ « Mot de passe » atteint au clavier');
      await page.keyboard.type('clavier-dix-caracteres');
      const submit = await tabUntil(page, (a) => a.text.includes('Créer mon compte'));
      log(!!submit, 'clavier — bouton « Créer mon compte » atteint');
      await page.keyboard.press('Enter');
      await page.waitForURL((u) => u.pathname === fiche, { timeout: 8000 }).catch(() => {});
      log(new URL(page.url()).pathname === fiche, 'clavier — envoi au clavier, retour à la fiche');
    }

    // Inscription au clavier sur la fiche (attendre le chargement de la fiche)
    await page.getByRole('button', { name: 'Je m’inscris' }).first().waitFor({ timeout: 4000 }).catch(() => {});
    await page.locator('body').focus();
    const insc2 = await tabUntil(page, (a) => a.text.startsWith('Je m’inscris'));
    if (insc2) {
      await page.keyboard.press('Enter');
      await page.waitForURL(/\/reservee$/, { timeout: 5000 }).catch(() => {});
      log(/\/reservee$/.test(page.url()), 'clavier — inscription au clavier effectuée (page « Ta place est réservée »)');
    } else {
      log(false, 'clavier — bouton d\'inscription non atteint sur la fiche');
    }
    await ctx.close();
  }

  // ---------- B. Une fenêtre : le menu mobile ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/explorer`, { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    await page.locator('body').focus();

    const menu = await tabUntil(page, (a) => a.label === 'Ouvrir le menu');
    log(!!menu, 'menu — bouton « Ouvrir le menu » atteint au clavier');
    if (menu) {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(400);
      const open = await page.getByRole('dialog', { name: 'Menu' }).isVisible();
      log(open, 'menu — Entrée ouvre la fenêtre (role=dialog)');

      const dedans = await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
      log(dedans, 'menu — focus porté dans la fenêtre à l\'ouverture');

      await page.keyboard.press('Escape');
      await page.waitForTimeout(400);
      const closed = !(await page.getByRole('dialog', { name: 'Menu' }).isVisible().catch(() => false));
      log(closed, 'menu — Échap ferme la fenêtre');

      const back = await active(page);
      log(back && back.label === 'Ouvrir le menu', 'menu — focus rendu au bouton déclencheur après fermeture');
    }
    await ctx.close();
  }

  // ---------- C. Rejeu des erreurs (interception réseau) ----------
  {
    // Carte indisponible : on bloque le style du fond de carte.
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.route('**/styles/positron**', (r) => r.abort());
    const page = await ctx.newPage();
    await page.goto(`${BASE}/explorer`, { waitUntil: 'load' });
    await page.waitForTimeout(10000); // délai de repli (9 s) + marge
    const banner = await page.getByText('Carte momentanément indisponible').first().isVisible().catch(() => false);
    log(banner, 'erreur carte — bannière « Carte momentanément indisponible » affichée');
    const listUsable = await page.locator('.carte-lieu').first().isVisible().catch(() => false);
    log(listUsable, 'erreur carte — liste des lieux toujours utilisable');
    await ctx.close();
  }
  {
    // Données indisponibles : on fait échouer le chargement des lieux.
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.route('**/data/lieux.geojson', (r) => r.fulfill({ status: 500, body: 'err' }));
    const page = await ctx.newPage();
    await page.goto(`${BASE}/explorer`, { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    const err = await page.getByText('Données indisponibles').first().isVisible().catch(() => false);
    log(err, 'erreur données — état « Données indisponibles » affiché');
    await ctx.close();
  }

  await browser.close();
  const fail = results.filter((r) => !r.ok);
  console.log(`\n=== ${results.length - fail.length}/${results.length} contrôles OK ===`);
  if (fail.length) {
    fail.forEach((f) => console.log('  ✗ ' + f.msg));
    process.exit(1);
  }
}

main().catch((e) => {
  console.error('Erreur:', e);
  process.exit(2);
});
