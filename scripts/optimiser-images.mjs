// Convertit les grandes images JPEG de public/assets/v5 en WebP, à une largeur
// adaptée à leur taille d'affichage. Utilise le Chromium de Playwright (déjà
// installé) pour l'encodage : aucune dépendance en plus.
// Usage : node scripts/optimiser-images.mjs   (les .webp sont écrits à côté des .jpg)

import { chromium } from 'playwright';
import { readFile, writeFile } from 'node:fs/promises';

const DOSSIER = 'public/assets/v5';

// [fichier, largeur maximale en px, qualité 0–1]
const IMAGES = [
  ['photos/accueil-hero.jpg', 1600, 0.72], // affichée sur 1440 px
  ['photos/accueil-activites.jpg', 800, 0.72], // carte de 460 px
  ['photos/activites.jpg', 1200, 0.7], // bandeau de 1280 × 240 px
  ['photos/se-soigner.jpg', 1200, 0.7], // bloc de 640 × 220 px
  ['photos/infos.jpg', 840, 0.72], // colonne de 420 px
  ['photos/partenaire-apercu.jpg', 480, 0.75],
  ['illustrations/app-v7.jpg', 660, 0.75], // 330 × 440 px
  ['illustrations/generique-sport.jpg', 1152, 0.72], // visuel de 640 px
  ['illustrations/generique-parc-jardin.jpg', 1152, 0.72],
  ['illustrations/generique-marche.jpg', 1152, 0.72],
  ['illustrations/generique-pharmacie.jpg', 1152, 0.72],
  ['illustrations/generique-centre-soin.jpg', 1152, 0.72],
  ['illustrations/generique-sport-vignette.jpg', 168, 0.8], // vignette de 56 px
  ['illustrations/generique-parc-jardin-vignette.jpg', 168, 0.8],
  ['illustrations/generique-marche-vignette.jpg', 168, 0.8],
  ['illustrations/generique-pharmacie-vignette.jpg', 168, 0.8],
  ['illustrations/generique-centre-soin-vignette.jpg', 168, 0.8],
  ['fonds/aurore-clair-desktop.jpg', 1440, 0.7], // fonds de page (CSS)
  ['fonds/aurore-sombre-desktop.jpg', 1440, 0.7],
  ['fonds/aurore-clair-mobile.jpg', 780, 0.7],
  ['fonds/aurore-sombre-mobile.jpg', 780, 0.7],
];

const navigateur = await chromium.launch();
const page = await navigateur.newPage();

for (const [fichier, largeurMax, qualite] of IMAGES) {
  const source = await readFile(`${DOSSIER}/${fichier}`);
  // Le navigateur redimensionne l'image dans un canvas puis l'encode en WebP.
  const base64 = await page.evaluate(
    async ({ donnees, largeurMax, qualite }) => {
      const img = new Image();
      img.src = `data:image/jpeg;base64,${donnees}`;
      await img.decode();
      const largeur = Math.min(largeurMax, img.naturalWidth);
      const hauteur = Math.round((img.naturalHeight * largeur) / img.naturalWidth);
      const canvas = document.createElement('canvas');
      canvas.width = largeur;
      canvas.height = hauteur;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, largeur, hauteur);
      const blob = await new Promise((r) => canvas.toBlob(r, 'image/webp', qualite));
      const octets = new Uint8Array(await blob.arrayBuffer());
      let texte = '';
      for (const o of octets) texte += String.fromCharCode(o);
      return { base64: btoa(texte), largeur, hauteur };
    },
    { donnees: source.toString('base64'), largeurMax, qualite },
  );
  const sortie = fichier.replace(/\.jpg$/, '.webp');
  const contenu = Buffer.from(base64.base64, 'base64');
  await writeFile(`${DOSSIER}/${sortie}`, contenu);
  console.log(
    `${sortie.padEnd(48)} ${base64.largeur}×${base64.hauteur}  ${Math.round(source.length / 1024)} Ko → ${Math.round(contenu.length / 1024)} Ko`,
  );
}

await navigateur.close();
