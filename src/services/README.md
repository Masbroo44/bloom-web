# Couche d'accès aux données — activités (contenu fictif)

Les composants n'accèdent **jamais** directement au stockage : ils passent par ce
service. Aujourd'hui, les données sont **locales** (données d'exemple, fictives) et
les inscriptions sont enregistrées dans le navigateur. Le jour où une API existe, on
remplace le corps de chaque fonction par un `fetch()` vers la route correspondante,
**sans modifier les composants**.

> ⚠️ Les routes ci-dessous sont **prévues** et **ne sont pas opérationnelles**. Elles
> décrivent le contrat visé, pas une API existante. L'authentification réelle
> (session, autorisations) reste à valider avec la filière cybersécurité avant toute
> mise en œuvre serveur.

## Fichiers

- `activitiesService.js` — les fonctions d'accès (seul point qui appellera l'API).
- `useActivities.js` — hooks React exposant les états **chargement / erreur / vide / prêt**.

## Routes prévues (non implémentées)

| Méthode | Route | Rôle | Corps / réponse |
|---|---|---|---|
| `GET` | `/api/activites` | Liste des activités | → `Activite[]` |
| `GET` | `/api/activites/:id` | Détail d'une activité | → `Activite` (ou 404) |
| `GET` | `/api/activites/inscription` | Inscriptions de l'utilisateur courant | → `string[]` (ids) |
| `POST` | `/api/activites/:id/inscription` | S'inscrire | → `{ ok, reason? }` (409 si complet) |
| `DELETE` | `/api/activites/:id/inscription` | Se désinscrire | → `{ ok }` |

L'utilisateur courant serait identifié côté serveur par la **session** (pas d'id passé
par le client). Les écritures exigeraient une authentification réelle.

## Champs attendus — `Activite`

| Champ | Type | Description |
|---|---|---|
| `id` | string | Identifiant stable |
| `titre` | string | Nom de l'activité |
| `cat` | `'bouger' \| 'souffler' \| 'manger'` | Catégorie |
| `zone` | string | Secteur indicatif (pas une adresse de partenaire) |
| `date` | string (`YYYY-MM-DD`) | Date |
| `heure` | string (`HH:MM`) | Heure de début |
| `duree` | string | Durée lisible (ex. « 45 min ») |
| `capacite` | number | Nombre maximum de participants |
| `deja` | number | Participants déjà inscrits (hors utilisateur courant) |
| `resume` | string | Phrase d'accroche |
| `details` | string | Description longue |

## États gérés par l'UI

- **chargement** : requête en cours (`status: 'loading'`).
- **erreur** : échec réseau/serveur (`status: 'error'`, message affiché, action de repli).
- **vide** : liste vide (`status: 'empty'`) → message « Aucune activité… ».
- **prêt** : données disponibles (`status: 'ready'`), ou `notfound` pour un détail absent.

Ces états existent dès maintenant pour que le passage à une vraie API ne change que
le service, pas les composants.

## Données réelles (hors de cette couche)

Les lieux (installations sportives, espaces verts, marchés) et les statistiques du
tableau de bord viennent de **données publiques réelles** servies en fichiers
statiques (`/data/…`, voir `data/README.md`) et chargées par `src/data/DataContext.jsx`.
Elles ne sont pas fictives et ne passent pas par ce service.
