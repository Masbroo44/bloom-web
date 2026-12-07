// Après « vite build » : copie dist/index.html en dist/404.html.
//
// GitHub Pages ne connaît pas les pages du site (/explorer, /lieu/…) : il n'a
// que des fichiers. Quand on recharge une page profonde, il ne trouve rien et
// sert 404.html. Avec une copie de index.html à sa place, le site se charge
// quand même et le routeur affiche la bonne page.
//
// Lancé par « npm run build » (package.json). Aucune dépendance.

import { copyFile } from 'node:fs/promises';
import path from 'node:path';

const DIST = path.resolve(import.meta.dirname, '../dist');

await copyFile(path.join(DIST, 'index.html'), path.join(DIST, '404.html'));
console.log('dist/404.html : copie de dist/index.html (pages profondes sur GitHub Pages).');
