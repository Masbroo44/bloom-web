// Lance tous les tests de sécurité, dans l'ordre, et écrit les résultats dans
// tests-securite/resultats/ (resultats.md à lire, resultats.json pour garder).
//
// Depuis bloom-web :  node tests-securite/lancer-tout.mjs
// Avec les mots de passe des comptes de démonstration et le secret TOTP de
// l'admin (donnés à part, jamais écrits dans le dépôt) :
//   BLOOM_MDP_UTILISATEUR='…' BLOOM_MDP_PARTENAIRE='…' BLOOM_MDP_ADMIN='…' BLOOM_TOTP_ADMIN='…' node tests-securite/lancer-tout.mjs
//
// Pour relancer seulement certains tests, donner leurs numéros (par exemple
// « node tests-securite/lancer-tout.mjs 3 6 ») : le résultat s'affiche, mais les
// fichiers de resultats/ ne sont réécrits que quand tous les tests ont tourné.
//
// Les deux projets sont compilés dans un dossier temporaire (dist/ et ios/ ne
// sont pas touchés), servis sur localhost, puis ouverts dans Chromium.

import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { APP, PORT_APP, PORT_WEB, WEB, compiler, nettoyer, nouveauRapport, servir } from './outils.mjs';
import reseau from './01-reseau.mjs';
import xss from './02-xss.mjs';
import stockage from './03-stockage.mjs';
import toutEffacer from './04-tout-effacer.mjs';
import secrets from './05-secrets.mjs';
import donneesExternes from './06-donnees-externes.mjs';
import position from './07-position.mjs';
import dependances from './08-dependances.mjs';
import sessionAdmin from './09-session-admin.mjs';

const TESTS = [
  ['1. Réseau', reseau],
  ['2. XSS', xss],
  ['3. Stockage local', stockage],
  ['4. Tout effacer', toutEffacer],
  ['5. Secrets', secrets],
  ['6. Données externes', donneesExternes],
  ['7. Position', position],
  ['8. Dépendances', dependances],
  ['9. Session et admin', sessionAdmin],
];

const CHOISIS = process.argv.slice(2);
const A_LANCER = CHOISIS.length ? TESTS.filter(([titre]) => CHOISIS.includes(titre.split('.')[0])) : TESTS;
const RESULTATS = path.join(import.meta.dirname, 'resultats');
const rapport = nouveauRapport();
const resume = {};
const dossiers = {};
const serveurs = [];

// Ce qui a été testé : la version de chaque projet
function versions() {
  const commit = (racine) => {
    try {
      return execFileSync('git', ['log', '-1', '--format=%h %ad', '--date=short'], { cwd: racine, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    } catch {
      return 'aucun commit';
    }
  };
  const modifies = (racine) => execFileSync('git', ['status', '--porcelain'], { cwd: racine }).toString().split('\n').filter(Boolean).length;
  return {
    site: `${commit(WEB)} + ${modifies(WEB)} fichier(s) non commité(s)`,
    app: `${commit(APP)} + ${modifies(APP)} fichier(s) non commité(s)`,
    navigateur: `Chromium ${resume.chromium ?? ''}`.trim(),
    node: process.version,
  };
}

function ecrireResultats(debut) {
  mkdirSync(RESULTATS, { recursive: true });
  const compte = {};
  for (const l of rapport.lignes) compte[l.resultat] = (compte[l.resultat] ?? 0) + 1;
  const infos = { date: debut.toISOString(), duree_s: Math.round((Date.now() - debut) / 1000), versions: versions(), compte, resume, lignes: rapport.lignes };
  writeFileSync(path.join(RESULTATS, 'resultats.json'), JSON.stringify(infos, null, 2));

  const echapper = (t) => String(t).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  let md = `# Résultats des tests de sécurité\n\nLancés le ${debut.toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })} (heure de Paris), en ${infos.duree_s} s.\n\n`;
  md += `- Site : ${infos.versions.site}\n- App : ${infos.versions.app}\n- ${infos.versions.navigateur}, Node ${infos.versions.node}\n\n`;
  md += `**Bilan** : ${Object.entries(compte).map(([r, n]) => `${n} ${r}`).join(', ')}.\n\n`;
  md += 'Légende : OK, ÉCHEC, LIMITE (connue et décrite), NON TESTÉ (avec la raison), N/A (sans objet : pas de serveur).\n\n';
  for (const [titre] of TESTS) {
    const lignes = rapport.lignes.filter((l) => l.test === titre);
    md += `## ${titre}\n\n| Projet | Vérification | Résultat | Détail |\n|---|---|---|---|\n`;
    for (const l of lignes) md += `| ${l.projet} | ${echapper(l.verification)} | ${l.resultat} | ${echapper(l.detail).slice(0, 600)} |\n`;
    md += '\n';
  }
  writeFileSync(path.join(RESULTATS, 'resultats.md'), md);
  return compte;
}

const debut = new Date();
let navigateur;
try {
  console.log('Compilation des deux projets dans un dossier temporaire…');
  dossiers.web = compiler(WEB);
  dossiers.app = compiler(APP);
  serveurs.push(await servir(WEB, dossiers.web, PORT_WEB));
  serveurs.push(await servir(APP, dossiers.app, PORT_APP));
  navigateur = await chromium.launch();
  resume.chromium = navigateur.version();

  for (const [titre, test] of A_LANCER) {
    console.log(`\n${titre}`);
    try {
      await test({ navigateur, rapport, resume, dossiers });
    } catch (e) {
      rapport.noter(titre, '—', 'le test s’est arrêté avant la fin', 'NON TESTÉ', e.message.split('\n')[0]);
    }
  }
} finally {
  await navigateur?.close();
  nettoyer(Object.values(dossiers), serveurs);
}

let compte = {};
if (A_LANCER.length === TESTS.length) compte = ecrireResultats(debut);
else for (const l of rapport.lignes) compte[l.resultat] = (compte[l.resultat] ?? 0) + 1;
console.log(`\nBilan : ${Object.entries(compte).map(([r, n]) => `${n} ${r}`).join(', ')}`);
if (A_LANCER.length === TESTS.length) console.log(`Détail : ${path.relative(process.cwd(), path.join(RESULTATS, 'resultats.md'))}`);
process.exitCode = compte['ÉCHEC'] ? 1 : 0;
