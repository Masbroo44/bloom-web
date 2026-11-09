# BLOOM V2 — pack d'assets pour le site

Pack extrait en **lecture seule** du fichier Figma `tdQoId8NnZFO3otCIjyTro`, page **V2 (186:71)** : web desktop `186:75`, web mobile `186:76`, app `186:77`. Aucune modification du fichier Figma.

## Prototypes Figma
| Parcours | Écran de départ | URL |
|---|---|---|
| V2 · Web desktop | W00 accueil (186:78) | https://www.figma.com/proto/tdQoId8NnZFO3otCIjyTro?page-id=186%3A71&node-id=186-78&starting-point-node-id=186%3A78 |
| V2 · Web mobile | W11 accueil (186:2715) | https://www.figma.com/proto/tdQoId8NnZFO3otCIjyTro?page-id=186%3A71&node-id=186-2715&starting-point-node-id=186%3A2715 |
| V2 · App | E00 onboarding (186:2948) | https://www.figma.com/proto/tdQoId8NnZFO3otCIjyTro?page-id=186%3A71&node-id=186-2948&starting-point-node-id=186%3A2948 |

Fichier : https://www.figma.com/design/tdQoId8NnZFO3otCIjyTro?node-id=186-71

## Règles d'usage (obligatoires)
1. **Illustrations entières, jamais rognées** : `object-fit: contain` ou ratio natif conservé (`aspect-ratio: 4/3` pour 1152×864, `16/9` pour le hero 1280×720, `3/4` pour les onboarding 864×1152). Pas de `object-fit: cover` sur les illustrations.
2. **Jamais la mascotte et une illustration dans le même bloc.**
3. **Mascotte Pousse uniquement** dans les petites vignettes de coin (carte, fiche lieu), les avatars, et les pages utilitaires (Informations, Paramètres, connexion, inscription, confirmations, états vides). Pages de contenu (accueil, explorer, activités, fiches, données, événements, CTA app) : illustration en priorité.
4. **Accessibilité** : texte courant ≥ 16 px ; cibles tactiles ≥ 44 × 44 px ; contraste AA (4,5:1 texte courant, 3:1 grand texte). L'orange `#EE7A2F` est un accent, **jamais du texte** (2,8:1 sur blanc). `#549F71` n'est pas une couleur de texte courant (3,2:1). Attention : `#238485` (4,46:1) et `#777777` (4,48:1) sont juste sous AA sur blanc → utiliser `#1E6F70` / `#5E6B64` pour du texte courant.
5. Pas de mention « 18+ », pas de « démo », pas de « Bientôt disponible ». Badges stores noirs : « Télécharger dans l'App Store » / « Disponible sur Google Play ».
6. Données de lieux : uniquement des jeux ouverts réels (Toulouse Métropole, FINESS). Ne jamais inventer de chiffres, partenaires ou témoignages. Les avis de la communauté des maquettes sont fictifs (maquette).
7. Textes alternatifs : illustrations = `alt` descriptif ; mascotte décorative = `alt=""`.

## Illustrations (`illustrations/`)
Style V7 peint, étalonnées (sources graduées `-g.png`, résolution maximale disponible). WebP qualité 85 + JPG qualité 90.

| Fichier | Taille | Sujet | Utilisé dans (Figma) |
|---|---|---|---|
| `hero-pause-midi.webp` / `.jpg` | 1280×720 | Hero « pause marche à midi » | W00 accueil desktop (186:78), W11 accueil mobile (186:2715) ; app E03, M00, A04 |
| `souffler-parc-etirements.webp` / `.jpg` | 1152×864 | Souffler — étirements au parc | W00 vignette Souffler, W03 fiche, W06 données, WD-verify, WD-reset (+ mobile équivalents) ; 12 emplacements |
| `mieux-manger-marche.webp` / `.jpg` | 1152×864 | Mieux manger — marché | W00 vignette Mieux manger, W17 fiche-lieu mobile |
| `bouger-agres-parcours.webp` / `.jpg` | 1152×864 | Bouger — agrès / parcours sportif | W00 vignette Bouger, WD-profile, WM-profile ; app C09, K07 |
| `activites-marche-collective.webp` / `.jpg` | 1152×864 | Activités — marche à plusieurs | W13 activités desktop, W21 activités mobile ; app A00, A01, G00… |
| `etat-vide-banc-parc.webp` / `.jpg` | 1152×864 | État vide — banc au parc | WD-forgot, WM-forgot ; app S00, SAV, K04 |
| `onboarding-1-trouver-un-lieu.webp` / `.jpg` | 864×1152 | Onboarding 1 — trouver un lieu | W00 bloc CTA app, W11 bloc CTA app ; app C06 |
| `onboarding-2-a-votre-rythme.webp` / `.jpg` | 864×1152 | Onboarding 2 — à votre rythme | app E01, C07 |
| `onboarding-3-pause-a-deux.webp` / `.jpg` | 864×1152 | Onboarding 3 — une coupure à deux | app E02, C08, R03 |

Pas d'illustration « Se soigner » : par choix, la catégorie utilise la vignette **Pousse soin** (pas d'illustration générée).
Les fonds de carte des maquettes (« Fond cartographique réel », OpenFreeMap Liberty) sont des captures : sur le site, utiliser une vraie carte (MapLibre + style OpenFreeMap Liberty, attribution © OpenStreetMap). Ils ne sont pas inclus.

## Mascotte Pousse (`mascotte/`)
PNG transparents, détourés, recadrés au contenu, à la résolution source maximale (≈ 610–814 × 786–934 px, soit ≈ 2× la plus grande taille affichée, 440 px de haut sur desktop).

| Fichier | Taille | Rôle | Utilisé dans (Figma) |
|---|---|---|---|
| `pousse-loupe.png` | 627×821 | Vignette de coin carte/explorer | W01 (186:138), W07, W08, W12, W15, W16 ; app C00 |
| `pousse-sportive.png` | 680×848 | Vignette de coin Bouger | app C01, C04, B01, B03 (voir anomalie ci-dessous) |
| `pousse-zen.png` | 683×788 | Vignette de coin Souffler | app C02, C05, B02, C10 |
| `pousse-panier.png` | 771×843 | Vignette de coin Mieux manger | W02 fiche-lieu (186:357), W14 ; app C03, P00, B04 |
| `pousse-soin.png` | 610×934 | Vignette de coin Se soigner | W40 (251:2), W42, W43, W41, W44, W45 ; app H00, H01, H02 |
| `pousse-bravo.png` | 702×850 | Confirmations (compte créé, inscrit) | W05, WD-created, W20, WM-created ; app A02, K06, N01, S01, R02 |
| `pousse-coucou.png` | 688×824 | Connexion / inscription / avatar profil | W04 (186:615), WD-signup, WD-profile, W19, WM-signup, WM-profile ; app K00, K02, K07 |
| `pousse-intello.png` | 732×840 | Informations, sources, crédits | W22 (186:434), W26, W18, W27 |
| `pousse-outils.png` | 687×822 | Paramètres, préférences | WD-settings (221:1865), WM-settings ; app K08, K10 |
| `pousse-perplexe.png` | 720×812 | États vides, erreurs, complet | W23, WD-login_err, WD-delete, W24, W25, WM-delete ; app A03, K01, K09 |
| `pousse-calendrier.png` | 814×823 | Événements, rappels | app G02, G04, G06, R00, R01, R04 |
| `pousse-telephone.png` | 657×821 | CTA application (chat) | app G03, G05 |
| `pousse-bonjour.png` | 688×821 | Accueil questionnaire | app E04, E05 |
| `pousse-onboarding-1.png` | 713×823 | Onboarding étape 1 | app E00 |
| `pousse-onboarding-2.png` | 650×830 | Pose disponible (non placée en V2) | — |
| `pousse-onboarding-3.png` | 709×786 | Pose disponible (non placée en V2) | — |

Taille d'affichage : vignettes de coin ≈ 64–96 px de haut ; avatars ≈ 62–80 px ; pages utilitaires jusqu'à 440 px (desktop) / 140–250 px (mobile).

## Icônes (`icons/`) — SVG exportés de Figma (24 px)
Pleines `#125B4A` = état actif ; `-outline` = état inactif (contour). Composants Figma : « Composants icônes (24 px) » et « Composants icônes inactives (contour) ».

| Fichier | Usage |
|---|---|
| `icon-bouger.svg` (= `icon-sport.svg`) | Puce / catégorie Bouger |
| `icon-souffler.svg` (= `icon-espaces-verts.svg`) | Puce / catégorie Souffler (arbre) |
| `icon-souffler-respiration.svg` | Variante « souffle » (peu utilisée) |
| `icon-mieux-manger.svg` (= `icon-marches.svg`) | Puce / catégorie Mieux manger |
| `icon-soin.svg` | Puce Se soigner (croix), marqueurs pharmacie/médecin |
| `icon-fitness`, `icon-acces-libre`, `icon-accessibilite`, `icon-horaires`, `icon-itineraire`, `icon-lieu`, `icon-favoris`, `icon-informations`, `icon-inscrite` | Fiches lieu / activité |
| `icon-carte`, `icon-evenements`, `icon-groupes`, `icon-rappels`, `icon-profil` | Barre de navigation (app) — versions `-outline` pour les onglets inactifs |
| `icon-recherche`, `icon-bloom` | Recherche, pousse Bloom |
| `status-reussite.svg`, `status-attention.svg` | Grands statuts centrés (inscrit, compte créé / complet, erreur) |
`icon-soin` n'existe qu'en version pleine (pas de variante contour dans Figma).

## Logo (`logo/`)
| Fichier | Détail |
|---|---|
| `bloom-logo-noir.svg` | Logo noir `#111111` vectorisé (tracé potrace) depuis le bitmap Figma « Logo marketing original » (712×276) |
| `bloom-logo-noir@2x.png` | PNG transparent 1424×552 |
| `bloom-b-recherche.svg` / `@2x.png` | Marque « B » de la recherche (430×476), vectorisée |
| `*-source-figma.png` | Bitmaps d'origine extraits de Figma (référence) |
Le logo n'existe dans Figma que sous forme de bitmap : le SVG est une vectorisation fidèle, pas un fichier source du graphiste. Header : ≈ 90–118 px de large.

## Polices (`fonts/`)
Belleza (texte) et Yeseva One (titres), licence **SIL Open Font License 1.1** (fichiers `OFL-*.txt`). TTF + WOFF2. `@font-face` prêts dans `design-tokens.css`. Google Fonts : https://fonts.google.com/specimen/Belleza · https://fonts.google.com/specimen/Yeseva+One

## Design tokens
`design-tokens.json` (valeurs + notes + contrastes) et `design-tokens.css` (variables `--bloom-*`, `@font-face`, classes `.bloom-btn`, `.bloom-chip`, `.bloom-card`, `.bloom-illustration`). Relevés dans Figma :
- Couleurs : les plus fréquentes `#FFFFFF`, `#125B4A`, `#F1F4EC`, `#E8E8E8`, `#FAFAF7`, `#549F71`, `#238485`, `#C1E4A0` ; textes `#125B4A`, `#142D25`, `#52665B`, `#238485`. `#111111` = badges stores + logo ; `#FBF3E8` = encarts. **`#8FA092`, `#F7C59F`, `#EE7A2F` ne sont utilisés sur aucun calque V2** (conservés comme palette de marque).
- Typo : Belleza 16 px (1 385 textes), 12 (92), 24, 17, 18, 11 ; Yeseva One 22, 20, 24, 18, 28, 30, 34, 26, 44, 36.
- Rayons : 22, 26, 3, 21, 15, 20, 28, 16 ; boutons 14, puces 21, cartes 20.
- Espacements : 12, 8, 10, 6, 20, 16 ; desktop 1440 px, padding contenu 80 px, marge 160 px.
- Ombres : aucune ; texture de grain (effet Noise `#123329` 10 %) sur les fonds.
- Bouton primaire 52 px, rayon 14, `#125B4A`, Belleza 18 blanc ; secondaire blanc bord `#125B4A`. Puce 42 px (prévoir 44 px cliquables), rayon 21, bord `#E5EAE0` ; sélectionnée `#125B4A` texte blanc.

## Écrans web → routes suggérées
### Desktop (section 186:75, 1440×900)
| Node | Frame | Route |
|---|---|---|
| 186:78 | V2·W00 — accueil | `/` |
| 186:138 | V2·W01 — explorer | `/explorer` |
| 251:2 | V2·W40 — se soigner | `/se-soigner` (ou `/explorer?categorie=se-soigner`) |
| 186:357 | V2·W02 — fiche-lieu | `/lieu/:id` |
| 251:164 | V2·W42 — pharmacie | `/lieu/:id` (type pharmacie) |
| 251:257 | V2·W43 — médecin | `/lieu/:id` (type médecin) |
| 186:287 | V2·W13 — activités | `/activites` |
| 186:559 | V2·W03 — fiche | `/activites/:id` |
| 186:657 | V2·W05 — événement inscrit | `/activites/:id?etat=inscrit` |
| 186:503 | V2·W23 — événement complet | `/activites/:id?etat=complet` |
| 186:434 | V2·W22 — informations | `/infos` (ou `/projet`) |
| 186:713 | V2·W06 — données | `/donnees` |
| 186:969 | V2·W26 — crédits | `/credits` |
| 186:615 | V2·W04 — connexion | `/connexion` |
| 221:1301 | V2·WD-login_err — connexion erreur | `/connexion` (état erreur) |
| 221:1387 | V2·WD-signup — créer un compte | `/inscription` |
| 221:1487 | V2·WD-verify — vérification e-mail | `/inscription/verification` |
| 221:1713 | V2·WD-created — compte créé | `/inscription/confirmee` |
| 221:1564 | V2·WD-forgot — mot de passe oublié | `/mot-de-passe-oublie` |
| 221:1631 | V2·WD-reset — nouveau mot de passe | `/mot-de-passe/nouveau` |
| 221:1783 | V2·WD-profile — mon profil | `/profil` |
| 221:1865 | V2·WD-settings — paramètres | `/parametres` |
| 221:2090 | V2·WD-delete — supprimer le compte | `/parametres/supprimer-compte` |

### Mobile (section 186:76, 390×844)
| Node | Frame | Route |
|---|---|---|
| 186:2715 | V2·W11 — accueil | `/` |
| 186:1136 | V2·W07 — explorer (Bouger) | `/explorer` |
| 186:1290 | V2·W08 — explorer | `/explorer` (variante filtre) |
| 186:1444 | V2·W15 — explorer | `/explorer` (variante filtre) |
| 186:1598 | V2·W16 — explorer | `/explorer` (variante filtre) |
| 186:1986 | V2·W12 — explorer | `/explorer` (variante) |
| 251:353 | V2·W41 — se soigner | `/se-soigner` |
| 186:1752 | V2·W14 — fiche-lieu | `/lieu/:id` |
| 186:1834 | V2·W17 — fiche-lieu | `/lieu/:id` (marché) |
| 251:522 | V2·W44 — pharmacie | `/lieu/:id` (pharmacie) |
| 251:622 | V2·W45 — médecin | `/lieu/:id` (médecin) |
| 186:2140 | V2·W21 — activités | `/activites` |
| 186:2209 | V2·W09 — fiche | `/activites/:id` |
| 186:2309 | V2·W20 — événement inscrit | `/activites/:id?etat=inscrit` |
| 186:2409 | V2·W25 — événement complet | `/activites/:id?etat=complet` |
| 186:1916 | V2·W18 — informations (390×2318, page longue) | `/infos` |
| 186:2466 | V2·W10 — données | `/donnees` |
| 186:2776 | V2·W27 — crédits | `/credits` |
| 186:2266 | V2·W19 — connexion | `/connexion` |
| 186:2366 | V2·W24 — connexion (erreur) | `/connexion` (état erreur) |
| 222:1774 | V2·WM-signup | `/inscription` |
| 222:1871 | V2·WM-verify | `/inscription/verification` |
| 222:2088 | V2·WM-created | `/inscription/confirmee` |
| 222:1945 | V2·WM-forgot | `/mot-de-passe-oublie` |
| 222:2009 | V2·WM-reset | `/mot-de-passe/nouveau` |
| 222:2155 | V2·WM-profile | `/profil` |
| 222:2234 | V2·WM-settings | `/parametres` |
| 222:2456 | V2·WM-delete | `/parametres/supprimer-compte` |

`/projet` : pas de frame dédiée dans la V2 ; router vers la page Informations (W22 / W18) ou créer la page.

## Points connus
- **Anomalie Figma** : le composant `Pousse V7 / Sportive` (217:1293) affiche actuellement l'image de la pose *soin* (même bitmap que 246:2) ; les écrans app C01, C04, B01, B03 montrent donc Pousse soin au lieu de sportive. Le pack contient la bonne pose `pousse-sportive.png`. Correction à faire dans Figma (non faite : extraction en lecture seule).
- Textes 11–12 px présents dans Figma (attributions de carte, petites légendes) : sur le site, garder ≥ 16 px pour tout texte à lire ; seules les attributions légales de carte peuvent être plus petites.
