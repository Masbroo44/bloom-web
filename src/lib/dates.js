// Dates et heures des activités, écrites comme dans la maquette :
// « Aujourd’hui », « Jeu. 12 nov. », « 12h30 », « 40 min ».
// Une date est un texte « 2026-12-02 », une heure un texte « 12:30 ».

const deuxChiffres = (n) => String(n).padStart(2, '0');

// Le jour d'une date JavaScript, en texte « 2026-12-02 » (heure locale)
export function jourIso(date = new Date()) {
  return `${date.getFullYear()}-${deuxChiffres(date.getMonth() + 1)}-${deuxChiffres(date.getDate())}`;
}

// Maintenant, en texte « 2026-12-02 18:30 » : comparable à `${date} ${heure}`
export function maintenantIso() {
  const ici = new Date();
  return `${jourIso(ici)} ${deuxChiffres(ici.getHours())}:${deuxChiffres(ici.getMinutes())}`;
}

// Une activité a commencé quand son heure de début est passée
export const aCommence = (evenement) => `${evenement.date} ${evenement.heure}` <= maintenantIso();

// « 2026-12-02 » → Date (minuit, heure locale)
function versDate(texte) {
  const [annee, mois, jour] = texte.split('-').map(Number);
  return new Date(annee, mois - 1, jour);
}

// Le jour dans `n` jours, en texte
export function dansNJours(n) {
  const date = new Date();
  date.setDate(date.getDate() + n);
  return jourIso(date);
}

const majuscule = (texte) => texte.charAt(0).toUpperCase() + texte.slice(1);

// « Aujourd’hui », « Demain » ou « Jeu. 12 nov. »
export function jourLisible(texte) {
  if (texte === jourIso()) return 'Aujourd’hui';
  if (texte === dansNJours(1)) return 'Demain';
  const lisible = versDate(texte).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
  return majuscule(lisible);
}

// La pastille de date des listes (W18, W20) : { semaine: 'MAR', jour: '17', mois: 'NOV' }
export function pastilleDate(texte) {
  const date = versDate(texte);
  const court = (options) => date.toLocaleDateString('fr-FR', options).replace('.', '').slice(0, 3).toUpperCase();
  return { semaine: court({ weekday: 'short' }), jour: String(date.getDate()), mois: court({ month: 'short' }) };
}

// « 12:30 » → « 12h30 », « 18:00 » → « 18h »
export function heureLisible(heure) {
  const [h, m] = heure.split(':');
  return m === '00' ? `${Number(h)}h` : `${Number(h)}h${m}`;
}

// « 40 min », « 1 h », « 1 h 30 »
export function dureeLisible(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const reste = minutes % 60;
  return reste ? `${Math.floor(minutes / 60)} h ${deuxChiffres(reste)}` : `${minutes / 60} h`;
}

// « 2026-11-30 » → « 30/11/2026 »
export function dateCourte(texte) {
  return /^\d{4}-\d{2}-\d{2}$/.test(texte) ? versDate(texte).toLocaleDateString('fr-FR') : '';
}

// L'heure d'un message : « 14h05 » aujourd'hui, sinon « Jeu. 12 nov. · 14h05 »
export function momentLisible(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const heure = heureLisible(`${deuxChiffres(date.getHours())}:${deuxChiffres(date.getMinutes())}`);
  const jour = jourIso(date);
  return jour === jourIso() ? heure : `${jourLisible(jour)} · ${heure}`;
}
