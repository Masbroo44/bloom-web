// Vérification responsive à de vraies dimensions de viewport (320 / 390 / 768 px),
// sans modifier le CSS. Contrôle : débordement horizontal, présence de la navigation,
// des fiches et des boutons ; puis rejoue le parcours d'inscription.
// Mis à jour le 7 décembre 2026 pour le site V5 : en-tête (onglets ou bouton
// « Ouvrir le menu »), inscription depuis la fiche d'une activité (« Je m’inscris »),
// création de compte (e-mail, pseudo, mot de passe), page « Ta place est réservée ».
//
// Usage : dev server lancé, puis `node scripts/responsive-check.mjs [baseURL]`
// Captures écrites dans le dossier scratchpad passé en 2e argument (ou /tmp).

import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const BASE = process.argv[2] || 'http://localhost:5174';
const OUT = process.argv[3] || '/tmp/bloom-responsive';
const WIDTHS = [320, 390, 768];
const PAGES = [
  { path: '/', nom: 'accueil' },
  { path: '/explorer', nom: 'explorer' },
  { path: '/donnees', nom: 'donnees' },
  { path: '/activites', nom: 'activites' },
  { path: '/se-soigner', nom: 'se-soigner' },
  { path: '/infos', nom: 'infos' },
  { path: '/parametres', nom: 'parametres' },
  { path: '/connexion', nom: 'connexion' },
];

const results = [];
function log(ok, msg) {
  results.push({ ok, msg });
  console.log(`${ok ? '✓' : '✗'} ${msg}`);
}

async function overflow(page) {
  return page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth,
  }));
}

// Identifie les éléments dont le bord droit dépasse la largeur du viewport.
async function culprits(page) {
  return page.evaluate(() => {
    const iw = window.innerWidth;
    const out = [];
    for (const el of document.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      if (r.right > iw + 1 && r.width > 0) {
        out.push({
          tag: el.tagName.toLowerCase(),
          cls: (el.className && el.className.toString().slice(0, 40)) || '',
          right: Math.round(r.right),
          width: Math.round(r.width),
        });
      }
    }
    return out.sort((a, b) => b.right - a.right).slice(0, 6);
  });
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();

  // --- 1. Débordement + présence des éléments, à chaque largeur et page ---
  for (const w of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 820 } });
    const page = await ctx.newPage();
    for (const p of PAGES) {
      await page.goto(`${BASE}${p.path}`, { waitUntil: 'load' }).catch(() => {});
      await page.waitForTimeout(600);
      const { scrollW, innerW } = await overflow(page);
      const over = scrollW - innerW;
      log(over <= 1, `${w}px ${p.nom} — débordement horizontal: ${over}px (scrollW=${scrollW}, innerW=${innerW})`);
      if (over > 1) {
        const c = await culprits(page);
        for (const el of c) console.log(`      ↳ ${el.tag}.${el.cls} right=${el.right} width=${el.width}`);
      }
      await page.screenshot({ path: `${OUT}/${w}-${p.nom}.png`, fullPage: true }).catch(() => {});
    }
    // Navigation : onglets sur ordinateur (dès 960 px), bouton « Ouvrir le menu » en dessous
    await page.goto(`${BASE}/`, { waitUntil: 'load' }).catch(() => {});
    const nav = await page.evaluate(() => {
      const visible = (el) => !!el && el.getBoundingClientRect().width > 0 && getComputedStyle(el).display !== 'none';
      const menu = document.querySelector('.entete__menu');
      const r = menu?.getBoundingClientRect();
      return {
        onglets: visible(document.querySelector('.entete__onglets')),
        menu: visible(menu),
        dansLEcran: !!r && r.right <= innerWidth && r.width >= 44,
      };
    });
    if (w >= 960) log(nav.onglets, `${w}px nav — onglets de l'en-tête visibles`);
    else log(nav.menu && nav.dansLEcran, `${w}px nav — bouton « Ouvrir le menu » visible, dans l'écran, 44 px au moins`);
    await ctx.close();
  }

  // --- 2. Rejeu du parcours d'inscription à 390px (contexte neuf = non connecté) ---
  const ctx = await browser.newContext({ viewport: { width: 390, height: 820 } });
  const page = await ctx.newPage();
  try {
    // Une activité qui a encore des places (pas « Complet » dans la liste)
    await page.goto(`${BASE}/activites`, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    const fiche = await page.locator('a[href^="/activites/"]').filter({ hasNotText: 'Complet' }).first().getAttribute('href');
    await page.goto(`${BASE}${fiche}`, { waitUntil: 'load' });
    await page.getByRole('button', { name: 'Je m’inscris' }).first().waitFor({ timeout: 6000 }).catch(() => {});
    await page.getByRole('button', { name: 'Je m’inscris' }).first().click();
    await page.waitForURL(/\/connexion/, { timeout: 5000 });
    log(true, 'flux — « Je m’inscris » non connecté mène à la connexion');

    await page.getByRole('button', { name: 'Créer un compte' }).first().click();
    await page.locator('#connexion-email').fill('test.mobile@exemple.fr');
    await page.locator('#connexion-pseudo').fill('Test Mobile');
    await page.locator('#connexion-mdp').fill('test-mobile-dix-caracteres');
    await page.getByRole('button', { name: 'Créer mon compte' }).click();
    await page.waitForURL((u) => u.pathname === fiche, { timeout: 8000 });
    log(true, 'flux — compte créé, puis retour à la fiche de l\'activité');

    await page.getByRole('button', { name: 'Je m’inscris' }).first().click();
    await page.waitForURL(/\/reservee$/, { timeout: 5000 });
    const reservee = page.locator('h1', { hasText: 'Ta place est réservée' });
    await reservee.first().waitFor({ timeout: 6000 }).catch(() => {});
    log(await reservee.first().isVisible(), 'flux — inscription effectuée (page « Ta place est réservée »)');

    await page.goto(`${BASE}${fiche}`, { waitUntil: 'load' });
    await page.getByRole('button', { name: 'Me désinscrire' }).first().waitFor({ timeout: 6000 }).catch(() => {});
    const inscrit = await page.getByRole('button', { name: 'Me désinscrire' }).first().isVisible();
    log(inscrit, 'flux — sur la fiche, bouton « Me désinscrire » visible');
    await page.getByRole('button', { name: 'Me désinscrire' }).first().click();
    await page.getByRole('button', { name: 'Je m’inscris' }).first().waitFor({ timeout: 6000 }).catch(() => {});
    const reDispo = await page.getByRole('button', { name: 'Je m’inscris' }).first().isVisible();
    log(reDispo, 'flux — désinscription effectuée (bouton « Je m’inscris » de retour)');

    // Une activité complète n'offre pas l'inscription
    await page.goto(`${BASE}/activites`, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    const complete = await page.locator('a[href^="/activites/"]', { hasText: 'Complet' }).first().getAttribute('href').catch(() => null);
    if (complete) {
      await page.goto(`${BASE}${complete}`, { waitUntil: 'load' });
      await page.getByText('Plus de place disponible').first().waitFor({ timeout: 6000 }).catch(() => {});
      const plusDePlace = await page.getByText('Plus de place disponible').first().isVisible().catch(() => false);
      const sansBouton = (await page.getByRole('button', { name: 'Je m’inscris' }).count()) === 0;
      log(plusDePlace && sansBouton, 'flux — activité complète : « Plus de place disponible », pas de bouton « Je m’inscris »');
    } else {
      log(true, 'flux — aucune activité complète en ce moment (contrôle sauté)');
    }
    await page.screenshot({ path: `${OUT}/390-flux-complet.png`, fullPage: true });
  } catch (e) {
    log(false, `flux — échec: ${e.message}`);
  }
  await ctx.close();

  await browser.close();

  const fail = results.filter((r) => !r.ok);
  console.log(`\n=== ${results.length - fail.length}/${results.length} contrôles OK ===`);
  if (fail.length) {
    console.log('ÉCHECS :');
    fail.forEach((f) => console.log('  ✗ ' + f.msg));
    process.exit(1);
  }
}

main().catch((e) => {
  console.error('Erreur:', e);
  process.exit(2);
});
