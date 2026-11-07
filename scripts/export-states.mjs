// Exporte des captures d'ÉTATS particuliers (ordinateur + mobile), même format que
// export-screens.mjs : fiche d'un lieu, événement après inscription, événement
// complet, fenêtre « Informations et crédits » ouverte.
//
// Usage : `node scripts/export-states.mjs [baseURL] [outDir]`

import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const BASE = process.argv[2] || 'http://localhost:5174';
const OUT = process.argv[3] || '/tmp/bloom-figma';
// dsf plafonné sur mobile (voir export-screens.mjs : limite de surface SwiftShader).
const DEVICES = [
  { nom: 'ordinateur', width: 1440, height: 900, dsf: 2 },
  { nom: 'mobile', width: 390, height: 844, dsf: 1.8 },
];

async function shot(ctx, file, fn, full = false) {
  const page = await ctx.newPage();
  await fn(page);
  await page.screenshot({ path: file, fullPage: full }).catch(() => {});
  console.log(`→ ${file}`);
  await page.close();
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch({
    args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
  });

  for (const d of DEVICES) {
    const vp = { viewport: { width: d.width, height: d.height }, deviceScaleFactor: d.dsf };

    // 1. Fiche d'un lieu (clic sur un résultat → fiche au-dessus de la carte)
    {
      const ctx = await browser.newContext(vp);
      await shot(ctx, `${OUT}/${d.nom}-fiche-lieu.png`, async (page) => {
        await page.goto(`${BASE}/explorer`, { waitUntil: 'load' });
        await page.waitForTimeout(4000);
        await page.locator('.results__list li button').first().click().catch(() => {});
        await page.waitForSelector('.placecard', { timeout: 4000 }).catch(() => {});
        await page.waitForTimeout(1200);
      });
      await ctx.close();
    }

    // 2. Fenêtre « Informations et crédits » ouverte
    {
      const ctx = await browser.newContext(vp);
      await shot(ctx, `${OUT}/${d.nom}-credits.png`, async (page) => {
        await page.goto(`${BASE}/explorer`, { waitUntil: 'load' });
        await page.waitForTimeout(3500);
        await page.getByRole('button', { name: 'Informations et crédits' }).click().catch(() => {});
        await page.waitForTimeout(600);
      });
      await ctx.close();
    }

    // 3. Événement complet (activité démo déjà pleine)
    {
      const ctx = await browser.newContext(vp);
      await shot(
        ctx,
        `${OUT}/${d.nom}-evenement-complet.png`,
        async (page) => {
          await page.goto(`${BASE}/activites/demo-decouverte-marche`, { waitUntil: 'load' });
          await page.waitForTimeout(1200);
        },
        true,
      );
      await ctx.close();
    }

    // 4. Événement après inscription (connexion démo puis inscription)
    {
      const ctx = await browser.newContext(vp);
      await shot(
        ctx,
        `${OUT}/${d.nom}-evenement-inscrit.png`,
        async (page) => {
          await page.goto(`${BASE}/activites`, { waitUntil: 'load' });
          await page.waitForTimeout(600);
          await page.getByRole('button', { name: "M'inscrire" }).first().click();
          await page.waitForURL(/\/connexion/, { timeout: 5000 });
          await page.locator('.field input[type="text"]').fill('Profil démo');
          await page.locator('.check input[type="checkbox"]').check();
          await page.getByRole('button', { name: 'Entrer dans la démo' }).click();
          await page.waitForURL(/\/activites\//, { timeout: 5000 });
          await page.getByRole('button', { name: "M'inscrire" }).first().waitFor({ timeout: 4000 });
          await page.getByRole('button', { name: "M'inscrire" }).first().click();
          await page.getByRole('button', { name: 'Me désinscrire' }).first().waitFor({ timeout: 4000 });
          await page.waitForTimeout(500);
        },
        true,
      );
      await ctx.close();
    }
  }

  await browser.close();
  console.log(`\n✓ Captures d'états dans ${OUT}`);
}

main().catch((e) => {
  console.error('Erreur:', e);
  process.exit(1);
});
