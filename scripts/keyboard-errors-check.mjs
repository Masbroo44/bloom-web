// Vérifie : (A) la traversée clavier du parcours d'inscription, (B) la fenêtre
// « Informations et crédits » (ouverture, Échap, retour du focus), (C) le rejeu des
// erreurs carte/données indisponibles (via interception réseau, sans toucher au code).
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
    await page.waitForTimeout(400);
    await page.locator('body').focus();

    const insc = await tabUntil(page, (a) => a.text.startsWith("M'inscrire"));
    log(!!insc, `clavier — bouton « M'inscrire » atteignable au clavier${insc ? ` (${insc.steps} tab)` : ''}`);
    if (insc) {
      await page.keyboard.press('Enter');
      await page.waitForURL(/\/connexion/, { timeout: 5000 }).catch(() => {});
      log(/\/connexion/.test(page.url()), 'clavier — Entrée sur « M\'inscrire » ouvre la connexion');
    }

    // Connexion au clavier : nom, majorité (Espace), envoi (Entrée)
    const name = await tabUntil(page, (a) => a.tag === 'input' && a.type === 'text');
    log(!!name, 'clavier — champ « Nom affiché » atteint au clavier');
    if (name) {
      await page.keyboard.type('Clavier Test');
      const check = await tabUntil(page, (a) => a.tag === 'input' && a.type === 'checkbox');
      log(!!check, 'clavier — case « majeur·e » atteinte au clavier');
      await page.keyboard.press('Space');
      const checked = await page.locator('.check input[type=checkbox]').isChecked();
      log(checked, 'clavier — case cochée via Espace');
      const submit = await tabUntil(page, (a) => a.text.includes('Entrer dans la démo'));
      log(!!submit, 'clavier — bouton « Entrer dans la démo » atteint');
      await page.keyboard.press('Enter');
      await page.waitForURL(/\/activites\//, { timeout: 5000 }).catch(() => {});
      log(/\/activites\//.test(page.url()), 'clavier — envoi au clavier, retour à la fiche');
    }

    // Inscription au clavier sur la fiche (attendre le chargement async de la fiche)
    await page.getByRole('button', { name: "M'inscrire" }).first().waitFor({ timeout: 4000 }).catch(() => {});
    await page.locator('body').focus();
    const insc2 = await tabUntil(page, (a) => a.text.startsWith("M'inscrire"));
    if (insc2) {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(300);
      const desinsc = await page.getByRole('button', { name: 'Me désinscrire' }).first().isVisible();
      log(desinsc, 'clavier — inscription au clavier effectuée (« Me désinscrire » visible)');
    } else {
      log(false, 'clavier — bouton d\'inscription non atteint sur la fiche');
    }
    await ctx.close();
  }

  // ---------- B. Fenêtre « Informations et crédits » ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/explorer`, { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    await page.locator('body').focus();

    const info = await tabUntil(page, (a) => a.label === 'Informations et crédits');
    log(!!info, 'crédits — bouton « Informations et crédits » atteint au clavier');
    if (info) {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(250);
      const open = await page.getByRole('dialog', { name: 'Informations et crédits' }).isVisible();
      log(open, 'crédits — Entrée ouvre la fenêtre (role=dialog)');

      const focusInside = await active(page);
      log(
        focusInside && focusInside.cls.includes('infocredits__close'),
        'crédits — focus porté dans la fenêtre (bouton Fermer) à l\'ouverture',
      );

      await page.keyboard.press('Escape');
      await page.waitForTimeout(250);
      const closed = !(await page.getByRole('dialog', { name: 'Informations et crédits' }).isVisible().catch(() => false));
      log(closed, 'crédits — Échap ferme la fenêtre');

      const back = await active(page);
      log(
        back && back.label === 'Informations et crédits',
        'crédits — focus rendu au bouton déclencheur après fermeture',
      );
    }
    await ctx.close();
  }

  // ---------- C. Rejeu des erreurs (interception réseau) ----------
  {
    // Carte indisponible : on bloque le style du fond de carte.
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.route('**/styles/liberty**', (r) => r.abort());
    const page = await ctx.newPage();
    await page.goto(`${BASE}/explorer`, { waitUntil: 'load' });
    await page.waitForTimeout(10000); // délai de repli (9 s) + marge
    const banner = await page.getByText('Carte indisponible').first().isVisible().catch(() => false);
    log(banner, 'erreur carte — bannière « Carte indisponible » affichée');
    const listUsable = await page.locator('.results__list li').first().isVisible().catch(() => false);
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
