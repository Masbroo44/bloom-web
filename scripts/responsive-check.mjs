// Vérification responsive à de vraies dimensions de viewport (320 / 390 / 768 px),
// sans modifier le CSS. Contrôle : débordement horizontal, présence de la navigation,
// des fiches et des boutons ; puis rejoue le parcours d'inscription.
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
  { path: '/tableau-de-bord', nom: 'donnees' },
  { path: '/activites', nom: 'activites' },
  { path: '/activites/demo-marche-collective', nom: 'fiche' },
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
    // Navigation : barre présente + pastilles de taille égale + défilable si besoin
    await page.goto(`${BASE}/`, { waitUntil: 'load' }).catch(() => {});
    const nav = await page.evaluate(() => {
      const bar = document.querySelector('.topbar__nav');
      if (!bar) return null;
      const pills = [...document.querySelectorAll('.navpill')].map((el) => Math.round(el.offsetWidth));
      return {
        pills,
        navScrollW: bar.scrollWidth,
        navClientW: bar.clientWidth,
        scrollable: bar.scrollWidth > bar.clientWidth,
      };
    });
    if (nav) {
      const sizes = new Set(nav.pills);
      log(sizes.size <= 1, `${w}px nav — pastilles de largeur égale: ${[...sizes].join('/')}px`);
      log(true, `${w}px nav — défilable horizontalement: ${nav.scrollable} (scroll=${nav.navScrollW} client=${nav.navClientW})`);
    } else {
      log(false, `${w}px nav — barre .topbar__nav introuvable`);
    }
    await ctx.close();
  }

  // --- 2. Rejeu du parcours d'inscription à 390px (contexte neuf = non connecté) ---
  const ctx = await browser.newContext({ viewport: { width: 390, height: 820 } });
  const page = await ctx.newPage();
  try {
    await page.goto(`${BASE}/activites`, { waitUntil: 'load' });
    await page.getByRole('button', { name: "M'inscrire" }).first().click();
    await page.waitForURL(/\/connexion/, { timeout: 5000 });
    log(true, 'flux — « M\'inscrire » non connecté redirige vers /connexion');

    await page.locator('.field input[type="text"]').fill('Test Mobile');
    await page.locator('.check input[type="checkbox"]').check();
    await page.getByRole('button', { name: 'Entrer dans la démo' }).click();
    await page.waitForURL(/\/activites\//, { timeout: 5000 });
    log(true, 'flux — connexion démo puis retour à la fiche de l\'activité');

    await page.getByRole('button', { name: "M'inscrire" }).first().click();
    await page.waitForTimeout(400);
    const inscrit = await page.getByRole('button', { name: 'Me désinscrire' }).first().isVisible();
    log(inscrit, 'flux — inscription effectuée (bouton « Me désinscrire » visible)');

    const okTxt = await page.getByText('Vous êtes inscrit').first().isVisible().catch(() => false);
    log(okTxt, 'flux — mention « Vous êtes inscrit·e » affichée');

    await page.getByRole('button', { name: 'Me désinscrire' }).first().click();
    await page.waitForTimeout(400);
    const reDispo = await page.getByRole('button', { name: "M'inscrire" }).first().isVisible();
    log(reDispo, 'flux — désinscription effectuée (bouton « M\'inscrire » de retour)');

    // État complet refuse l'inscription
    await page.goto(`${BASE}/activites/demo-decouverte-marche`, { waitUntil: 'load' });
    const complet = await page.getByRole('button', { name: 'Complet' }).first();
    const disabled = await complet.isDisabled().catch(() => false);
    log(disabled, 'flux — activité complète : bouton « Complet » désactivé');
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
