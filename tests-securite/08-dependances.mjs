// Test 8 — Dépendances : « npm audit » sur les deux projets, toutes les
// dépendances puis seulement celles livrées aux utilisateurs (sans les outils de
// développement). Demande l'accès au registre npm (réseau).

import { execFileSync } from 'node:child_process';
import { APP, WEB } from './outils.mjs';

const TEST = '8. Dépendances';

function audit(racine, sansDev) {
  const args = ['audit', '--json', ...(sansDev ? ['--omit=dev'] : [])];
  let sortie;
  try {
    sortie = execFileSync('npm', args, { cwd: racine, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 }).toString();
  } catch (e) {
    sortie = e.stdout?.toString() ?? ''; // npm audit sort en erreur quand il trouve une faille
    if (!sortie) throw new Error(e.stderr?.toString().slice(0, 200) || e.message);
  }
  return JSON.parse(sortie);
}

export default async function dependances({ rapport, resume }) {
  resume.audit = {};
  for (const [projet, racine] of [['site', WEB], ['app', APP]]) {
    for (const sansDev of [false, true]) {
      const quoi = sansDev ? 'dépendances livrées (--omit=dev)' : 'toutes les dépendances';
      try {
        const rapportNpm = audit(racine, sansDev);
        const v = rapportNpm.metadata?.vulnerabilities ?? {};
        const total = v.total ?? 0;
        const detail = `critique ${v.critical ?? 0}, haute ${v.high ?? 0}, moyenne ${v.moderate ?? 0}, basse ${v.low ?? 0}, info ${v.info ?? 0} · ${rapportNpm.metadata?.dependencies?.total ?? '?'} paquets`;
        const noms = Object.entries(rapportNpm.vulnerabilities ?? {}).map(([nom, x]) => `${nom} (${x.severity})`);
        rapport.verifier(TEST, projet, `npm audit, ${quoi} : aucune vulnérabilité`, total === 0, noms.length ? `${detail} · ${noms.join(', ')}` : detail);
        resume.audit[`${projet}${sansDev ? ' (livrées)' : ''}`] = { ...v, paquets: rapportNpm.metadata?.dependencies?.total };
      } catch (e) {
        rapport.noter(TEST, projet, `npm audit, ${quoi}`, 'NON TESTÉ', `npm audit n’a pas pu tourner : ${e.message}`);
      }
    }
  }
}
