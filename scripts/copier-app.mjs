// Construit la version web de l'app (bloom-app en mode pwa, base /bloom-web/app/)
// et la copie dans public/app/ : le site la publie avec lui sur GitHub Pages,
// à l'adresse https://masbroo44.github.io/bloom-web/app/.
//
// À lancer depuis bloom-web, quand l'app a changé : npm run build:app
// (bloom-app est à côté, dans ../bloom-app, avec ses dépendances installées).
//
// Pourquoi une copie : bloom-app est un dépôt privé. Le workflow du site (dépôt
// public) ne peut pas le lire sans un accès en plus (clé ou jeton rangé dans les
// secrets) ; on publie donc le build déjà fait, comme un fichier du site.
// L'app iPhone (Capacitor) n'est pas touchée : son build reste à la racine.

import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';

const APP = path.resolve(import.meta.dirname, '../../bloom-app');
const BUILD = path.join(APP, 'dist-web');
const CIBLE = path.resolve(import.meta.dirname, '../public/app');

if (!existsSync(path.join(APP, 'package.json'))) {
  console.error(`bloom-app introuvable à côté du site (${APP}).`);
  process.exit(1);
}
execFileSync('npm', ['run', 'build:web'], { cwd: APP, stdio: 'inherit' });
rmSync(CIBLE, { recursive: true, force: true });
cpSync(BUILD, CIBLE, { recursive: true });
console.log(`Version web de l'app copiée dans public/app/ (depuis ${path.relative(process.cwd(), BUILD)}).`);
