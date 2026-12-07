# Données BLOOM — sources, transformations et limites

Ce dossier contient **toutes les données réellement exploitées** par le site, physiquement
présentes (pas seulement référencées par une URL). Tout est régénérable avec :

```bash
npm run build:data
```

Pour refaire les fichiers à partir des originaux déjà gardés dans `data/sources/`, sans rien
télécharger (les chiffres ne changent que si les règles du pipeline changent) :

```bash
npm run build:data -- --depuis-sources
```

## Organisation

| Dossier | Contenu | Versionné ? |
|---|---|---|
| `data/sources/` | Originaux téléchargés tels quels (GeoJSON bruts des portails). | Oui |
| `data/processed/` | Fichiers transformés par le pipeline : points légers + statistiques calculées. | Oui |
| `public/data/` | Copie de `processed/` servie au navigateur par Vite. | Non (généré, voir `.gitignore`) |

Le pipeline est `scripts/build-data.mjs`. Il télécharge, conserve l'original, puis produit
une version légère (points seulement) pour la carte et des statistiques **calculées** à
partir des données (jamais écrites à la main) pour le tableau de bord.

## Jeux de données

Tous proviennent du portail **data.toulouse-metropole.fr**, éditeur **Mairie de Toulouse**,
sous **Licence Ouverte v2.0 (Etalab)** (réutilisation libre avec mention de la source).
Récupérés le **2026-11-08**.

> Toulouse est le **territoire test** de ces données, pas une couverture nationale.

### 1. Installations sportives de la ville de Toulouse — entrée « Bouger »
- URL : https://data.toulouse-metropole.fr/explore/dataset/installations-sportives-de-la-ville-de-toulouse/
- Enregistrements : **1396** (tous géolocalisés). Mise à jour source : 2026-11-04.
- Champs utilisés : `geo_point_2d`, `famille_equipement`, `nom_installation`, `nom_equipement`,
  `type_equipement`, `adresse`, `quartier`, `acces_libre` (T/F), `accessibilite_psh` (oui/non),
  `nom_gestionnaire`.
- Alimente : carte (catégorie Bouger), filtres (famille, accès libre, accessibilité PSH, quartier),
  et les visualisations « équipements par famille », « accès libre vs réservé », « accessibilité PSH ».

### 2. Espaces verts — Toulouse — entrée « Souffler »
- URL : https://data.toulouse-metropole.fr/explore/dataset/espaces-verts/
- Enregistrements : **4301** (tous géolocalisés). Mise à jour source : 2026-11-06.
- Champs utilisés : `geo_point_2d`, `nom`, `adresse`, `quartier`, `commune`, `date_maj`.
- Alimente : carte (catégorie Souffler), filtre par quartier, visualisation « espaces verts par quartier ».
- **Note d'honnêteté** : la donnée ne dit rien du calme, de la fréquentation ni des horaires d'un
  espace vert. Le site ne les invente pas.

### 3. Implantation des modules communaux de fitness — entrée « Bouger »
- URL : https://data.toulouse-metropole.fr/explore/dataset/site-communal-dimplantation-de-fitness/
- Enregistrements source : **18** (tous géolocalisés). Mise à jour source : 2022-10-14 (donnée ancienne).
- Champs utilisés : `geo_point_2d`, `ins_nom`, `ins_adresse`, `quartier`, `acces_libre`,
  `ins_nb_equ`, `ins_detail_equ`, `acces_public_horaires`.
- **Dédoublonnage (contrôle)** : ce jeu de 2022 recoupe largement les « stations fitness »
  déjà présentes dans les installations sportives de 2026 (famille
  « Equipement d'activités de forme et de santé »). Le pipeline exclut tout site fitness
  situé à moins de **150 m** d'une station fitness des installations : **15 doublons exclus**,
  **3 sites uniques conservés** (Prairie des Filtres, Bazacle, Coulée Verte des Amidonniers).
  L'original complet (18) reste dans `data/sources/`. Les totaux et la carte n'affichent donc
  **pas** 1396 + 18 = 1414 comme des lieux distincts, mais **1399** (1396 + 3). Voir
  `stats.json` → `dedup` pour la traçabilité.
- Alimente : carte (fitness / street workout, sites uniques), compte « accès libre ».

### 4. Marchés couverts et de plein-vent — Toulouse — entrée « Mieux manger »
- URL : https://data.toulouse-metropole.fr/explore/dataset/marches-couverts-et-de-plein-vent/
- Enregistrements : **58** dans la source (tous géolocalisés), **46** gardés. Mise à jour
  source : 2026-11-06.
- Filtre (décision de l'équipe du 30/11/2026) : les **12 marchés qui ne vendent pas à manger**
  sont retirés de « Mieux manger », d'après le champ `type` de la source : `Livres` (6),
  `Forain` (2), `Brocante`, `Brocante mensuelle`, `Fleurs` et `Espace de vente destiné aux
  vendeurs non professionnels` (1 chacun). Le marché du Capitole, sans `type`, est gardé : la
  source ne dit pas ce qu'il vend. Les autres marchés gardent leur identifiant. Le nombre retiré
  est écrit dans `sources-meta.json` (`non_alimentaires_exclus`) et affiché dans Infos > Sources.
- Champs utilisés : `geo_point_2d`, `nom`, `type`, `adresse`, `code_postal`, `jours_de_tenue`,
  et les champs jour `lundi`…`dimanche` (qui contiennent l'**horaire réel** du jour, vide sinon).
- Transformation : les jours de tenue sont **déduits** des champs jour non vides ; les horaires
  affichés sont ceux de la source. Alimente : carte (catégorie Mieux manger), filtre par jour,
  visualisation « marchés par jour de tenue ».

## Transformations appliquées (pipeline)

1. **Téléchargement** de l'export GeoJSON officiel de chaque jeu → `data/sources/`.
2. **Normalisation** en « lieux » homogènes : un point (`geo_point_2d`, pas les polygones
   `geo_shape` lourds), une catégorie (bouger / souffler / manger), et seulement les champs
   réellement présents. Résultat léger : `data/processed/lieux.geojson` (points uniquement).
3. **Statistiques calculées** → `data/processed/stats.json` (comptages par famille, par quartier,
   par jour, accès libre, accessibilité PSH). Aucune valeur n'est saisie à la main.
4. **Métadonnées de source** → `data/processed/sources-meta.json` (URL, licence, date de mise à
   jour, date de récupération, volumes), affichées dans l'app pour la transparence.

## Limites importantes (ne pas survendre)

- **Accès libre ≠ gratuité.** Le champ `acces_libre` indique un accès sans réservation/club, pas
  un tarif. Le site n'affiche jamais « gratuit ».
- **Pas d'horaires d'ouverture** pour les espaces verts et la plupart des équipements : non fournis,
  donc non affichés. Seuls les marchés ont des horaires réels (affichés tels quels).
- **Pas de qualité nutritionnelle, de calme, de fréquentation** : non présents dans les données.
- **Pas de moteur d'itinéraires** : les données ne permettent pas de calculer un trajet. Le site ne
  simule aucune route (fonction reportée à un lot ultérieur à valider).
- **Fraîcheur variable** : le jeu « fitness » date de 2022 ; les trois autres de 2026. Les dates de
  mise à jour sont affichées dans l'app.
- **Doublons contrôlés** : le jeu « fitness » (2022) étant redondant à ≈83 % avec les installations
  (2026), ses doublons sont exclus (voir ci-dessus). On ne somme pas aveuglément les deux jeux.
- **Équipements ≠ sites distincts (nombre de sites non certain)** : les 1399 enregistrements sportifs
  sont des **équipements** ; un même site peut en regrouper plusieurs. La source **ne fournit aucun
  identifiant d'installation**. Regrouper par `nom_installation` donne **≈526 noms distincts**, mais
  ce n'est qu'une **approximation** : d'autres regroupements donnent des nombres différents
  (455 adresses distinctes, 1196 points géographiques distincts). On ne présente donc pas un nombre
  de sites comme certain. Méthode et valeur figurent dans `stats.json → sport_perimetre`
  (`certain: false`).
- Les comptages réels **diffèrent** des chiffres ronds cités dans le rapport de conception
  (ex. 4301 enregistrements d'espaces verts contre « 173 » dans le rapport) : le site s'appuie sur
  les données, pas sur le rapport.
