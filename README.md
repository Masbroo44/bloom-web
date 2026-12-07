# Bloom — version web (V5 « Aurore »)

> **Interface V5 (novembre 2026)** : le site suit la page Figma « V5 Aurore »
> (frames web W01–W24 et mobiles M00–M21). Un seul code responsive (ordinateur ≥ 960 px,
> mobile en dessous). Fond Aurore clair par défaut, mode sombre du système le soir
> (`prefers-color-scheme`). Police Nunito auto-hébergée (`@fontsource/nunito`).
> Jetons de design : `src/styles/tokens.css` (aucune couleur en dur ailleurs).
> Captures de référence : `captures/v5/` (`node scripts/export-screens.mjs <url> captures/v5`).
> Les sections plus bas décrivent encore en partie la V1 : elles restent valables pour les
> données et la cybersécurité.

Site web du projet **Bloom** (défi CareCity / DataCity, Groupe 6). Il réunit sur une carte
les lieux de bien-être d'une ville — **bouger, souffler, mieux manger** — à partir de
**données publiques ouvertes**. Territoire test des données : **Toulouse** (pas une
couverture nationale).

Le même site s'adapte automatiquement à l'ordinateur et au mobile (pas de bouton « version
mobile »). Il ne s'agit pas de l'application Android (Kotlin/Compose/Room), qui est un autre
livrable de l'équipe.

> ⚠️ Développement local uniquement. `localhost` n'est **pas** un déploiement sécurisé validé.

## Démarrage

Prérequis : Node.js ≥ 20 (testé avec Node 26) et npm.

```bash
cd bloom-web
npm install          # installe les dépendances
npm run build:data   # télécharge et transforme les données publiques (voir data/README.md)
npm run dev          # démarre le serveur de développement
```

Puis ouvrir **http://localhost:5173/**.

Autres commandes :

```bash
npm run build        # build de production (dossier dist/, sous /bloom-web/, avec 404.html)
npm run preview       # sert ce build : http://localhost:4173/bloom-web/
npm run lint          # oxlint
```

`npm run build:data` doit être lancé au moins une fois avant `npm run dev` : il crée
`public/data/` (servi au navigateur) à partir des jeux de données. Les fichiers sources et
transformés sont déjà présents dans `data/` (voir plus bas).

## Mise en ligne (GitHub Pages)

Le site est publié sur **https://masbroo44.github.io/bloom-web/** à chaque push sur `main`
(`.github/workflows/deploy.yml` : `npm ci`, copie de `data/processed/` dans `public/data/`,
`npm run build`, publication de `dist/`). À activer une fois dans le dépôt : Settings > Pages >
Source : « GitHub Actions ».

- Le site construit vit sous `/bloom-web/` (`base` dans `vite.config.js`, pour `vite build` et
  `vite preview`) ; `npm run dev` reste à la racine. Le routeur part de cette adresse
  (`basename` dans `main.jsx`) et les fichiers de `public/` passent par `src/lib/fichiers.js`
  (jamais de chemin en dur commençant par `/` dans le code ; dans le CSS, Vite réécrit les
  `url('/assets/…')` au build).
- `npm run build` copie `dist/index.html` en `dist/404.html` (`scripts/copier-404.mjs`) :
  GitHub Pages sert ce fichier pour une page profonde rechargée (`/bloom-web/explorer`…), et le
  routeur affiche la bonne page (la réponse garde le code 404).
- Les tests de sécurité compilent et servent le site à la racine (`--base /`, voir
  `tests-securite/outils.mjs`).

### La version web de l'app (`/bloom-web/app/`)

La PWA de `bloom-app` est publiée avec le site, à l'adresse
**https://masbroo44.github.io/bloom-web/app/**. `bloom-app` étant un dépôt privé, le workflow du
site ne la construit pas : on la construit ici et on la copie dans `public/app/`, qui est commité.

```bash
npm run build:app   # dans bloom-web : lance « npm run build:web » dans ../bloom-app, copie dist-web dans public/app/
```

- L'app iPhone (Capacitor) ne change pas : son build reste à la racine (`npm run build` dans `bloom-app`).
- Une page profonde de l'app rechargée (`…/app/carte`) passe par le `404.html` du site, qui la
  renvoie à l'app (`…/app/?chemin=carte`, voir `scripts/copier-404.mjs`) ; une fois l'app visitée, son
  service worker sert lui-même ces pages.
- Le site et l'app sont sur la même origine (`masbroo44.github.io`) : ils partagent le stockage du
  navigateur (`bloom.*`), donc la session et les comptes créés dans ce navigateur.

## Stack

| Rôle | Choix | Pourquoi |
|---|---|---|
| Build / dev | Vite | Rapide, configuration minimale. |
| Interface | React 19 + React Router | Composants lisibles, état d'interaction maîtrisé. |
| Carte | MapLibre GL JS + style OpenFreeMap (positron recoloré crème et sauge, sombre le soir) | Attribution visible (bouton ⓘ) ; repli si indisponible. |
| Graphiques | Barres en CSS (V5) | La maquette W21 n'utilise que des barres simples ; Chart.js n'est plus utilisé. |
| Animations | framer-motion | Bulle de navigation (`layoutId`), transitions de page, apparitions ; coupées si `prefers-reduced-motion` ou réglage « Réduire les animations ». |
| Données | Script Node (`scripts/build-data.mjs`) | Télécharge, conserve les originaux, calcule les stats. |

Les routes lourdes (carte, graphiques) sont chargées à la demande (code splitting) pour
alléger la page d'accueil.

## Structure du projet

```
bloom-web/
├── data/                 # données réellement exploitées (voir data/README.md)
│   ├── sources/          # originaux téléchargés (GeoJSON bruts)
│   └── processed/        # transformés : points légers + stats calculées
├── scripts/
│   └── build-data.mjs    # pipeline de données
├── public/
│   ├── assets/logo/      # vrais logos extraits de la charte (B, wordmark)
│   ├── favicon.png       # icône dérivée du logo
│   └── data/             # copie des données servie au navigateur (générée)
├── src/
│   ├── components/       # Header, carte, recherche, filtres, fiche, graphiques…
│   ├── pages/            # Accueil, Explorer, Tableau de bord, Activités, Connexion
│   ├── data/             # chargement des données (DataContext)
│   ├── auth/             # comptes et session de démonstration (comptesDemo, AuthContext)
│   ├── demo/             # « serveur » de démonstration dans le navigateur (événements,
│   │                     #   inscriptions, groupes, messages, signalements)
│   ├── lib/              # catégories, filtres, dates, stockage
│   └── styles/           # mise en page
├── index.html
└── vite.config.js
```

## Fonctions réellement disponibles

Testées en navigateur (desktop) pendant le développement :

- **Vitrine** expliquant la valeur pour Nathan (étudiant) et Camélia (télétravail), avec les
  trois entrées et des compteurs comptés dans les données réelles.
- **Exploration sans compte** : carte persistante (MapLibre + OpenFreeMap), recherche,
  filtres compacts sur une ligne (catégorie, accès libre, accessibilité PSH, jour de marché),
  regroupement des repères (clusters), fiche de lieu sourcée au clic, liste de résultats
  accessible, repli en liste si la carte échoue.
- **Tableau de bord** : 5 visualisations calculées à partir des données (familles
  d'équipements, accès libre, espaces verts par quartier, marchés par jour, accessibilité
  PSH), chacune avec une question citoyenne et une action.
- **Activités** (W05, W11, W12) : la liste des événements de démonstration et de ceux publiés
  par un coach, avec les filtres « Cette semaine », « Aujourd'hui » et « Le midi » (midi sur
  les 7 prochains jours, comme l'app). Une activité déjà commencée n'est plus proposée ; ouverte
  par un lien, elle affiche « Cette activité a déjà commencé. ». Le détail
  d'une activité (date, heure, durée, sorte, niveau, places restantes, « Ce que tu vas
  faire », lieu avec sa fiche, organisateur, carte), « Je m'inscris », « Ta place est
  réservée », « Me désinscrire ». Complet : « Plus de place disponible » et « Me prévenir si
  une place se libère ». Un bouton discret « Signaler » alimente l'espace admin.
- **Comptes** (W22) : connexion et création de compte (e-mail, pseudo, mot de passe de
  10 caractères minimum). Sans compte, « Je m'inscris » passe par la connexion puis revient
  à l'activité.
- **Espace partenaire** (W18, W19, W20, M17) : tableau de bord avec les vrais chiffres,
  publication d'un événement gratuit (il apparaît tout de suite dans Activités), mes
  événements avec la liste des inscrits (pseudos seulement), suppression, et « Mes groupes »
  avec une discussion par groupe.
- **Espace admin** (`/admin`, sans maquette, même mise en page que l'espace partenaire) :
  tableau de bord, événements (masquer, remontrer, supprimer, voir les signalements),
  comptes (démonstration en lecture seule ; comptes créés : suspendre, réactiver, supprimer).

Tout cela marche **sans serveur** : les données restent dans le navigateur (voir « Démo sans
serveur » plus bas). Chaque action répond après un petit délai, comme un vrai serveur.
- **Position** : le site ne demande jamais la position du navigateur (aucun appel à
  `navigator.geolocation`). Le départ d'un itinéraire est un point touché sur la carte ou
  une adresse tapée. Il reste en mémoire le temps de la page, **jamais stocké ni
  journalisé**, et ne part chez OpenStreetMap que dans le lien « Ouvrir sur
  OpenStreetMap », quand on le touche.

## Limites connues (à ne pas survendre)

- **Carte tierce** : OpenFreeMap ne garantit pas sa disponibilité. En cas d'échec, un message
  s'affiche et la **liste des lieux reste utilisable**.
- **Carte et hébergement** : MapLibre dessine la carte dans un worker livré à part
  (`dist/assets/maplibre-gl-worker-….mjs`, adresse donnée dans `MapView.jsx`). L'hébergeur
  doit servir les fichiers `.mjs` en `text/javascript`, sinon la carte reste blanche
  (`vite preview` le fait). Vérifié en ligne le 7 décembre 2026 : GitHub Pages le sert en
  `text/javascript`, et la carte s'affiche sur https://masbroo44.github.io/bloom-web/.
- **Carte = flux réseau** : demander la carte à un fournisseur tiers implique que la
  zone consultée transite par ce service. Rien n'est stocké côté Bloom, mais ce n'est pas
  « aucune donnée ne quitte le navigateur ».
- **Itinéraire = estimation** : pas de moteur d'itinéraires. La page « Itinéraire à pied »
  trace une **ligne droite** entre le point touché sur la carte et le lieu, avec une durée
  marquée « (estimation) ». Le vrai trajet s'ouvre dans OpenStreetMap (lien externe).
- **Pas d'horaires/gratuité/calme/qualité nutritionnelle inventés** : seuls les champs
  réellement présents sont affichés. « Accès libre » ≠ gratuit.
- **Événements de démonstration marqués « Exemple »** (30 novembre 2026) : aucun jeu ouvert de
  Toulouse ne recense des activités en petits groupes. Les 7 événements, le coach « Camille »,
  les groupes, leurs messages, les réponses du coach et les inscrits déjà présents sont
  inventés et portent tous la mention « Exemple ». Seuls les lieux sont réels (identifiants
  de `public/data/lieux.geojson`). Les dates suivent le jour où l'on ouvre le site. Ce
  qu'une personne crée pendant la démo (compte, événement, message) ne porte pas la mention.
  Fichier commun avec l'app : `src/demo/evenementsExemple.js` (copie conforme).
- **Sources** : regroupées dans la page Infos (`/infos#sources`) ; seule l'attribution
  OpenFreeMap / OpenStreetMap reste sur la carte.
- **Doublons de données contrôlés** : le jeu « fitness » (2022) recoupe les installations
  sportives (2026). Les 15 doublons sont exclus, 3 sites fitness uniques conservés. L'entrée
  « Bouger » compte **1399** lieux distincts (pas 1414). Voir `data/README.md` et `stats.json` → `dedup`.
- **Comptes** (30 novembre 2026, mise à jour) : trois comptes de démonstration écrits dans le
  code (« utilisateur », « partenaire », « admin »), et les comptes créés dans le navigateur
  (empreinte PBKDF2-SHA256, 100 000 tours, sel aléatoire de 16 octets, jamais le mot de
  passe ; toujours le rôle « utilisateur »). Pour les trois comptes de démonstration
  (`src/auth/comptesDemo.js`), le code garde seulement l'empreinte SHA-256 salée du mot de
  passe, calculée par le navigateur
  (`crypto.subtle`, donc seulement en `https` ou sur `localhost`). Les mots de passe sont
  donnés au jury à part, jamais dans le dépôt. La session reste sur l'appareil (clé
  `bloom.session` : l'identifiant du compte, l'heure et une signature HMAC, depuis le
  1er décembre 2026 ; clé de signature non exportable dans IndexedDB `bloom.cles`,
  `src/auth/session.js`). Une session écrite ou modifiée à la main est effacée au
  lancement. Le rôle vient toujours de la liste du code. Le compte partenaire (le coach
  « Camille », marqué « Exemple ») ouvre l'espace partenaire. Le compte admin ouvre l'espace
  admin après le mot de passe **et un code à 6 chiffres** (TOTP, `src/auth/totp.js` ; 5 codes
  faux, puis 5 minutes d'attente ; secret chiffré avec le mot de passe admin, changé par
  `scripts/chiffrer-totp.mjs`). Un compte créé ne peut ouvrir ni l'un ni l'autre. Limites et
  authentification prévue (serveur, hash salé, cookies sécurisés, blocage, Google,
  suppression de compte) : `references/auth-prevue.md`. L'ancien profil de démonstration
  (`bloom.demo.profile`) est toujours effacé au lancement s'il existe encore.
- **Paramètres et Confidentialité disent ce que le site fait vraiment** (30 novembre 2026,
  mis à jour le même jour avec les comptes et les activités) : le site garde dans le
  navigateur les réglages, la session, les comptes créés (empreinte du mot de passe), les
  inscriptions, les événements publiés, les messages des groupes et les signalements (clés
  dans « Démo sans serveur » plus bas). Rien n'est envoyé. « Se déconnecter » n'apparaît
  qu'avec un compte connecté. « Tes droits » dit « Accès, export et suppression » : la
  correction n'existe pas dans le site. Retirés : le réglage « Statistiques anonymes »
  (aucun outil de mesure d'audience n'est installé), la ligne « Mes avis » (on ne peut
  laisser aucun avis), les textes sur Argon2id et sur la conservation d'un compte. « Supprimer
  mon compte » devient « Effacer mes données de cet appareil » (même page, export proposé
  d'abord). Les notifications affichent « Pas de notification dans cette version ».
- **Espace partenaire** (30 novembre 2026, mise à jour) : « Publier l'événement » publie
  vraiment (dans le navigateur). « Publié directement. » et « Publication immédiate. L'équipe
  Bloom n'intervient qu'en cas de signalement. » reviennent, comme dans la maquette W19 : la
  modération sur signalement existe dans l'espace admin. Le formulaire ajoute aux champs de
  la maquette le point de rendez-vous, la durée et le niveau ; le lieu se choisit parmi les
  vrais lieux des données publiques, et la sorte (Bouger, Souffler, Manger) suit le lieu.
- **Itinéraire** (30 novembre 2026) : l'encadré de l'itinéraire dit que le trajet s'ouvre sur
  OpenStreetMap et que le point de départ lui est transmis quand on touche le lien ; le
  bouton s'appelle « Ouvrir sur OpenStreetMap ».
- **Politique de confidentialité à réécrire avec la cybersécurité** : la version 1 (10 novembre
  2026) décrit des comptes, Matomo et des durées de conservation qui n'existent pas sur le
  site. Sa mention est retirée du bas de la page Confidentialité. La liste de contrôle
  `references/checklist-conformite.md` décrit la version avec comptes de démonstration ;
  les points des vrais comptes y sont gardés à part, à revalider.
- **Première version réservée aux majeurs** ; aucun paiement utilisateur.
- **Responsive** vérifié par captures Playwright à 1440 et 390 px (`captures/v5/`). Reste à
  tester sur un vrai appareil tactile et avec un lecteur d'écran.

## Cybersécurité — état

Conforme aux prescriptions déjà applicables à cette étape :

- Données externes **rendues de façon sûre** : React échappe le texte ; aucun HTML externe
  n'est injecté. Le champ `infobulle` des marchés, en HTML et jamais affiché, n'est plus repris
  à l'import (30 novembre 2026). Les lieux mal formés sont écartés à la lecture
  (`src/data/chargement.js`).
- **Aucun secret** dans le frontend, les commits ou les journaux (OpenFreeMap et les portails
  open data ne nécessitent pas de clé).
- **Position** : jamais demandée par le site (voir plus haut).
- **Comptes de démonstration** (30 novembre 2026) : aucun mot de passe dans le code ni dans
  le stockage, rôle jamais lu dans le stockage. Les comptes créés gardent une empreinte
  PBKDF2 salée dans le navigateur, jamais le mot de passe. Ils ne protègent rien : voir les limites
  dans `references/auth-prevue.md`.
- **Tests de sécurité automatiques** (30 novembre 2026), pour le site et l'app :
  `node tests-securite/lancer-tout.mjs` (voir `tests-securite/README.md`). Récap pour la
  cyber : `references/recap-cyber.md`. Inventaire des données gardées ou envoyées :
  `references/inventaire-donnees.md`.

À confirmer avec la filière cybersécurité **avant** d'implémenter l'authentification réelle
(Phase 4) : méthode de hachage et paramètres (proposition : argon2id), mécanisme de session
(proposition : cookie httpOnly + session serveur), modèle d'autorisation (propriétaire des
inscriptions), durée de conservation, requêtes paramétrées / ORM, validation serveur, CSRF,
limitation des tentatives. Ces choix **ne sont pas** présentés comme validés. HTTPS/TLS sera
requis pour tout service exposé ; `localhost` n'en tient pas lieu.

## Parcours de démonstration (pour les coachs)

1. **Accueil** (`/`) : lire la promesse et les trois entrées ; les compteurs (1399 / 4301 / 46)
   viennent des données réelles (voir le contrôle de doublons ci-dessous).
2. **Explorer** (`/explorer`) : la carte de Toulouse se charge avec les clusters. Cliquer
   **Mieux manger**, choisir un jour (ex. **Samedi**), cliquer un marché dans la liste → la
   fiche s'ouvre avec les **jours et horaires réels** (les sources sont dans Infos).
3. Cliquer **Bouger**, activer **Accès libre** puis **Accessible PSH** : la carte et la liste
   se restreignent. Tester la recherche texte (ex. « capitole »).
4. Bouton de localisation (icône cible) : accepter ou refuser ; dans les deux cas la carte
   reste utilisable.
5. **Tableau de bord** (`/tableau-de-bord`) : parcourir les 5 visualisations et leurs actions.
6. **Activités** (`/activites`) : filtrer (« Aujourd'hui », « Le midi »), ouvrir une
   activité, toucher « Je m'inscris » : la page Connexion s'ouvre. « Créer un compte »
   (e-mail, pseudo, mot de passe de 10 caractères), puis retour à l'activité :
   « Je m'inscris » → « Ta place est réservée ». « Me désinscrire » sur la fiche.
7. **Coach** : se connecter avec le compte partenaire (mots de passe donnés à part), créer
   un événement dans un vrai lieu (champ « Lieu »), le publier : il est tout de suite dans
   Activités. « Mes événements » montre les inscrits (pseudos). « Mes groupes » : écrire au
   groupe, la réponse d'exemple du coach arrive quelques secondes plus tard.
8. **Admin** : se connecter avec le compte admin, ouvrir l'espace admin (`/admin`), masquer
   un événement (il disparaît d'Activités), regarder les signalements, suspendre un compte
   créé (il ne peut plus se connecter).

## Démo sans serveur : ce qui est gardé dans le navigateur

Il n'y a pas de serveur pour le jury. Le « serveur » de démonstration
(`src/demo/serveur.js`, même logique et mêmes clés que `bloom-app/src/demo/serveur.js`)
garde tout dans le `localStorage` du navigateur. Rien n'est envoyé.

| Clé | Contenu |
|---|---|
| `bloom.preferences` | Réglages d'accessibilité |
| `bloom.session` | `{ "compte": "<identifiant>" }` : seulement l'identifiant du compte connecté |
| `bloom.serveur.comptes` | Comptes créés : identifiant, e-mail, pseudo, sel, empreinte PBKDF2, jour de création, `suspendu` |
| `bloom.serveur.evenements` | Événements publiés par un coach |
| `bloom.serveur.modifs` | Événements masqués ou retirés par l'admin |
| `bloom.serveur.inscriptions` | `{ compte, evenement, rappel }` |
| `bloom.serveur.alertes` | « Me prévenir si une place se libère » : `{ compte, evenement }` |
| `bloom.serveur.signalements` | `{ evenement, jour }` |
| `bloom.serveur.messages` | Messages écrits dans les groupes, et réponses d'exemple du coach |

« Effacer mes données de cet appareil » (Paramètres) efface toutes les clés `bloom.*`.
Chaque valeur est contrôlée à la lecture, comme dans l'app (`estUnEvenement`,
`estUnMessage`… dans `src/demo/serveur.js`) : une valeur abîmée ou modifiée à la main est
écartée, la page ne plante pas. Un événement créé ici ne peut pas se faire passer pour un
exemple. Les propositions d'exemple des groupes (titre, lieu, moment, nombre de partants)
s'affichent dans la discussion ; on n'y répond pas « Je viens » sur le site (clé
`bloom.serveur.partants` : app seulement).

## Données

Voir **[`data/README.md`](data/README.md)** : URL exactes, licence (Licence Ouverte Etalab),
dates de récupération, champs utilisés, transformations, limites et visualisations alimentées.

## Logo et charte

Palette, typographies (Yeseva One, Belleza) et logo proviennent de la charte graphique de
l'équipe. Le logo et la lettre **B** sont les **vrais fichiers** extraits de `id_logo.png`
(détourés, sans redessin). Aucun SVG officiel n'était disponible ; si l'équipe en fournit un,
remplacer les PNG dans `public/assets/logo/`.

Les quatre pictos de catégorie (`public/assets/v5/icons/`) ne sont plus ceux de la maquette
V5 depuis le 30/11/2026 : ils sont redessinés en contour de 2 px, comme le reste du jeu
d'icônes. Bouger : une personne qui court (la balle de tennis ne montrait qu'un sport).
Souffler : l'arbre `arbre.svg` (les lieux sont des espaces verts). Manger et Soin : même
panier et même croix, en contour. Couleurs, cœur, halo et pointe des repères inchangés.
Les fichiers sont les mêmes dans l'app et le site. La maquette Figma n'est pas modifiée.

**Les deux bleus de la charte (5 décembre 2026, à relire)**

- **Quoi** : le turquoise `#62B8BA` et le bleu canard `#238485` reviennent. On les voit sur l'eau de la carte et les noms posés dessus, sur les barres « Où respirer ? » (page Données), sur les vagues du bas et dans le voile de l'accueil. Le soir, le fond passe lentement du vert au bleu (cycle de 60 s, coupé en mouvement réduit). Le menu ☰ garde le fond vert : il est créé à l'ouverture, sa couche ne serait pas calée sur celle de la page.
- **Où** : `src/styles/tokens.css` (`--carte-texte-eau`, `--fond-calme`, la nuit dans `prefers-color-scheme: dark`), `src/styles/layout.css` (`.app-shell::before`), `src/lib/carte.js`, `Dashboard.jsx` / `dashboard.css`, `Vague.jsx`, et les fichiers `*-bleu` de `public/assets/v5/`.
- **Règle** : vert = nature et action (boutons, Pousse, marche, parcs, pastilles actives) ; bleu = souffle, eau, air, calme, nuit. Le bleu ne remplace jamais un bouton vert.
