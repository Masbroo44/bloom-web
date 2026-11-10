// Exporte des captures finales ordinateur + mobile des pages principales, pour
// l'alignement Figma. Usage : `node scripts/export-screens.mjs [baseURL] [outDir]`

import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const BASE = process.argv[2] || 'http://localhost:5174';
const OUT = process.argv[3] || '/tmp/bloom-figma';

const PAGES = [
  { path: '/', nom: 'accueil', full: true },
  { path: '/explorer', nom: 'explorer', full: false },
  { path: '/lieu/marches-0', nom: 'fiche-lieu', full: false },
  { path: '/se-soigner', nom: 'se-soigner', full: false },
  { path: '/activites', nom: 'activites', full: true },
  { path: '/activites/demo-marche-collective', nom: 'fiche', full: true },
  { path: '/donnees', nom: 'donnees', full: true },
  { path: '/infos', nom: 'infos', full: true },
  { path: '/credits', nom: 'credits', full: false },
  { path: '/connexion', nom: 'connexion', full: true },
];
// deviceScaleFactor plafonné : le rendu WebGL logiciel (SwiftShader) a une surface
// max ~8192 px ; une page haute (tableau de bord) × un facteur trop grand la dépasse.
const DEVICES = [
  { nom: 'ordinateur', width: 1440, height: 900, dsf: 2 },
  { nom: 'mobile', width: 390, height: 844, dsf: 1.5 },
];

async function main() {
  await mkdir(OUT, { recursive: true });
  // SwiftShader : WebGL logiciel pour que le fond de carte s'affiche en headless.
  const browser = await chromium.launch({
    args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
  });

  for (const d of DEVICES) {
    const ctx = await browser.newContext({
      viewport: { width: d.width, height: d.height },
      deviceScaleFactor: d.dsf,
    });
    const page = await ctx.newPage();
    for (const p of PAGES) {
      await page.goto(`${BASE}${p.path}`, { waitUntil: 'load' }).catch(() => {});
      // Laisse le temps aux tuiles / graphiques de se dessiner.
      await page.waitForTimeout(p.nom === 'explorer' ? 5500 : 1800);
      const file = `${OUT}/${d.nom}-${p.nom}.png`;
      await page.screenshot({ path: file, fullPage: p.full }).catch(() => {});
      console.log(`→ ${file}`);
    }
    await ctx.close();
  }
  await browser.close();
  console.log(`\n✓ Captures dans ${OUT}`);
}

main().catch((e) => {
  console.error('Erreur:', e);
  process.exit(1);
});
