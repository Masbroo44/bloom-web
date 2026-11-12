// Couche d'accès aux données des ACTIVITÉS (contenu fictif, « données d'exemple »).
//
// ⚠️ Ces fonctions renvoient aujourd'hui des données LOCALES. Elles constituent le
// seul point du code qui appellera, plus tard, de vrais endpoints : les composants
// ne connaissent que ce service, jamais le stockage. Les routes ci-dessous sont
// PRÉVUES et NON opérationnelles (voir src/services/README.md). On ne les présente
// pas comme une API existante.
//
// Routes prévues (non implémentées à ce jour) :
//   GET    /api/activites                 → liste des activités
//   GET    /api/activites/:id             → détail d'une activité
//   GET    /api/activites/inscription     → inscriptions de l'utilisateur courant
//   POST   /api/activites/:id/inscription → s'inscrire
//   DELETE /api/activites/:id/inscription → se désinscrire
//
// Le jour où l'API existe, on remplace le corps de chaque fonction par un fetch()
// vers la route correspondante, sans toucher aux composants.

import {
  ACTIVITIES,
  getActivity as getLocalActivity,
  readInscriptions,
  writeInscriptions,
  readAlertes,
  writeAlertes,
  isFull,
} from '../lib/activities.js';

// Enveloppe une valeur locale dans une promesse (remplacée par fetch() plus tard).
const local = (data) => Promise.resolve(data);

export async function listActivities() {
  // FUTUR : return fetch(`${API}/activites`).then(checkOk).then(r => r.json())
  return local(ACTIVITIES);
}

export async function fetchActivity(id) {
  // FUTUR : GET /api/activites/:id  (404 → null)
  return local(getLocalActivity(id) ?? null);
}

export async function fetchMyInscriptions() {
  // FUTUR : GET /api/activites/inscription  (utilisateur courant via session)
  return local(readInscriptions());
}

export async function registerInscription(id) {
  // FUTUR : POST /api/activites/:id/inscription
  const ids = readInscriptions();
  if (ids.includes(id)) return local({ ok: true, ids });
  const a = getLocalActivity(id);
  if (!a) return local({ ok: false, reason: 'introuvable', ids });
  if (isFull(a, false)) return local({ ok: false, reason: 'complet', ids });
  const next = [...ids, id];
  writeInscriptions(next);
  return local({ ok: true, ids: next });
}

export async function cancelInscription(id) {
  // FUTUR : DELETE /api/activites/:id/inscription
  const next = readInscriptions().filter((x) => x !== id);
  writeInscriptions(next);
  return local({ ok: true, ids: next });
}

// Alerte « me prévenir si une place se libère » (W06 → W13).
// FUTUR : POST /api/activites/:id/alerte — aujourd'hui, rien n'est envoyé.
export async function fetchMyAlertes() {
  return local(readAlertes());
}

export async function enableAlerte(id) {
  const ids = readAlertes();
  const next = ids.includes(id) ? ids : [...ids, id];
  writeAlertes(next);
  return local({ ok: true, ids: next });
}
