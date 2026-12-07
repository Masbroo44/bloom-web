# BLOOM – Liste de contrôle de conformité (avant chaque version)

Version avec comptes de démonstration du site `bloom-web`, mise à jour le 30 novembre 2026, puis le 30 novembre 2026 au soir (activités, comptes créés, espace coach, espace admin). Noter pour chaque version : date, version testée, personne qui vérifie.

Le site n'a ni serveur BLOOM, ni mesure d'audience. Il a trois comptes de démonstration écrits dans le code (utilisateur, partenaire, admin) et des comptes créés dans le navigateur, sans vraie authentification (voir `auth-prevue.md`). Tout ce qu'il garde reste dans le navigateur. La politique de confidentialité v1 du 10 novembre 2026 décrit une version avec comptes : elle est à réécrire avec la filière cybersécurité. Pour l'application mobile `bloom-app`, voir les points pour la cybersécurité dans son README.

## Ce que le site garde et envoie

- [ ] Stockage : clés `bloom.preferences` (réglages d'accessibilité), `bloom.session` (seulement l'identifiant du compte connecté, par exemple `{"compte":"partenaire"}`) et `bloom.serveur.*` (démonstration sans serveur : comptes créés avec e-mail, pseudo, sel et empreinte PBKDF2 du mot de passe ; inscriptions ; alertes ; événements publiés ; événements masqués ou retirés ; signalements ; messages des groupes). Vérifier : outils du navigateur, stockage local, après un parcours complet (créer un compte, s'inscrire, publier en coach, masquer en admin, écrire dans un groupe) ; aucune autre clé `bloom.*` ; ni mot de passe, ni rôle, ni jeton ; « Effacer mes données de cet appareil » vide toutes les clés `bloom.*`.
- [ ] Ancien profil de démonstration effacé : la clé `bloom.demo.profile` disparaît au lancement. Vérifier : créer la clé à la main, recharger la page, constater qu'elle n'existe plus.
- [ ] Cookies : aucun. Vérifier : outils du navigateur, liste des cookies du site vide.
- [ ] Réseau : rien ne part vers un serveur BLOOM. Seuls partent les fichiers du site et le fond de carte OpenFreeMap. Vérifier : onglet réseau sur tout le parcours.
- [ ] Itinéraire : « Ouvrir sur OpenStreetMap » ouvre le site openstreetmap.org dans un nouvel onglet, avec le lieu et le point de départ (point touché sur la carte ou adresse tapée) dans l'adresse du lien. Ces informations partent donc chez OpenStreetMap quand on touche le lien, jamais avant ; l'encadré de la page le dit. Vérifier : lire l'adresse du lien ; onglet réseau avant de le toucher ; relire l'encadré.
- [ ] Données ouvertes servies depuis la copie datée de BLOOM. Vérifier : onglet réseau, aucun appel vers les sites des producteurs.
- [ ] Aucune mesure d'audience (pas de Matomo, pas de script d'un tiers). Vérifier : code de `index.html` et onglet réseau.

## Position et Se soigner

- [ ] Position : le site ne demande jamais la position du navigateur. Le départ d'un itinéraire (point touché ou adresse tapée) n'est ni enregistré ni envoyé, sauf dans le lien de l'itinéraire, quand on le touche (voir plus haut). La carte demande à OpenFreeMap les tuiles de la zone affichée. Vérifier : aucune demande d'autorisation de position ; recherche de `geolocation` dans `src/` ; stockage local et onglet réseau après avoir touché un départ.
- [ ] Se soigner : aucune requête pendant une recherche, pas de note ni d'avis possible. Vérifier : onglet réseau pendant une recherche ; aucune note ni avis sur les fiches.

## Comptes et formulaires

- [ ] Connexion : avec un compte de démonstration, le mot de passe est comparé sur l'appareil à une empreinte (SHA-256 salé) ; avec un compte créé, à une empreinte PBKDF2 (100 000 tours, sel aléatoire) ; aucune requête ne part. Un mauvais mot de passe affiche « E-mail ou mot de passe incorrect. ». « Créer un compte » crée un compte gardé dans le navigateur (mot de passe de 10 caractères au moins), toujours avec le rôle utilisateur. Vérifier : onglet réseau et stockage local pendant une connexion ratée puis réussie et une création ; le mot de passe tapé n'apparaît nulle part.
- [ ] Mots de passe des comptes de démonstration : absents du dépôt, du README et du code compilé (donnés au jury à part). Vérifier : recherche dans `src/`, `references/`, `README.md` et `dist/`.
- [ ] Rôle : écrire un rôle dans le stockage (`"role":"admin"` dans la session ou dans un compte créé) ne donne aucun droit. Limite connue et décrite : écrire l'identifiant `"partenaire"` ou `"admin"` à la main dans `bloom.session` ouvre l'espace correspondant. Vérifier : modifier `bloom.session` et `bloom.serveur.comptes` à la main, recharger, ouvrir `/partenaire` et `/admin`.
- [ ] Compte : sans connexion, Paramètres propose « Se connecter ou créer un compte » ; connecté, le compte, l'e-mail et « Se déconnecter ». Vérifier : parcourir Paramètres, Compte, Mes données, connecté puis déconnecté.
- [ ] Espace partenaire : réservé au compte partenaire de démonstration (les autres voient « Espace réservé aux partenaires… »). « Publier l'événement » publie tout de suite dans Activités, dans le navigateur seulement ; « Mes événements » montre les inscrits par pseudo seulement ; « Mes groupes » ouvre la discussion. Espace admin : réservé au compte admin (masquer, supprimer, suspendre un compte créé). La double authentification des admins est prévue avec le serveur, pas codée. Vérifier : sans compte, avec chaque compte ; onglet réseau (rien ne part) et stockage.
- [ ] Activités : chaque activité, groupe ou message inventé porte la mention « Exemple » ; les lieux sont de vrais lieux de Toulouse. Une activité publiée par le coach pendant la démo n'en porte pas. Vérifier : page Activités, détail, place réservée.

## Droits sur ses données

- [ ] Export : « Exporter mes données » donne un fichier JSON avec toutes les clés `bloom.*` de l'appareil. Vérifier : comparer le fichier au stockage local.
- [ ] Effacement : « Effacer mes données de cet appareil », puis « Effacer définitivement », ne laisse aucune clé `bloom.*`, session de démonstration comprise. Vérifier : stockage local après l'effacement.

## Textes affichés

- [ ] Les textes disent ce que le site fait vraiment : des comptes de démonstration, ni Argon2id, ni Matomo, ni durée de conservation d'un compte. Vérifier : relire Paramètres, Mes données, Confidentialité, Connexion, Espace partenaire ; chercher « Argon2id », « Matomo », « 2 ans », « Publication immédiate » dans `src/`.
- [ ] Politique de confidentialité : pas citée tant qu'elle n'est pas réécrite pour cette version. Vérifier : relecture avant mise en ligne.

## Mise en ligne

- [ ] HTTPS obligatoire pour toute version en ligne ; `localhost` n'en tient pas lieu. Vérifier : adresse et certificat du site publié.

## À rétablir quand les comptes arriveront (Phase 4)

Ces points venaient de la politique v1. Ils ne s'appliquent pas aux comptes de démonstration. Ils sont à revoir et à valider avec la filière cybersécurité avant d'ouvrir les comptes : enregistrement limité à l'e-mail, au pseudo et au hash du mot de passe (Argon2id proposé) ; aucun mot de passe en clair, ni en base ni dans les journaux ; journaux purgés à 6 mois ; comptes inactifs avertis à J-30 et supprimés à 2 ans ; liens e-mail à usage unique, expirés après 1 heure ; inscriptions supprimées 3 mois après l'activité ; notifications désactivées par défaut ; avis signés « Un utilisateur BLOOM » ; cookies de session (HttpOnly, Secure, SameSite=Lax) ; mesure d'audience éventuelle selon l'exemption CNIL, avec un refus qui marche ; sauvegardes sur 30 jours ; sous-traitants et pays conformes à la politique.
