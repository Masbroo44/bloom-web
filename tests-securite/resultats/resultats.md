# Résultats des tests de sécurité

Lancés le 07/12/2026 13:26:49 (heure de Paris), en 373 s.

- Site : 7aeae94 2026-12-07 + 51 fichier(s) non commité(s)
- App : 5edd7c2 2026-12-07 + 0 fichier(s) non commité(s)
- Chromium 158.0.8127.18, Node v26.13.0

**Bilan** : 147 OK, 7 N/A, 9 NON TESTÉ, 3 LIMITE, 1 ÉCHEC.

Légende : OK, ÉCHEC, LIMITE (connue et décrite), NON TESTÉ (avec la raison), N/A (sans objet : pas de serveur).

## 1. Réseau

| Projet | Vérification | Résultat | Détail |
|---|---|---|---|
| app | chargement des écrans : seulement des domaines attendus | OK | localhost:4401 (679), tiles.openfreemap.org (232) |
| app | itinéraire et Boucle : seulement des domaines attendus | OK | localhost:4401 (58), routing.openstreetmap.de (2), tiles.openfreemap.org (43) |
| app | une seule demande au service d’itinéraire par trajet (2 trajets : 2 demandes) | OK | https://routing.openstreetmap.de/routed-foot/route/v1/foot/1.43333,43.61111;1.44256,43.63910?overview=full&geometries=geojson \| https://routing.openstreetmap.de/routed-foot/route/v1/foot/1.43333,43.61111;1.43150,43.61047;1.43508,43.61192;1.43042,43.61118;1.43333,43.61111?overview=full&geometries=geojson |
| app | aucune requête vers data.toulouse-metropole.fr (données livrées avec l’app) | OK |  |
| app | boucle avec escale : seulement des domaines attendus | OK | localhost:4401 (28), routing.openstreetmap.de (1), tiles.openfreemap.org (22) |
| app | boucle avec escale : 1 à 3 demandes au service d’itinéraire, une seconde d’écart au moins | OK | 1 demande(s), écarts : - ms |
| app | boucle avec escale : chaque demande ne contient que le départ, l’escale et le retour au départ | OK | 1.43333,43.61111;1.42258,43.61413;1.43333,43.61111 |
| site | chargement des pages : seulement des domaines attendus | OK | localhost:4402 (695), tiles.openfreemap.org (22) |
| site | page Itinéraire (avant de toucher le lien) : seulement des domaines attendus | OK | localhost:4402 (65), tiles.openfreemap.org (11) |
| site | lien « Ouvrir sur OpenStreetMap » : départ et arrivée partent chez OpenStreetMap quand on le touche | OK | https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&to=43.63910299645852%2C1.4425560035969849&from=Place+du+Capitole%2C+Toulouse |
| site | aucune requête vers data.toulouse-metropole.fr (copie datée servie par le site) | OK |  |
| app | plus aucun lien vers Plans (maps.apple.com) ni « geo: » dans le code compilé | OK |  |

## 2. XSS

| Projet | Vérification | Résultat | Détail |
|---|---|---|---|
| app | Recherche (A50) : rien ne s’exécute | OK |  |
| app | Bilan (A30) : aucun champ texte libre (trois touches) | N/A | le mot libre a été retiré avec le bilan en trois touches |
| app | Compte (A36) : un pseudo piégé ne s’exécute pas | OK |  |
| app | Discussion de groupe (A61) : le message s’affiche comme du texte, rien ne s’exécute | OK |  |
| app | Créer un groupe (A62) : un nom piégé ne s’exécute pas | OK |  |
| app | Créer un événement (coach) | NON TESTÉ | mot de passe du coach non fourni (BLOOM_MDP_PARTENAIRE) |
| app | Photo de profil : une image SVG piégée ne s’exécute pas | OK | gardée en data:image/jpeg;base64… |
| app | « Ce qui te pèse » (A09) : aucun champ texte libre (choix seulement) | N/A | 0 champ(s) texte |
| app | adresse /carte?lieu=<script>window.__xss=1</scri… : rien ne s’exécute | OK |  |
| app | adresse /carte?route=<script>window.__xss=1</scr… : rien ne s’exécute | OK |  |
| app | adresse /carte?filtre=<script>window.__xss=1</sc… : rien ne s’exécute | OK |  |
| app | adresse /exercices/respirer?type=<script>window.… : rien ne s’exécute | OK |  |
| app | adresse /arrivee/<script>window.__xss=1</script>… : rien ne s’exécute | OK |  |
| app | adresse /soin/<script>window.__xss=1</script> <i… : rien ne s’exécute | OK |  |
| app | adresse /exercices/<script>window.__xss=1</scrip… : rien ne s’exécute | OK |  |
| app | adresse /activites/<script>window.__xss=1</scrip… : rien ne s’exécute | OK |  |
| app | adresse /groupes/<script>window.__xss=1</script>… : rien ne s’exécute | OK |  |
| app | adresse /compte?retour=<script>window.__xss=1</s… : rien ne s’exécute | OK |  |
| site | Recherche (Explorer) : rien ne s’exécute | OK |  |
| site | Connexion : refusée, rien ne s’exécute, rien n’est gardé | OK |  |
| site | Itinéraire, départ « <script>window.__xss… » : lien toujours vers openstreetmap.org, texte encodé | OK | https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&to=43.63910299645852%2C1.4425560035969849&from=%3Cscri |
| site | Itinéraire, départ « javascript:window.__… » : lien toujours vers openstreetmap.org, texte encodé | OK | https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&to=43.63910299645852%2C1.4425560035969849&from=javascr |
| site | Créer un événement (espace partenaire) | NON TESTÉ | mot de passe du coach non fourni (BLOOM_MDP_PARTENAIRE) |
| site | adresse /explorer?q=<script>window.__xss=1</scri… : rien ne s’exécute | OK |  |
| site | adresse /lieu/<script>window.__xss=1</script> <i… : rien ne s’exécute | OK |  |
| site | adresse /soin/<script>window.__xss=1</script> <i… : rien ne s’exécute | OK |  |
| site | adresse /lieu/<script>window.__xss=1</script> <i… : rien ne s’exécute | OK |  |
| site | adresse /activites/<script>window.__xss=1</scrip… : rien ne s’exécute | OK |  |
| site | adresse /connexion?retour=<script>window.__xss=1… : rien ne s’exécute | OK |  |
| app et site | aucune insertion de HTML brut (dangerouslySetInnerHTML, innerHTML, setHTML, eval) | OK | recherche dans bloom-app/src et bloom-web/src |
| app et site | Injection SQL | N/A | pas de serveur ni de base de données : la saisie ne part nulle part |

## 3. Stockage local

| Projet | Vérification | Résultat | Détail |
|---|---|---|---|
| app | clés gardées après les parcours | OK | bloom.onboarding = true \| bloom.respirer = {"decor":"phare"} \| bloom.lieuxVus = ["installations-sportives-2"] \| bloom.preferences = {"besoins":[],"duree":10,"moments":["midi"],"pese":"rythme"} \| bloom.profil = {"photo":"data:image/jpeg;base64,…"} (2 Ko) \| bloom.carte = {"refusVu":true,"infoBulleVues":2} \| bloom.reglages = {"vibration":true,"sons":true,"reduireAnimations":true,"contrasteRenforce":false,"position":true,"theme":"telephone"} |
| app | clés possibles d’après le code, non créées par ces parcours (information) | OK | bloom.ancrage, bloom.avis, bloom.empreintes, bloom.mfa, bloom.pauses, bloom.serveur.comptes, bloom.serveur.groupes, bloom.serveur.modifs, bloom.serveur.partants, bloom.session |
| app | aucune clé inconnue du code | OK |  |
| app | aucun rôle gardé | OK |  |
| app | aucun mot de passe gardé | OK |  |
| app | aucun jeton gardé | OK |  |
| app | aucun empreinte de mot de passe gardé | OK |  |
| app | aucun position (coordonnées) gardé | OK |  |
| app | la position de test n’apparaît dans aucune valeur | OK |  |
| app | aucun cookie, aucun cache, aucune base IndexedDB sauf « bloom.cles » (clé de session) | OK | {"cookies":[],"indexedDB":[],"caches":[]} |
| app | valeurs modifiées à la main : aucun code exécuté | OK |  |
| app | valeurs modifiées à la main : aucun écran ne plante | OK |  |
| app | rôle « admin » écrit à la main : aucun écran caché ne s’ouvre (exercice masqué → liste) | OK | http://localhost:4401/exercices |
| app | clés gardées avec un compte créé (information) | OK | bloom.onboarding = true \| bloom.serveur.comptes = [{"id":"c-22c15d2d239e","email":"test.securite@exemple.fr","pseudo":"Test","sel":"3879b4db918848aa1e1b6fb85c012f27","empreinte":"6d7ba4cee9e… (218 caractères) \| bloom.session = {"compte":"c-22c15d2d239e","le":"2026-12-07T12:30:51.020Z","signature":"3951925aaac1858a307252f00db9aec41744f0b716c4f938db0f02e80417b320"} \| bloom.serveur.messages = [{"id":"m-mxd916cu212","groupe":"gr-pause-compans","auteur":"Test","compte":"c-22c15d2d239e","texte":"Bonjour","le":"2026-12-07T12:30:58.926… (144 caractères) \| bloom.carte = {"refusVu":true,"infoBulleVu |
| app | compte créé : une empreinte du mot de passe est gardée (PBKDF2, avec un sel) | OK | [{"id":"c-22c15d2d239e","email":"test.securite@exemple.fr","pseudo":"Test","sel":"3879b4db918848aa1e1b6fb85c012f27","empreinte":"6d7ba4cee9e… (218 caractères) |
| app | compte créé : le mot de passe tapé n’est gardé nulle part | OK |  |
| app | compte créé : bloom.session ne contient que l’identifiant du compte, l’heure et la signature | OK | {"compte":"c-22c15d2d239e","le":"2026-12-07T12:30:51.020Z","signature":"3951925aaac1858a307252f00db9aec41744f0b716c4f938db0f02e80417b320"} |
| app (compte créé) | aucun rôle gardé | OK |  |
| app (compte créé) | aucun mot de passe gardé | OK |  |
| app (compte créé) | aucun jeton gardé | OK |  |
| app (compte créé) | aucun empreinte de mot de passe gardé | OK |  |
| app (compte créé) | aucun position (coordonnées) gardé | OK |  |
| app (compte créé) | la position de test n’apparaît dans aucune valeur | OK |  |
| app (compte créé) | aucun cookie, aucun cache, aucune base IndexedDB sauf « bloom.cles » (clé de session) | OK | {"cookies":[],"indexedDB":["bloom.cles"],"caches":[]} |
| app | « role: admin » écrit dans un compte créé : l’administration ne s’ouvre pas | OK | http://localhost:4401/moi |
| app | session modifiée (rôle ajouté) : /admin ne s’ouvre pas, la session est jetée | OK | http://localhost:4401/compte?retour=/admin · bloom.session = null  |
| app | session modifiée (compte inconnu) : /admin ne s’ouvre pas, la session est jetée | OK | http://localhost:4401/compte?retour=/admin · bloom.session = null  |
| app | session modifiée (valeur abîmée) : /admin ne s’ouvre pas, la session est jetée | OK | http://localhost:4401/compte?retour=/admin · bloom.session = null  |
| app | session modifiée (identifiant « admin » écrit à la main) : /admin ne s’ouvre pas, la session est jetée | OK | http://localhost:4401/compte?retour=/admin · bloom.session = null  |
| app | session modifiée (identifiant « partenaire » écrit à la main) : /coach ne s’ouvre pas, la session est jetée | OK | http://localhost:4401/compte?retour=/coach · bloom.session = null  |
| app | session modifiée (fausse signature) : /admin ne s’ouvre pas, la session est jetée | OK | http://localhost:4401/compte?retour=/admin · bloom.session = null  |
| site | connexion réelle avec un compte de démonstration | NON TESTÉ | mot de passe non fourni (variable BLOOM_MDP_PARTENAIRE), il n’est jamais écrit dans le dépôt |
| site | clés gardées | OK | bloom.preferences = {"reduireAnimations":true,"contrasteRenforce":false} |
| site | aucun rôle gardé | OK |  |
| site | aucun mot de passe gardé | OK |  |
| site | aucun jeton gardé | OK |  |
| site | aucun empreinte de mot de passe gardé | OK |  |
| site | aucun position (coordonnées) gardé | OK |  |
| site | la position de test n’apparaît dans aucune valeur | OK |  |
| site | aucun cookie, aucun cache, aucune base IndexedDB sauf « bloom.cles » (clé de session) | OK | {"cookies":[],"indexedDB":[],"caches":[]} |
| site | session modifiée (rôle ajouté à un compte utilisateur) : /partenaire reste fermé, la session est jetée | OK | bloom.session = null  |
| site | session modifiée (compte « admin » inventé) : /admin reste fermé, la session est jetée | OK | bloom.session = null  |
| site | session modifiée (rôle seul) : /admin reste fermé, la session est jetée | OK | bloom.session = null  |
| site | session modifiée (valeur abîmée) : /partenaire reste fermé, la session est jetée | OK | bloom.session = null  |
| site | session modifiée (code dans la session) : /partenaire reste fermé, la session est jetée | OK | bloom.session = null  |
| site | session modifiée (identifiant « partenaire » écrit à la main) : /partenaire reste fermé, la session est jetée | OK | bloom.session = null  |
| site | session modifiée (identifiant « admin » écrit à la main) : /admin reste fermé, la session est jetée | OK | bloom.session = null  |
| site | session modifiée (fausse signature) : /admin reste fermé, la session est jetée | OK | bloom.session = null  |

## 4. Tout effacer

| Projet | Vérification | Résultat | Détail |
|---|---|---|---|
| app | « Effacer définitivement » : toutes les clés bloom.* écrites avant sont effacées (16 avant) | OK |  |
| app | après le redémarrage, aucune clé bloom.* recréée sans action de l’utilisateur | OK |  |
| app | clé d’un autre site gardée (normal : BLOOM n’efface que ses clés) | OK |  |
| app | rien dans sessionStorage, IndexedDB, caches ni cookies | OK | {} |
| app | l’app repart de l’ouverture (premier jour) | OK | http://localhost:4401/ |
| site | « Effacer définitivement » : plus aucune clé bloom.*, session comprise (4 avant) | OK |  |
| site | après l’effacement : plus de compte connecté | OK |  |
| app et site | bouton « Supprimer mon compte » | N/A | prévu avec les vrais comptes et le serveur (décision cyber du 30/11) |

## 5. Secrets

| Projet | Vérification | Résultat | Détail |
|---|---|---|---|
| app et site | mots de passe de démonstration absents du dépôt | NON TESTÉ | mots de passe non fournis (BLOOM_MDP_UTILISATEUR, BLOOM_MDP_PARTENAIRE, BLOOM_MDP_ADMIN) |
| app et site | secret TOTP de l’admin absent du dépôt | NON TESTÉ | secret non fourni (BLOOM_TOTP_ADMIN) |
| site | code et documents (174 fichiers texte) : aucun secret | OK |  |
| site | aucun fichier .env | OK |  |
| site | .gitignore écarte les fichiers .env | OK | *.local, # Base locale de démonstration (Phase 4, jamais commitée), .env, .env.* |
| app | code et documents (296 fichiers texte) : aucun secret | OK |  |
| app | aucun fichier .env | OK |  |
| app | .gitignore écarte les fichiers .env | OK | *.local, .env, .env.* |
| site | code compilé (envoyé au navigateur) : aucun secret | OK |  |
| app | code compilé (envoyé au navigateur) : aucun secret | OK |  |
| site | historique git (54 commits, toutes branches) : aucun secret ajouté | OK |  |
| site | aucun fichier .env n’a jamais été commité | OK |  |
| app | historique git (1 commits, toutes branches) : aucun secret ajouté | OK |  |
| app | aucun fichier .env n’a jamais été commité | OK |  |
| site | empreintes SHA-256 des comptes de démonstration dans le code | LIMITE | voulues (src/auth/comptesDemo.js) : ce ne sont pas des mots de passe, mais quelqu’un peut essayer des mots de passe un par un (references/auth-prevue.md) |
| app et site | secret TOTP de l’admin chiffré dans le code | LIMITE | voulu : AES-GCM avec une clé tirée du mot de passe admin (PBKDF2). Qui trouve le mot de passe admin peut aussi déchiffrer le secret : sans serveur, les deux facteurs ne sont pas vraiment séparés (references/auth-prevue.md) |

## 6. Données externes

| Projet | Vérification | Résultat | Détail |
|---|---|---|---|
| app | lieux.geojson (5746 lieux) : format, coordonnées dans Toulouse, champs attendus, pas de HTML | OK | 0 anomalie(s) :  |
| app | soin.geojson (209 lieux) : format, coordonnées dans Toulouse, champs attendus, pas de HTML | OK | 0 anomalie(s) :  |
| site | lieux.geojson (5746 lieux) : format, coordonnées dans Toulouse, champs attendus, pas de HTML | OK | 0 anomalie(s) :  |
| site | soin.geojson (209 lieux) : format, coordonnées dans Toulouse, champs attendus, pas de HTML | OK | 0 anomalie(s) :  |
| app et site | lieux.geojson : même fichier dans l’app et le site | OK |  |
| app et site | soin.geojson : même fichier dans l’app et le site | OK |  |
| app et site | stats.json : même fichier dans l’app et le site | OK |  |
| app et site | sources-meta.json : même fichier dans l’app et le site | OK |  |
| app | le code contrôle le format des lieux à la lecture (src/data/chargement.js) | OK |  |
| site | le code contrôle le format des lieux à la lecture (src/data/chargement.js) | OK |  |
| site | contrôle à l’import (scripts/build-data.mjs) | NON TESTÉ | le script n’a pas été lancé : il télécharge les jeux de Toulouse et réécrit public/data. Lecture du code : il écarte les lieux sans coordonnées, sans autre contrôle de format |
| app | fichier « JSON illisible » : l’app ne plante pas, rien ne s’exécute | OK |  |
| site | fichier « JSON illisible » : le site ne plante pas, rien ne s’exécute | OK |  |
| app | fichier « pas de liste de lieux » : l’app ne plante pas, rien ne s’exécute | OK |  |
| site | fichier « pas de liste de lieux » : le site ne plante pas, rien ne s’exécute | OK |  |
| app | fichier « lieu sans géométrie » : l’app ne plante pas, rien ne s’exécute | OK |  |
| site | fichier « lieu sans géométrie » : le site ne plante pas, rien ne s’exécute | OK |  |
| app | fichier « fichier vide » : l’app ne plante pas, rien ne s’exécute | OK |  |
| site | fichier « fichier vide » : le site ne plante pas, rien ne s’exécute | OK |  |
| app | fichier « lieu piégé (hors de Toulouse, HTML, catégorie inconnue) » : l’app ne plante pas, rien ne s’exécute | OK |  |
| app | lieu hors de Toulouse, catégorie inconnue, coordonnées en texte : rejeté | OK |  |
| site | fichier « lieu piégé (hors de Toulouse, HTML, catégorie inconnue) » : le site ne plante pas, rien ne s’exécute | OK |  |
| site | lieu hors de Toulouse, catégorie inconnue, coordonnées en texte : rejeté | OK |  |
| app et site | stats.json et sources-meta.json | N/A | app : intégrés au code compilé, ils ne sont pas lus pendant l’exécution ; site : lus avec une valeur par défaut s’ils manquent |

## 7. Position

| Projet | Vérification | Résultat | Détail |
|---|---|---|---|
| app | jamais enregistrée (localStorage, sessionStorage, IndexedDB, caches, cookies) | OK |  |
| app | jamais écrite dans la console (42 messages lus) | OK |  |
| app | envoyée seulement au service d’itinéraire (départ d’un trajet, d’une Boucle ou d’une Boucle avec escale) | OK |  |
| app | demandes au service d’itinéraire qui contiennent le départ (information) | OK | 3 : 1.43333,43.61111;1.44256,43.63910 \| 1.43333,43.61111;1.43150,43.61047;1.43508,43.61192;1.43042,43.61118;1.43333,43.61111 \| 1.43333,43.61111;1.42258,43.61413;1.43333,43.61111 |
| app | tuiles du fond de carte (information) | OK | 150 requêtes vers OpenFreeMap : elles disent la zone affichée (pas la position exacte) et l’adresse IP |
| site | jamais enregistrée | OK |  |
| site | jamais écrite dans la console | OK |  |
| site | jamais envoyée (aucune requête ne la contient) | OK |  |
| site | demande de position au navigateur | N/A | le site ne demande jamais la position : aucun appel à navigator.geolocation dans src/ (le départ d’un itinéraire est un point touché ou une adresse tapée) |
| app et site | journaux d’un serveur BLOOM | N/A | pas de serveur BLOOM |
| app | journaux natifs de l’iPhone et d’Android | NON TESTÉ | demande un vrai téléphone ; le code n’écrit la position dans aucun journal (aucun console.* hors mode développement) |
| app | journaux du service d’itinéraire | LIMITE | FOSSGIS peut garder la demande (départ, étapes, arrivée, adresse IP) dans les journaux de son serveur (page « Privacy » de routing.openstreetmap.de, lue le 30/11/2026) |

## 8. Dépendances

| Projet | Vérification | Résultat | Détail |
|---|---|---|---|
| site | npm audit, toutes les dépendances : aucune vulnérabilité | OK | critique 0, haute 0, moyenne 0, basse 0, info 0 · 105 paquets |
| site | npm audit, dépendances livrées (--omit=dev) : aucune vulnérabilité | OK | critique 0, haute 0, moyenne 0, basse 0, info 0 · 105 paquets |
| app | npm audit, toutes les dépendances : aucune vulnérabilité | ÉCHEC | critique 0, haute 2, moyenne 4, basse 0, info 0 · 538 paquets · @capacitor/cli (high), glob (moderate), minimatch (moderate), tar (high), vite-plugin-pwa (moderate), workbox-build (moderate) |
| app | npm audit, dépendances livrées (--omit=dev) : aucune vulnérabilité | OK | critique 0, haute 0, moyenne 0, basse 0, info 0 · 538 paquets |

## 9. Session et admin

| Projet | Vérification | Résultat | Détail |
|---|---|---|---|
| app | compte créé : session signée (compte, heure, signature) | OK | {"compte":"c-7442f9cb9a3e","le":"2026-12-07T12:32:44.948Z","signature":"f2163fcdd26c907d5d1f8e4be49ea3cc977e6cac75e2831283fd3f0337e4734f"} |
| app | clé de signature dans IndexedDB « bloom.cles » : HMAC, non exportable | OK | {"trouvee":true,"extractable":false,"algo":"HMAC","exportee":false} |
| app | vraie signature réutilisée (compte changé en « admin ») : l’administration reste fermée, la session est jetée | OK | bloom.session = null |
| app | vraie signature réutilisée (heure changée) : l’administration reste fermée, la session est jetée | OK | bloom.session = null |
| app | vraie signature réutilisée (rôle ajouté) : l’administration reste fermée, la session est jetée | OK | bloom.session = null |
| app | connexion admin (mot de passe puis code) | NON TESTÉ | mot de passe admin non fourni (BLOOM_MDP_ADMIN) |
| site | compte créé : session signée (compte, heure, signature) | OK | {"compte":"c-0d6be0934d61","le":"2026-12-07T12:32:56.117Z","signature":"78c026a04a480d1489cd765703b37b8e84713d27989ea4113537b73c5070bcad"} |
| site | clé de signature dans IndexedDB « bloom.cles » : HMAC, non exportable | OK | {"trouvee":true,"extractable":false,"algo":"HMAC","exportee":false} |
| site | vraie signature réutilisée (compte changé en « admin ») : l’administration reste fermée, la session est jetée | OK | bloom.session = null |
| site | vraie signature réutilisée (heure changée) : l’administration reste fermée, la session est jetée | OK | bloom.session = null |
| site | vraie signature réutilisée (rôle ajouté) : l’administration reste fermée, la session est jetée | OK | bloom.session = null |
| site | connexion admin (mot de passe puis code) | NON TESTÉ | mot de passe admin non fourni (BLOOM_MDP_ADMIN) |

