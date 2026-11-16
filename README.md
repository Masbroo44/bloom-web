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
npm run build        # build de production (dossier dist/)
npm run preview       # sert le build de production localement
npm run lint          # oxlint
```

`npm run build:data` doit être lancé au moins une fois avant `npm run dev` : il crée
`public/data/` (servi au navigateur) à partir des jeux de données. Les fichiers sources et
transformés sont déjà présents dans `data/` (voir plus bas).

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
│   ├── auth/             # profil de démonstration (AuthContext)
│   ├── activities/       # état des inscriptions (démo)
│   ├── lib/              # catégories, filtres, activités de démo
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
- **Activités (démonstration)** : liste, détail, capacité, inscription / désinscription, état
  « complet ». Stockage **local** (navigateur), non sécurisé — voir limites.
- **Géolocalisation** : demandée explicitement au clic, utilisée seulement pour centrer la
  carte, **jamais stockée ni journalisée**. Refus possible, la recherche manuelle reste
  disponible.

## Limites connues (à ne pas survendre)

- **Carte tierce** : OpenFreeMap ne garantit pas sa disponibilité. En cas d'échec, un message
  s'affiche et la **liste des lieux reste utilisable**.
- **Géolocalisation = flux réseau** : demander la carte à un fournisseur tiers implique que la
  zone consultée transite par ce service. Rien n'est stocké côté Bloom, mais ce n'est pas
  « aucune donnée ne quitte le navigateur ».
- **Itinéraire = estimation** : pas de moteur d'itinéraires. La page « Itinéraire à pied »
  trace une **ligne droite** entre le point touché sur la carte et le lieu, avec une durée
  marquée « (estimation) ». Le vrai trajet s'ouvre dans OpenStreetMap (lien externe).
- **Pas d'horaires/gratuité/calme/qualité nutritionnelle inventés** : seuls les champs
  réellement présents sont affichés. « Accès libre » ≠ gratuit.
- **Aucune donnée fictive** : aucun jeu ouvert de Toulouse ne recense des activités sport et
  bien-être ; la page Activités affiche « Les premières activités arrivent bientôt ». L'espace
  partenaire est vide tant qu'aucun partenaire réel n'est inscrit. Les réglages restent dans
  le navigateur.
- **Sources** : regroupées dans la page Infos (`/infos#sources`) ; seule l'attribution
  OpenFreeMap / OpenStreetMap reste sur la carte.
- **Doublons de données contrôlés** : le jeu « fitness » (2022) recoupe les installations
  sportives (2026). Les 15 doublons sont exclus, 3 sites fitness uniques conservés. L'entrée
  « Bouger » compte **1399** lieux distincts (pas 1414). Voir `data/README.md` et `stats.json` → `dedup`.
- **Comptes de démonstration** : la connexion actuelle est locale et **non sécurisée** (aucun
  mot de passe stocké). La vraie authentification relève de la Phase 4 (voir Cybersécurité).
- **Première version réservée aux majeurs** ; aucun paiement utilisateur.
- **Responsive** vérifié par captures Playwright à 1440 et 390 px (`captures/v5/`). Reste à
  tester sur un vrai appareil tactile et avec un lecteur d'écran.

## Cybersécurité — état

Conforme aux prescriptions déjà applicables à cette étape :

- Données externes **rendues de façon sûre** : React échappe le texte ; aucun HTML externe
  n'est injecté (le champ `infobulle` des marchés, qui contient du HTML, n'est pas rendu brut).
- **Aucun secret** dans le frontend, les commits ou les journaux (OpenFreeMap et les portails
  open data ne nécessitent pas de clé).
- **Position** demandée à l'usage, jamais conservée ni journalisée.

À confirmer avec la filière cybersécurité **avant** d'implémenter l'authentification réelle
(Phase 4) : méthode de hachage et paramètres (proposition : argon2id), mécanisme de session
(proposition : cookie httpOnly + session serveur), modèle d'autorisation (propriétaire des
inscriptions), durée de conservation, requêtes paramétrées / ORM, validation serveur, CSRF,
limitation des tentatives. Ces choix **ne sont pas** présentés comme validés. HTTPS/TLS sera
requis pour tout service exposé ; `localhost` n'en tient pas lieu.

## Parcours de démonstration (pour les coachs)

1. **Accueil** (`/`) : lire la promesse et les trois entrées ; les compteurs (1399 / 4301 / 58)
   viennent des données réelles (voir le contrôle de doublons ci-dessous).
2. **Explorer** (`/explorer`) : la carte de Toulouse se charge avec les clusters. Cliquer
   **Mieux manger**, choisir un jour (ex. **Samedi**), cliquer un marché dans la liste → la
   fiche s'ouvre avec les **jours et horaires réels** et la source.
3. Cliquer **Bouger**, activer **Accès libre** puis **Accessible PSH** : la carte et la liste
   se restreignent. Tester la recherche texte (ex. « capitole »).
4. Bouton de localisation (icône cible) : accepter ou refuser ; dans les deux cas la carte
   reste utilisable.
5. **Tableau de bord** (`/tableau-de-bord`) : parcourir les 5 visualisations et leurs actions.
6. **Activités** (`/activites`) : cliquer **M'inscrire** sur une activité → redirection vers la
   connexion de démonstration (nom + majorité) → retour à l'activité, désormais « inscrit ».
   Vérifier qu'une activité **complète** refuse l'inscription.

## Données

Voir **[`data/README.md`](data/README.md)** : URL exactes, licence (Licence Ouverte Etalab),
dates de récupération, champs utilisés, transformations, limites et visualisations alimentées.

## Logo et charte

Palette, typographies (Yeseva One, Belleza) et logo proviennent de la charte graphique de
l'équipe. Le logo et la lettre **B** sont les **vrais fichiers** extraits de `id_logo.png`
(détourés, sans redessin). Aucun SVG officiel n'était disponible ; si l'équipe en fournit un,
remplacer les PNG dans `public/assets/logo/`.
