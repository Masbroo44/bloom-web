# Tests de sécurité de BLOOM

Tests automatiques demandés par la filière cybersécurité (walkthrough et threat model de l'audit cyber v1 du 10 novembre 2026). Ils couvrent le site `bloom-web` et l'application mobile `bloom-app`. Le récap pour la cyber est dans `../references/recap-cyber.md`, l'inventaire des données dans `../references/inventaire-donnees.md`.

## Tout relancer

Depuis le dossier `bloom-web` :

```sh
node tests-securite/lancer-tout.mjs
```

Pour tester aussi la vraie connexion avec les comptes de démonstration, donner leurs mots de passe et le secret TOTP de l'admin (fournis à part, jamais écrits dans le dépôt) :

```sh
BLOOM_MDP_UTILISATEUR='…' BLOOM_MDP_PARTENAIRE='…' BLOOM_MDP_ADMIN='…' BLOOM_TOTP_ADMIN='…' node tests-securite/lancer-tout.mjs
```

Sans eux, les vérifications qui demandent une vraie connexion sont notées NON TESTÉ (depuis le 1er décembre 2026, une session écrite à la main n'ouvre plus l'espace coach ni l'administration).

Durée : environ 5 minutes. Il faut le réseau (fond de carte, service d'itinéraire, `npm audit`).

Le script compile les deux projets dans un dossier temporaire (`dist/` et `ios/` ne sont pas touchés), les sert sur `localhost:4401` (app) et `localhost:4402` (site), puis les ouvre dans Chromium avec Playwright, déjà installé dans `bloom-web`. Aucune dépendance en plus.

Résultats : `resultats/resultats.md` (à lire) et `resultats/resultats.json`. Ils sont remplacés à chaque passage. Le script se termine en erreur s'il reste un ÉCHEC.

## Les tests

| Fichier | Ce qu'il vérifie |
|---|---|
| `01-reseau.mjs` | Tous les domaines appelés au chargement et pendant un itinéraire ou une Boucle. |
| `02-xss.mjs` | Chaînes `<script>`, `<img onerror>`… dans tous les champs texte et les adresses. Elles doivent s'afficher comme du texte. |
| `03-stockage.mjs` | Toutes les clés gardées, aucun rôle, mot de passe, jeton ni position. Exceptions : l'empreinte salée du mot de passe d'un compte créé sur le téléphone (`bloom.serveur.comptes`), et la signature de la session (`bloom.session`). Une seule base IndexedDB permise, `bloom.cles` (la clé qui signe la session). Valeurs et session modifiées à la main (dont `{"compte":"admin"}`) : aucun droit en plus, session jetée, aucun plantage. |
| `04-tout-effacer.mjs` | Après « Effacer mes données », plus aucune clé `bloom.*`. |
| `05-secrets.mjs` | Clés API, jetons, `.env`, mots de passe et secret TOTP de l'admin dans le code, le code compilé et tout l'historique git. |
| `06-donnees-externes.mjs` | Fichiers de Toulouse livrés (format, champs), contrôle à la lecture, fichiers cassés ou piégés. |
| `07-position.mjs` | La position n'est jamais enregistrée ni écrite dans la console. Elle ne part que vers le service d'itinéraire. |
| `08-dependances.mjs` | `npm audit` sur les deux projets. |
| `09-session-admin.mjs` | Une vraie signature réutilisée avec un autre compte (« admin ») : refusée. Clé de signature non exportable. Admin : le mot de passe seul n'ouvre rien, 5 codes faux bloquent 5 minutes, un code d'il y a 5 minutes est refusé, le bon code ouvre l'administration. |
| `outils.mjs` | Outils communs (compiler, servir, ouvrir une page, noter un résultat). |

Résultats possibles : OK, ÉCHEC, LIMITE (connue et décrite), NON TESTÉ (avec la raison), N/A (sans objet, par exemple sans serveur).

## Limites

- Chromium seulement. Le moteur de Safari (WebKit) n'est pas installé, donc la vue web de l'iPhone n'est pas testée.
- Aucun vrai téléphone. Les journaux natifs ne sont pas lus.
- Pas de `gitleaks` : la recherche de secrets se fait par motifs.
- Le service d'itinéraire est appelé pour de vrai (quelques demandes par passage, au plus une par seconde, comme le demandent les règles de FOSSGIS).
