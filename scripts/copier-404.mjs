// Après « vite build » : copie dist/index.html en dist/404.html.
//
// GitHub Pages ne connaît pas les pages du site (/explorer, /lieu/…) : il n'a
// que des fichiers. Quand on recharge une page profonde, il ne trouve rien et
// sert 404.html. Avec une copie de index.html à sa place, le site se charge
// quand même et le routeur affiche la bonne page.
//
// La version web de l'app vit sous /bloom-web/app/ (public/app, voir
// copier-app.mjs). Une page profonde de l'app rechargée (…/app/carte) arrive
// aussi ici : un petit script la renvoie tout de suite à l'app, avec le chemin
// demandé (…/app/?chemin=carte) ; l'app remet l'adresse d'origine (main.jsx).
// Une fois l'app visitée, son service worker sert lui-même ces pages.
//
// Lancé par « npm run build » (package.json). Aucune dépendance.

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DIST = path.resolve(import.meta.dirname, '../dist');

const index = await readFile(path.join(DIST, 'index.html'), 'utf8');
// La base du site (« /bloom-web/ » en ligne, « / » pour les tests) : celle des scripts construits
const base = index.match(/src="(\/[^"]*?)assets\//)?.[1] ?? '/';
const renvoi = `<script>
      // Version web de l'app : page profonde rechargée → retour à l'app, avec le chemin demandé
      (function () {
        var app = '${base}app/';
        var chemin = location.pathname;
        if (chemin.indexOf(app) === 0) {
          location.replace(app + '?chemin=' + encodeURIComponent(chemin.slice(app.length) + location.search) + location.hash);
        }
      })();
    </script>`;
const page = index.replace(/(<meta charset="UTF-8" \/>)/, `$1\n    ${renvoi}`);
if (page === index) throw new Error('index.html : balise <meta charset> introuvable');
await writeFile(path.join(DIST, '404.html'), page);
console.log(`dist/404.html : copie de dist/index.html (pages profondes du site, et de l'app sous ${base}app/).`);
