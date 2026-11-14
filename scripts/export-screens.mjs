// Exporte les captures ordinateur (1440) + mobile (390) de toutes les pages V5,
// pour la comparaison avec Figma. Usage :
//   node scripts/export-screens.mjs [baseURL] [dossier]
// Par défaut : http://localhost:5174 et captures/v5.

import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const BASE = process.argv[2] || 'http://localhost:5174';
const OUT = process.argv[3] || 'captures/v5';

// `inscrit` : pré-inscription locale pour montrer l'écran « place réservée ».
// `menu` : ouvre le menu ☰ (mobile seulement).
const PAGES = [
  { path: '/', nom: '01-accueil' },
  { path: '/explorer', nom: '02-explorer', attente: 6000 },
  { path: '/lieu/fitness-5', nom: '03-fiche-lieu' },
  { path: '/lieu/fitness-5/itineraire', nom: '04-itineraire', attente: 5000, clicCarte: true },
  { path: '/se-soigner', nom: '05-se-soigner', attente: 5000 },
  { path: '/soin/soin-310781935', nom: '06-fiche-soin', attente: 5000 },
  { path: '/activites', nom: '07-activites' },
  { path: '/activites/marche-du-midi', nom: '08-activite-detail', attente: 4000 },
  { path: '/activites/marche-du-midi', nom: '09-activite-place-reservee', inscrit: 'marche-du-midi' },
  { path: '/activites/yoga-doux', nom: '10-activite-complete' },
  { path: '/activites/yoga-doux?vue=alerte', nom: '11-activite-alerte' },
  { path: '/infos', nom: '12-infos' },
  { path: '/confidentialite', nom: '13-confidentialite' },
  { path: '/credits-photos', nom: '14-credits-photos' },
  { path: '/donnees', nom: '15-donnees' },
  { path: '/connexion', nom: '16-connexion' },
  { path: '/parametres', nom: '17-parametres' },
  { path: '/parametres/compte', nom: '18-parametres-compte' },
  { path: '/parametres/donnees', nom: '19-parametres-mes-donnees' },
  { path: '/parametres/supprimer', nom: '20-parametres-supprimer' },
  { path: '/partenaire', nom: '21-partenaire' },
  { path: '/partenaire/creer', nom: '22-partenaire-creer' },
  { path: '/partenaire/evenements', nom: '23-partenaire-evenements' },
  { path: '/page-inconnue', nom: '24-page-introuvable' },
  { path: '/infos', nom: '25-menu', menu: true, seulementMobile: true },
];

// deviceScaleFactor plafonné : le rendu WebGL logiciel (SwiftShader) a une surface
// max ~8192 px ; une page haute × un facteur trop grand la dépasse.
const APPAREILS = [
  { nom: 'ordinateur', width: 1440, height: 900, dsf: 1.5 },
  { nom: 'mobile', width: 390, height: 844, dsf: 1.5 },
];

async function main() {
  await mkdir(OUT, { recursive: true });
  // SwiftShader : WebGL logiciel pour que le fond de carte s'affiche en headless.
  const browser = await chromium.launch({
    args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
  });

  for (const a of APPAREILS) {
    for (const p of PAGES) {
      if (p.seulementMobile && a.nom !== 'mobile') continue;
      const ctx = await browser.newContext({
        viewport: { width: a.width, height: a.height },
        deviceScaleFactor: a.dsf,
        colorScheme: 'light',
      });
      if (p.inscrit) {
        await ctx.addInitScript((id) => localStorage.setItem('bloom.demo.inscriptions', JSON.stringify([id])), p.inscrit);
      }
      const page = await ctx.newPage();
      await page.goto(`${BASE}${p.path}`, { waitUntil: 'load' }).catch(() => {});
      await page.waitForTimeout(p.attente ?? 1800);
      if (p.clicCarte) {
        // Choisit un point de départ sur la carte pour montrer le tracé estimé.
        const zone = await page.locator('.carte-maplibre').boundingBox();
        if (zone) await page.mouse.click(zone.x + zone.width * 0.25, zone.y + zone.height * 0.8);
        await page.waitForTimeout(1500);
      }
      if (p.menu) {
        await page.click('.entete__menu');
        await page.waitForTimeout(400);
      }
      const fichier = `${OUT}/${a.nom}-${p.nom}.png`;
      await page.screenshot({ path: fichier, fullPage: !p.menu }).catch(() => {});
      console.log(`→ ${fichier}`);
      await ctx.close();
    }
  }
  await browser.close();
  console.log(`\n✓ Captures dans ${OUT}`);
}

main().catch((e) => {
  console.error('Erreur :', e);
  process.exit(1);
});
