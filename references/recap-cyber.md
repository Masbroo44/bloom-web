# Récap des tests de sécurité pour la filière cybersécurité

Version du 30 novembre 2026, mise à jour le 30 novembre 2026 au soir et le 1er décembre 2026. Projet BLOOM : site `bloom-web` et application mobile `bloom-app`.

Ce document reprend le threat model v1 et le walkthrough de l'audit cyber v1 (10 novembre 2026). Pour chaque menace et chaque test, il dit ce qui a été testé, comment, le résultat réel et ce qui est prévu plus tard. Le détail ligne par ligne est dans `tests-securite/resultats/resultats.md`.

## Mise à jour du 1er décembre 2026 : session signée et code admin

Demande du chef de projet. Ce qui change, dans l'app et sur le site (même code) :

1. **Double authentification des admins : faite.** Après le mot de passe, le compte admin doit taper un code à 6 chiffres. C'est un TOTP (RFC 6238 : HMAC-SHA-1, pas de 30 s, 6 chiffres), calculé par Web Crypto, sans bibliothèque. Le calcul est vérifié avec les vecteurs de test de la RFC. L'écart signalé le 30/11 au soir (« compte admin sans MFA ») est **corrigé**.
2. **5 codes faux, puis 5 minutes d'attente.** Pendant l'attente, même le bon mot de passe ne mène plus au code.
3. **Secret TOTP hors des dépôts.** Le code garde seulement le secret chiffré (AES-GCM), avec une clé tirée du mot de passe admin (PBKDF2, 100 000 tours). Le secret en clair et son adresse `otpauth://` sont dans `mots-de-passe-demo.txt`, à côté des dépôts. Le test 5 vérifie que le secret n'apparaît ni dans le code, ni dans le code compilé, ni dans l'historique git (variable `BLOOM_TOTP_ADMIN`).
4. **Session signée.** `bloom.session` contient l'identifiant du compte, l'heure et une signature HMAC-SHA-256. La clé est créée à la première connexion, gardée dans IndexedDB (`bloom.cles`) et **non exportable**. La signature est vérifiée au lancement : une session écrite ou modifiée à la main est effacée. Le rôle est toujours relu dans la liste des comptes.
5. **La LIMITE du test 3 est corrigée.** Écrire `{"compte":"admin"}` ou `{"compte":"partenaire"}` à la main n'ouvre plus rien, ni dans l'app ni sur le site. Ces vérifications passent de LIMITE à OK.
6. **Nouveau test 9** (`09-session-admin.mjs`) : une vraie signature réutilisée avec le compte changé en « admin » (refusée), la clé non exportable, le mot de passe admin seul (aucune session), 5 codes faux (blocage), un code d'il y a 5 minutes (refusé), le bon code (administration ouverte).
7. **Ce qui reste une limite, sans serveur** (détail dans `auth-prevue.md`) : quelqu'un qui exécute du code dans la console de la page peut encore signer avec la clé ; le secret TOTP est chiffré avec le mot de passe admin, donc les deux facteurs ne sont pas vraiment séparés ; le compteur d'essais est dans le navigateur ; un code peut servir deux fois pendant sa validité ; les essais de mot de passe restent illimités.
8. **Inventaire des données** : deux nouveautés, la clé `bloom.mfa` (nombre de codes faux, fin de l'attente) et la base IndexedDB `bloom.cles` (la clé de signature, pas une donnée personnelle). « Effacer mes données » efface les deux.
9. **Tests changés** : le test 2 ouvre l'espace coach par une vraie connexion (avant, par une session écrite à la main) ; le test 3 attend une session signée et permet une seule base IndexedDB, `bloom.cles`.

10. **Dernier passage** : 1er décembre 2026 à 9 h 35, en 7 min 4 s, avec les trois mots de passe et le secret TOTP : **166 OK, 3 LIMITE, 2 NON TESTÉ, 8 N/A, 1 ÉCHEC**. Test 3 : 49 OK, plus aucune LIMITE. Test 9 : 28 OK. Nouvelle LIMITE voulue : le secret TOTP chiffré dans le code (point 7).
11. **ÉCHEC du test 8 (app), corrigé le même matin** : `npm audit fix` (sans `--force`, accord du chef de projet) fait passer `cross-spawn` de 7.0.6 à 7.1.2 ; `package.json` ne change pas. Passage suivant, à 9 h 46 : de nouveau 166 OK, 3 LIMITE, 2 NON TESTÉ, 8 N/A, 1 ÉCHEC, et l'ÉCHEC ne compte plus que les 4 vulnérabilités moyennes déjà gardées (critique 0). Avant ce correctif, il y avait un nouvel avis du 1er décembre sur `cross-spawn` 7.0.6 (GHSA-ghv9-86vm-4v8m, « critique » : injection de commande sous Windows quand on lance un fichier batch), venu de deux outils de développement (`@capacitor/cli` et `vite-plugin-pwa`) ; `npm audit --omit=dev` : 0 vulnérabilité dans ce qui est livré. Correctif proposé par npm (`npm audit fix`), non appliqué : il change le fichier des dépendances, à décider par l'équipe.

## Mise à jour du 30 novembre 2026 au soir (vagues 1 à 3 de l'app complète)

Ce qui change pour la sécurité et la vie privée :

1. **Viseur est codé** (Ancrage avec la caméra). Une image environ par seconde, réduite, est analysée sur l'iPhone par la reconnaissance d'images d'Apple (Vision), puis oubliée. Seuls des mots reviennent (« bench », « tree »…). Rien n'est gardé ni envoyé. L'autorisation caméra est demandée par l'iPhone. C'est conforme à la décision cyber du 30/11. La photo de profil reste le point à trancher (plus haut).
2. **Comptes dans l'app, en démonstration** (décision du chef de projet, 30/11 au soir) : trois comptes de démo (utilisateur, coach, admin) et des comptes créés sur le téléphone. Les comptes créés gardent l'e-mail, le pseudo et une **empreinte PBKDF2-SHA-256** du mot de passe (100 000 tours, sel aléatoire), jamais le mot de passe. Le rôle d'un compte créé est toujours « utilisateur », jamais lu dans le stockage. La session ne contient que l'identifiant. Confidentialité le dit.
3. **Écart à signaler : compte admin de démonstration sans double authentification.** La MFA obligatoire des admins reste **décrite seulement** (`auth-prevue.md`), comme décidé par le chef de projet. L'admin de démo ne donne accès à aucune donnée réelle. *(Corrigé le 1er décembre : voir plus haut.)*
4. **Limite connue, la même que sur le site** : écrire `{"compte":"admin"}` dans `bloom.session` ouvre l'administration de l'app sans mot de passe. Sans serveur, le téléphone ne peut garder aucun secret. Le test 3 la classe en LIMITE. *(Corrigé le 1er décembre : session signée.)*
5. **Données nouvelles sur le téléphone** : inscriptions, groupes, messages (texte libre écrit par la personne), propositions, signalements, événements créés par le coach. Rien n'est envoyé. « Effacer mes données » efface tout. Détail : `inventaire-donnees.md`.
6. **Bilan et suggestions** : l'humeur dite par la personne (1 à 5) est gardée sur le téléphone avec l'avis, et sert seulement à choisir une suggestion, sur le téléphone. Ce n'est pas un diagnostic.
7. **Mots de passe de démonstration** : hors des dépôts (fichier `mots-de-passe-demo.txt` à côté des deux dépôts). Le test 5 les cherche dans le code, le code compilé et l'historique git (variables `BLOOM_MDP_UTILISATEUR`, `BLOOM_MDP_PARTENAIRE`, `BLOOM_MDP_ADMIN`).
8. **Dernier passage** : 30 novembre 2026 à 23 h 34, en 5 min 42 s : 132 OK, 4 LIMITE, 2 NON TESTÉ, 8 N/A, 1 ÉCHEC (`npm audit` des outils de développement de l'app, gardé). Les chiffres plus bas datent du passage de 16 h 33.
9. **Tests ajoutés (test 3)** : un parcours avec un compte créé (empreinte gardée, mot de passe jamais gardé, session = identifiant), un rôle écrit à la main dans un compte créé ou dans la session (aucun droit), et des valeurs piégées dans toutes les nouvelles clés (aucun écran ne plante, aucun code exécuté).

## Deux points à trancher par la cyber

Ces deux écarts aux décisions du 30/11 sont laissés tels quels, à la demande du chef de projet. La cyber décide.

1. **Données ouvertes « seulement la ville de Toulouse ».** Les lieux viennent de quatre jeux de Toulouse Métropole. Les lieux de soin, eux, viennent de **FINESS (data.gouv.fr)**, un fichier national publié par l'État et filtré sur la commune de Toulouse. Il faut soit accepter FINESS, soit retirer « Se soigner », soit élargir la décision.
2. **Images.** La décision vise le Viseur : aucune image gardée ni envoyée. Le Viseur est codé depuis le 30 novembre au soir et la respecte (voir plus haut). Mais l'app a déjà une **photo de profil** (Moi, écran A32b), prise avec la caméra ou choisie dans la galerie. Elle est **gardée sur le téléphone**, réduite à 256 × 256 points, jamais envoyée, et effaçable (« Sans photo » ou « Effacer mes données »). Il faut dire si cette photo est acceptée ou si elle doit disparaître.

## Comment les tests ont tourné

- **Commande :** depuis `bloom-web`, `node tests-securite/lancer-tout.mjs`. Avec les mots de passe des comptes de démonstration et le secret TOTP de l'admin, donnés à part : `BLOOM_MDP_UTILISATEUR='…' BLOOM_MDP_PARTENAIRE='…' BLOOM_MDP_ADMIN='…' BLOOM_TOTP_ADMIN='…' node tests-securite/lancer-tout.mjs`.
- **Ce qui est testé :** les deux projets, compilés dans un dossier temporaire, servis sur `localhost`, puis ouverts dans Chromium par Playwright (déjà installé dans `bloom-web`). Aucune dépendance ajoutée.
- **Dernier passage :** 30 novembre 2026 à 16 h 33, heure de Paris, en 4 min 47 s. Site au commit `85acf9d` avec 20 fichiers modifiés non commités. App sans aucun commit. Chromium 158, Node 26.
- **Bilan :** 122 vérifications. 109 OK, 1 ÉCHEC, 3 LIMITE (connue et décrite), 2 NON TESTÉ, 7 N/A.
- **Avant les corrections** (passage de 13 h 04) : 101 OK et 9 ÉCHEC. Huit échecs sont corrigés (voir plus bas). Le dernier est gardé par décision du chef de projet.

Ce qui n'a pas pu tourner, et pourquoi :

- **Moteur de Safari (WebKit) :** non installé. La vue web de l'iPhone n'est donc pas testée. Tout tourne dans Chromium.
- **Vrais téléphones :** aucun test automatique sur iPhone ou Android. Les journaux natifs ne sont pas lus.
- **gitleaks :** non installé. La recherche de secrets se fait par motifs (`git log -p` et lecture des fichiers).
- **Script d'import des données (`scripts/build-data.mjs`) :** non lancé. Il télécharge les jeux de Toulouse et réécrit `public/data`.

## Décisions cyber du 30 novembre 2026, et ce qu'elles deviennent

| Décision | État au 30/11 au soir |
|---|---|
| Pas de compte pour le jury | **Remplacée** le même jour par le chef de projet. Depuis le 30/11 au soir, l'app et le site ont trois comptes de démonstration écrits dans le code (utilisateur, partenaire ou coach, admin) et la création de compte, gardée sur l'appareil. C'est une démo. La vraie authentification est prévue (`references/auth-prevue.md`). |
| MFA obligatoire pour les admins, facultative pour les utilisateurs, connexion Google | **MFA admin faite le 1er décembre** (code TOTP après le mot de passe, app et site). Facultative pour les autres et connexion Google : prévues avec le serveur (`auth-prevue.md`). |
| Données gardées sur l'appareil, bouton pour les effacer | Fait dans l'app et le site. Testé (test 4). |
| Bouton « supprimer le compte » avec les comptes | Prévu avec le serveur. |
| Caméra (Viseur, plus tard) : autorisation demandée, aucune image gardée ni envoyée | Viseur n'est pas codé. Le texte d'autorisation de l'iPhone existe. **À trancher** : la photo de profil, gardée sur le téléphone (voir en haut). |
| Pas d'hébergeur, dépôt GitHub local | Aucun hébergeur. Le dépôt GitHub `Masbroo44/bloom-web` existe : il est **privé** (vérifié avec `gh repo view`, dernier envoi le 16/11). L'app n'a aucun dépôt distant. |
| Données ouvertes : seulement la ville de Toulouse | **À trancher** : les lieux de soin viennent de FINESS, fichier national filtré sur Toulouse (voir en haut). |
| Signalement et envoi d'image : plus tard | Depuis le 30/11 au soir : « Signaler cette activité » (app et site), gardé sur l'appareil et vu par l'admin de démonstration. Aucun envoi d'image. |
| Itinéraire : seuls départ et arrivée envoyés à OSRM/FOSSGIS, rien gardé | App : vrai, une demande par trajet. La Boucle envoie aussi 2 ou 3 lieux publics. BLOOM ne garde rien. **FOSSGIS peut garder la demande dans les journaux de son serveur** (page « Privacy » de routing.openstreetmap.de, lue le 30/11). Les textes Position et Confidentialité le disent. Site : il n'appelle pas OSRM. Son lien ouvre openstreetmap.org avec le départ et l'arrivée quand on le touche. |

## Les trois tests du walkthrough

| Test | Comment | Résultat | Plus tard |
|---|---|---|---|
| **N° 1, flux réseau** (page d'accueil, carte) | Chargement de 17 écrans de l'app et 12 pages du site, puis un itinéraire et une Boucle. Toutes les requêtes sont notées. | **OK.** App : `localhost`, `tiles.openfreemap.org`, et `routing.openstreetmap.de` pendant un trajet. Site : `localhost` et `tiles.openfreemap.org`. Aucun appel à data.toulouse-metropole.fr (copie datée livrée). Plus aucun lien vers Plans (Apple). | Ajouter l'hébergeur à la liste. Le dire dans la politique de confidentialité. |
| **N° 2, injection XSS** (champs de saisie) | Cinq chaînes classiques (`<script>`, `<img onerror>`, `<svg onload>`, `<iframe srcdoc>`, `' OR '1'='1' --`) dans chaque champ texte et dans les adresses. Une image SVG piégée en photo de profil. | **OK** (22 vérifications). Tout s'affiche comme du texte. Rien ne s'exécute. Aucun code n'insère de HTML brut. « Ce qui te pèse » n'a pas de champ texte (des choix). | Nettoyage côté serveur de toutes les saisies, avec le serveur. |
| **N° 3, intégrité de la session** (`role=admin`) | Connexion réelle avec le compte partenaire, lecture du stockage, puis sessions modifiées à la main (huit sur le site, six dans l'app), et une vraie signature réutilisée avec un autre compte (test 9). | **OK** : écrire `"role":"admin"`, un compte inventé, ou l'identifiant `"admin"` ou `"partenaire"` à la main ne donne aucun droit, et la session est effacée. Depuis le 1er décembre, la session est signée (HMAC, clé non exportable). **Limite restante** : du code tapé dans la console de la page peut encore signer avec la clé. | Session serveur, cookie signé par le serveur, `HttpOnly`, rôle vérifié par le serveur (`auth-prevue.md`). |

## Les neuf menaces du threat model

| Menace | Ce qui a été testé et comment | Résultat | Plus tard |
|---|---|---|---|
| **Injection SQL** | Les chaînes SQL du test 2 dans tous les champs. | **N/A** : pas de serveur ni de base. Aucune saisie ne quitte l'appareil. | Requêtes préparées, validation des entrées, droits limités du compte de la base. |
| **Vol de compte** | Comptes de démonstration : mot de passe et secret TOTP absents du code, du code compilé, des docs et de l'historique git (test 5). Mot de passe tapé ni gardé ni envoyé (test 3). Admin : code à 6 chiffres, blocage après 5 codes faux (test 9). | **OK** pour ces points. **LIMITE** : l'empreinte SHA-256 est lisible dans le code envoyé au navigateur, et le secret TOTP y est chiffré avec le mot de passe admin. Les essais de mot de passe sont illimités. | Hash salé et lent côté serveur, politique ANSSI, MFA, blocage après plusieurs essais. |
| **Accès non autorisé** (espace admin) | Espace admin (app et site) et espace partenaire, testés avec des sessions modifiées et une signature réutilisée (tests 3 et 9). Connexion admin : mot de passe seul, codes faux, vieux code, bon code (test 9). | **OK** : aucune session modifiée n'ouvre un espace ; l'admin demande le mot de passe et le code. **LIMITE** : signer depuis la console de la page reste possible sans serveur. | Authentification obligatoire, rôles vérifiés côté serveur, MFA admin. |
| **DDoS** | Aucun serveur BLOOM. Côté app, le nombre de demandes au service d'itinéraire est compté (test 1). | **N/A** pour BLOOM. **OK** : une seule demande par trajet, aucune pendant la marche. Cela respecte la règle de FOSSGIS (une demande par seconde au plus). | Limitation des demandes et protection anti-DDoS avec l'hébergeur. |
| **Fuite de données** (base ou journaux) | Position de test reconnaissable, puis recherche dans le stockage, la console et les requêtes (test 7). | **OK** : la position n'est jamais enregistrée ni écrite dans la console. Elle ne part que vers le service d'itinéraire. Le site ne demande jamais la position. **LIMITE** : FOSSGIS peut garder la demande et l'adresse IP. OpenFreeMap reçoit la zone affichée et l'adresse IP. **NON TESTÉ** : journaux natifs des téléphones. | Pas de données sensibles dans les journaux du futur serveur. Chiffrement et contrôle d'accès. |
| **Exposition de secrets** | Recherche de clés API, jetons, clés privées, `.env` et mots de passe dans 360 fichiers, le code compilé et les 48 commits du site (test 5). | **OK** : aucun secret, aucun `.env`, `.gitignore` les écarte. Aucune clé n'est nécessaire (OpenFreeMap, OSRM). L'app n'a pas d'historique git (aucun commit). | Clés hors du dépôt, rotation des clés, nettoyage de l'historique si besoin. |
| **Données externes compromises** | Contrôle des fichiers livrés (format, coordonnées dans Toulouse, champs, HTML), puis fichiers cassés ou piégés envoyés pendant le chargement (test 6). | **OK** (22 vérifications, après corrections). Les fichiers livrés sont propres. Le code écarte les lieux mal formés à la lecture. Un lieu piégé (hors de Toulouse, catégorie inconnue, coordonnées en texte) est rejeté. Aucun plantage avec un fichier illisible, vide ou sans géométrie. **NON TESTÉ** : le script d'import lui-même. | Vérification de la source à chaque import, retour à la dernière version saine. |
| **Manipulation des données** | Valeurs abîmées ou piégées écrites à la main dans le stockage de l'app (13 clés), puis 13 écrans ouverts (test 3). | **OK** (après correction) : aucun code exécuté, aucun écran ne plante, aucun écran caché ne s'ouvre. | Contrôle des droits d'écriture et traçabilité, avec le serveur. |
| **Mauvaise configuration** | Pas d'hébergement à vérifier. Dépendances : `npm audit` (test 8). | **N/A** pour l'hébergement. Site : 0 vulnérabilité. App : **0 vulnérabilité dans ce qui est livré**. **ÉCHEC gardé** : 4 vulnérabilités moyennes dans un outil de développement (voir plus bas). | HTTPS obligatoire (la connexion de démonstration en a déjà besoin), pare-feu, moindre privilège, vérification avant la mise en ligne. |

## Les neuf tests automatiques

Passage du 1er décembre 2026 à 9 h 35 (les chiffres du 30/11 à 16 h 33 sont entre parenthèses).

| Test | Résultat |
|---|---|
| 1. Réseau | 9 OK (9 OK) |
| 2. XSS | 30 OK, 3 N/A (22 OK, 2 N/A) |
| 3. Stockage local | 49 OK (28 OK, 1 LIMITE) |
| 4. Tout effacer | 7 OK, 1 N/A (pareil) |
| 5. Secrets | 10 OK, 2 LIMITE, 1 N/A (10 OK, 1 LIMITE, 1 N/A) |
| 6. Données externes | 22 OK, 1 NON TESTÉ, 1 N/A (pareil) |
| 7. Position | 8 OK, 1 LIMITE, 1 NON TESTÉ, 2 N/A (pareil) |
| 8. Dépendances | 3 OK, 1 ÉCHEC (pareil : les 4 vulnérabilités moyennes gardées ; `cross-spawn` corrigé, voir en haut) |
| 9. Session et admin (nouveau) | 28 OK |

## Corrections appliquées le 30 novembre 2026

Le code n'a pas été modifié pour faire passer un test. Les corrections ont été proposées après le premier passage, validées par le chef de projet, puis appliquées. Les tests ont été relancés ensuite.

1. **Listes vérifiées** (app). Avec `bloom.pauses` abîmé, les écrans Moi et « Ma semaine » restaient blancs. Les listes gardées (pauses, avis, empreintes, lieux vus) sont maintenant lues par `lireListe` (`src/storage.js`). Une valeur qui n'est pas une liste donne une liste vide. Un élément mal formé est écarté.
2. **Info-bulle comptée seulement quand la carte est visible** (app). Juste après « Tout effacer », l'app recréait `bloom.carte`. La carte est créée dès le lancement, derrière l'écran d'ouverture. Elle comptait l'info-bulle alors que personne ne la voyait. Correction dans `ecrans/carte/AccueilCarte.jsx`.
3. **Lieux mal formés écartés à la lecture** (app et site). `src/data/chargement.js` ne garde que les lieux avec un point dans Toulouse Métropole, un identifiant et un nom en texte, une catégorie attendue, une adresse et un type en texte s'ils existent. Les 5 746 lieux et 209 lieux de soin actuels passent tous (5 758 avant le retrait de 12 marchés non alimentaires, le 30/11/2026).
4. **Champ `infobulle` retiré à l'import** (site et app). Ce champ HTML des 58 marchés de la source n'était affiché nulle part. `scripts/build-data.mjs` ne le reprend plus. Il est aussi retiré des trois copies du fichier (`data/processed`, `public/data`, l'app). Seul ce champ change, les trois copies restent identiques.

## Échec gardé : `vite-plugin-pwa` (app)

`npm audit` trouve 4 vulnérabilités moyennes : `glob`, `minimatch`, `workbox-build` et `vite-plugin-pwa`. Elles viennent toutes de `vite-plugin-pwa`.

- C'est un **outil de développement seulement**. Il ne sert qu'à `npm run build:pwa` et rien de lui n'est livré aux utilisateurs.
- Avec `npm audit --omit=dev`, il y a **0 vulnérabilité dans ce qui est livré**.
- npm propose de revenir à `vite-plugin-pwa` 1.1.0, un changement de version majeure. Décision du chef de projet, le 30/11 : pas de changement maintenant.

## Points à signaler

- **Historique indirect des lieux visités.** `bloom.pauses` et `bloom.avis` gardent l'identifiant du lieu de chaque pause, avec le jour. Ce ne sont pas des coordonnées. Ils permettent quand même de retrouver où la personne est allée. Tout reste sur l'appareil et part avec « Effacer mes données ». Les pauses de plus de deux semaines sont retirées quand une nouvelle pause est enregistrée. Les avis sont limités aux 30 derniers, un par lieu.
- **Sauvegarde iCloud.** Sur iPhone, la sauvegarde de l'appareil emporte les données de l'app vers le compte iCloud de la personne. L'app ne l'empêche pas. Sur Android, la sauvegarde est coupée.
- **FOSSGIS.** Le service d'itinéraire peut garder chaque demande dans ses journaux. Les textes de Position et de Confidentialité le disent depuis le 30/11, dans l'app et sur le site.
- **Le site ne demande jamais la position.** Aucun appel à `navigator.geolocation` dans son code. Le README et la liste de contrôle du site le disent maintenant.
- **« Ce qui te pèse ».** La réponse (le rythme, le stress, l'anxiété, la fatigue ou « rien de spécial ») est gardée sur le téléphone. Elle peut dire quelque chose de l'état de la personne.

## Ce qui est prévu plus tard

- **Avec le serveur :** l'authentification décrite dans `auth-prevue.md`, le nettoyage des saisies côté serveur, les requêtes préparées, la limitation des demandes et les journaux sans données sensibles.
- **Avec l'hébergeur :** HTTPS, pare-feu et vérification de la configuration avant la mise en ligne. Le test réseau sera relancé avec le domaine de l'hébergeur.
- **Avant le jury :** les tests de l'app sur un vrai iPhone (liste de vérifications dans le README de l'app), puis la politique de confidentialité, à finir à partir de `references/inventaire-donnees.md`.
