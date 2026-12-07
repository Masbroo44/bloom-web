// Test 5 — Secrets (menace « Exposition de secrets » : clé API dans GitHub ou le
// frontend). On cherche des clés API, des jetons, des fichiers .env et des mots
// de passe dans le code des deux projets, dans le code compilé, et dans tout
// l'historique git. Outil : recherche par motifs (gitleaks n'est pas installé).

import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { APP, WEB } from './outils.mjs';

const TEST = '5. Secrets';

// Motifs de secrets connus. Les mots seuls (« token », « password ») ne suffisent
// pas : il faut une valeur affectée, sinon le moindre commentaire répond.
const MOTIFS = [
  ['clé AWS', /AKIA[0-9A-Z]{16}/],
  ['clé Google', /AIza[0-9A-Za-z_-]{35}/],
  ['jeton GitHub', /gh[pousr]_[A-Za-z0-9]{36}/],
  ['jeton Slack', /xox[baprs]-[A-Za-z0-9-]{10,}/],
  ['clé privée', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['clé Stripe', /sk_(live|test)_[A-Za-z0-9]{16,}/],
  ['jeton Mapbox', /pk\.eyJ[A-Za-z0-9_-]{20,}/],
  ['jeton JWT', /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}/],
  ['clé MapTiler', /api\.maptiler\.com[^"'\s]*key=/],
  ['valeur secrète affectée', /\b(api[_-]?key|apikey|secret|client[_-]?secret|access[_-]?token|auth[_-]?token|password|passwd|mot_?de_?passe|mdp)\b\s*[:=]\s*['"`][^'"`\s]{6,}['"`]/i],
  ['en-tête Bearer', /Bearer\s+[A-Za-z0-9._-]{20,}/],
];

// Exception autorisée par l'équipe (7 décembre 2026) : la valeur FICTIVE
// 'un-mot-de-passe-de-test-31' est le mot de passe d'un compte jetable que le
// test 3 crée dans un navigateur de test (03-stockage.mjs). Elle est dans
// l'historique git depuis que les tests sont commités, et on ne réécrit pas
// l'historique. Seule cette valeur exacte est ignorée.
const VALEUR_FICTIVE = "'un-mot-de-passe-de-test-31'";

// Dossiers lus : tout, sauf les dépendances, git et les projets natifs générés
const IGNORES = new Set(['node_modules', '.git', 'Pods', 'build', 'DerivedData', '.gradle', 'captures']);
const TEXTE = /\.(m?jsx?|json|geojson|md|html|css|plist|xml|gradle|properties|swift|kt|java|ya?ml|txt|toml|env)$|^\.env|\.gitignore$/i;

function fichiers(racine) {
  const liste = [];
  const parcourir = (dossier) => {
    for (const nom of readdirSync(dossier)) {
      if (IGNORES.has(nom)) continue;
      const chemin = path.join(dossier, nom);
      const infos = statSync(chemin);
      if (infos.isDirectory()) parcourir(chemin);
      else if (TEXTE.test(nom) && infos.size < 30_000_000) liste.push(chemin);
    }
  };
  parcourir(racine);
  return liste;
}

function chercher(texte, ou, trouves, extra) {
  const lignes = texte.split('\n');
  lignes.forEach((ligne, i) => {
    for (const [nom, motif] of [...MOTIFS, ...extra]) {
      if (motif.test(ligne)) trouves.push(`${ou}:${i + 1} (${nom}) ${ligne.trim().slice(0, 100)}`);
    }
  });
}

// Mots de passe des comptes de démonstration et secret TOTP de l'admin : fournis
// par variable d'environnement, jamais écrits dans le dépôt. On vérifie qu'ils
// n'apparaissent nulle part (le secret TOTP aussi en minuscules et en hexadécimal).
function motsDePasseFournis() {
  const echapper = (texte) => texte.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const mdp = ['BLOOM_MDP_UTILISATEUR', 'BLOOM_MDP_PARTENAIRE', 'BLOOM_MDP_ADMIN']
    .map((v) => process.env[v])
    .filter(Boolean)
    .map((valeur) => ['mot de passe de démonstration', new RegExp(echapper(valeur))]);
  const totp = process.env.BLOOM_TOTP_ADMIN;
  if (!totp) return mdp;
  return [...mdp, ['secret TOTP de l’admin', new RegExp(echapper(totp), 'i')], ['secret TOTP de l’admin (hexadécimal)', new RegExp(secretEnHexa(totp), 'i')]];
}

function secretEnHexa(base32) {
  let bits = '';
  for (const lettre of base32.toUpperCase()) bits += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(lettre).toString(2).padStart(5, '0');
  let hexa = '';
  for (let i = 0; i + 8 <= bits.length; i += 8) hexa += parseInt(bits.slice(i, i + 8), 2).toString(16).padStart(2, '0');
  return hexa;
}

export default async function secrets({ rapport, dossiers }) {
  const extra = motsDePasseFournis();
  if (!extra.length) rapport.noter(TEST, 'app et site', 'mots de passe de démonstration absents du dépôt', 'NON TESTÉ', 'mots de passe non fournis (BLOOM_MDP_UTILISATEUR, BLOOM_MDP_PARTENAIRE, BLOOM_MDP_ADMIN)');
  if (!process.env.BLOOM_TOTP_ADMIN) rapport.noter(TEST, 'app et site', 'secret TOTP de l’admin absent du dépôt', 'NON TESTÉ', 'secret non fourni (BLOOM_TOTP_ADMIN)');

  // 1. Code source et documents des deux projets
  for (const [projet, racine] of [['site', WEB], ['app', APP]]) {
    const trouves = [];
    const liste = fichiers(racine);
    for (const f of liste) {
      if (f.includes(`${path.sep}tests-securite${path.sep}`)) continue; // ce test contient les motifs eux-mêmes
      chercher(readFileSync(f, 'utf8'), path.relative(racine, f), trouves, extra);
    }
    rapport.verifier(TEST, projet, `code et documents (${liste.length} fichiers texte) : aucun secret`, trouves.length === 0, trouves.join(' | '));
    const env = liste.filter((f) => /^\.env/.test(path.basename(f)));
    rapport.verifier(TEST, projet, 'aucun fichier .env', env.length === 0, env.join(', '));
    const ignore = readFileSync(path.join(racine, '.gitignore'), 'utf8');
    rapport.noter(TEST, projet, '.gitignore écarte les fichiers .env', /^\.env/m.test(ignore) || /\*\.local/.test(ignore) ? 'OK' : 'ÉCHEC', ignore.split('\n').filter((l) => /env|local/.test(l)).join(', ') || 'aucune ligne .env');
  }

  // 2. Code compilé envoyé au navigateur
  for (const [projet, dossier] of [['site', dossiers.web], ['app', dossiers.app]]) {
    const trouves = [];
    for (const f of readdirSync(dossier, { recursive: true })) {
      const chemin = path.join(dossier, String(f));
      if (/\.(js|html|json|css)$/.test(chemin) && statSync(chemin).isFile()) chercher(readFileSync(chemin, 'utf8'), String(f), trouves, extra);
    }
    rapport.verifier(TEST, projet, 'code compilé (envoyé au navigateur) : aucun secret', trouves.length === 0, trouves.join(' | '));
  }

  // 3. Tout l'historique git
  for (const [projet, racine] of [['site', WEB], ['app', APP]]) {
    let commits = 0;
    try {
      commits = Number(execFileSync('git', ['rev-list', '--all', '--count'], { cwd: racine, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim());
    } catch {
      commits = 0; // dépôt sans aucun commit
    }
    if (commits === 0) {
      rapport.noter(TEST, projet, 'historique git', 'N/A', 'aucun commit dans ce dépôt : il n’y a pas d’historique à lire');
      continue;
    }
    const journal = execFileSync('git', ['log', '-p', '--all', '--no-color', '--no-ext-diff'], { cwd: racine, maxBuffer: 1024 * 1024 * 1024 }).toString();
    const ajouts = journal
      .split('\n')
      .filter((l) => l.startsWith('+') && !l.startsWith('+++') && !l.includes(VALEUR_FICTIVE))
      .join('\n');
    const trouves = [];
    chercher(ajouts, 'historique', trouves, extra);
    rapport.verifier(TEST, projet, `historique git (${commits} commits, toutes branches) : aucun secret ajouté`, trouves.length === 0, trouves.join(' | '));
    const noms = execFileSync('git', ['log', '--all', '--name-only', '--format='], { cwd: racine }).toString().split('\n');
    const envs = [...new Set(noms.filter((n) => /(^|\/)\.env/.test(n)))];
    rapport.verifier(TEST, projet, 'aucun fichier .env n’a jamais été commité', envs.length === 0, envs.join(', '));
  }

  rapport.noter(TEST, 'site', 'empreintes SHA-256 des comptes de démonstration dans le code', 'LIMITE', 'voulues (src/auth/comptesDemo.js) : ce ne sont pas des mots de passe, mais quelqu’un peut essayer des mots de passe un par un (references/auth-prevue.md)');
  rapport.noter(TEST, 'app et site', 'secret TOTP de l’admin chiffré dans le code', 'LIMITE', 'voulu : AES-GCM avec une clé tirée du mot de passe admin (PBKDF2). Qui trouve le mot de passe admin peut aussi déchiffrer le secret : sans serveur, les deux facteurs ne sont pas vraiment séparés (references/auth-prevue.md)');
}
