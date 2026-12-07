# Inventaire des données de BLOOM

Version du 30 novembre 2026, mise à jour le 1er décembre 2026 (session signée, code admin). Il sert à finir la politique de confidentialité avec la filière cybersécurité.

Chaque donnée gardée ou envoyée par le site `bloom-web` et l'application mobile `bloom-app` y figure : où elle va, pourquoi, combien de temps, et comment l'effacer. BLOOM n'a ni serveur ni hébergeur. Rien n'est envoyé à BLOOM.

Sources de cet inventaire : le code des deux projets et les tests automatiques du 30 novembre 2026 (`tests-securite/`, tests 3, 4 et 7). Les clés listées sont celles que le code peut écrire. Les tests les ont presque toutes vues apparaître pour de vrai.

## 1. Gardé sur l'appareil, par l'application mobile

Tout est dans le stockage local de la vue web de l'app (`localStorage`). Le module Preferences de Capacitor n'est pas utilisé. Toutes les clés commencent par `bloom.`.

| Clé | Contenu | Pourquoi | Combien de temps | Comment l'effacer |
|---|---|---|---|---|
| `bloom.onboarding` | `true` quand l'accueil est fini | Ne pas refaire l'accueil à chaque lancement | Jusqu'à l'effacement | Paramètres > Effacer mes données |
| `bloom.preferences` | Envies (bouger, souffler, manger, soin), durée de pause, moments, réponse à « Ce qui te pèse » (rythme, stress, anxiété, fatigue ou rien de spécial) | Filtrer la carte et proposer des pauses adaptées | Jusqu'à l'effacement. Modifiable dans Moi > Mes préférences | Effacer mes données |
| `bloom.reglages` | Vibration, sons, réduire les animations, contraste renforcé, utiliser ma position (oui ou non) | Garder les réglages d'accessibilité et de confort | Jusqu'à l'effacement | Effacer mes données |
| `bloom.carte` | Écran « position refusée » déjà vu, nombre d'affichages de l'info-bulle | Ne pas répéter ces messages | Jusqu'à l'effacement | Effacer mes données |
| `bloom.lieuxVus` | Identifiants des 20 dernières fiches de lieux ouvertes | Les relire sans connexion | Les 20 derniers | Effacer mes données |
| `bloom.pauses` | Pour chaque pause : jour, minutes, sorte, l'identifiant du lieu s'il y en a un, et les minutes passées sur place (écran « Sur place », depuis le 30/11/2026 au soir) | Afficher « Ma semaine » et le bilan | Les pauses de plus de deux semaines sont retirées quand une nouvelle pause est enregistrée | Effacer mes données |
| `bloom.avis` | Pour chaque avis de fin de pause (bilan en trois touches depuis le 30/11/2026 au soir) : jour, sorte, humeur dite par la personne (1 à 5), assez de temps ou non, le referait ou non, identifiant du lieu. Les anciens avis gardent ressenti, étiquettes et mot facultatif | Les relire dans Mes données et « Ce qui t'a fait du bien », et choisir les suggestions douces (sur le téléphone) | Les 30 derniers, un seul par lieu | Mes données > Mes avis > Effacer (un par un), ou Effacer mes données |
| `bloom.profil` | La photo de profil, réduite à 256 × 256 points, en JPEG | L'afficher dans Moi | Jusqu'à « Sans photo » ou l'effacement | Moi > photo > Sans photo, ou Effacer mes données |
| `bloom.empreintes` | L'empreinte de Bourdon de chaque jour : la date, trois nombres qui décrivent la figure et sa netteté. Ni image, ni son. | La redessiner à la fin de Bourdon | Les 30 dernières, une par jour | Effacer mes données |
| `bloom.respirer` | Le décor choisi dans Respirer | Le reprendre la fois suivante | Jusqu'à l'effacement | Effacer mes données |
| `bloom.ancrage` | L'ambiance choisie dans Ancrage | La reprendre la fois suivante | Jusqu'à l'effacement | Effacer mes données |
| `bloom.session` | L'identifiant du compte connecté (démonstration ou compte créé sur le téléphone), l'heure d'ouverture et une signature HMAC, par exemple `{"compte":"utilisateur","le":"2026-12-01T09:30:00.000Z","signature":"…"}`. Ni mot de passe, ni empreinte, ni rôle | Rester connecté | Jusqu'à « Se déconnecter » ou l'effacement | Compte > Se déconnecter, ou Effacer mes données |
| `bloom.mfa` (depuis le 01/12/2026) | Compte admin seulement : le nombre de codes à 6 chiffres faux, et l'heure de fin d'attente après 5 codes faux | Bloquer 5 minutes après 5 codes faux | Jusqu'à un bon code, ou l'effacement | Effacer mes données |
| `bloom.serveur.comptes` | Les comptes créés sur ce téléphone : identifiant, e-mail, pseudo, sel et empreinte PBKDF2 du mot de passe (jamais le mot de passe), jour de création, suspendu ou non | Se reconnecter sans serveur (démonstration) | Jusqu'à la suppression par l'admin de démonstration ou l'effacement | Effacer mes données |
| `bloom.serveur.inscriptions`, `bloom.serveur.alertes` | Compte et identifiant de l'activité (et le rappel, toujours faux) | Mes inscriptions, places restantes, alerte quand c'est complet | Jusqu'à la désinscription ou l'effacement | Se désinscrire, ou Effacer mes données |
| `bloom.serveur.evenements`, `bloom.serveur.modifs`, `bloom.serveur.signalements` | Les événements publiés par le compte coach de démonstration ; les événements masqués ou retirés par l'admin ; les signalements (identifiant de l'activité et jour) | Faire marcher la démonstration comme un serveur | Jusqu'à l'effacement | Effacer mes données |
| `bloom.serveur.groupes`, `bloom.serveur.messages`, `bloom.serveur.partants` | Groupes créés, rejoints ou quittés ; messages et propositions écrits dans les groupes (pseudo, texte, date et heure) ; « Je viens » | Groupes et discussion de démonstration | Jusqu'à l'effacement | Effacer mes données |

Depuis le 01/12/2026, l'app a aussi une base IndexedDB, `bloom.cles`, créée à la première connexion. Elle garde seulement la clé qui signe la session, non exportable. Ce n'est pas une donnée personnelle. « Effacer mes données » la supprime.

**À retenir pour la politique :**

- `bloom.pauses` et `bloom.avis` forment un **historique indirect des lieux visités**. Ils ne contiennent pas de coordonnées, mais l'identifiant d'un lieu public et un jour.
- La réponse à « Ce qui te pèse » et le ressenti des avis peuvent dire quelque chose de l'état de la personne. Ils restent sur le téléphone.
- « Exporter mes données » (Paramètres > Mes données) donne un fichier JSON avec toutes ces clés.
- Les listes (pauses, avis, empreintes, lieux vus) sont contrôlées à la lecture : une valeur abîmée ou modifiée à la main est ignorée.
- Sur iPhone, la **sauvegarde iCloud** de l'appareil emporte ces données vers le compte iCloud de la personne. L'app ne l'empêche pas. Sur Android, la sauvegarde est coupée (`allowBackup="false"`).

## 2. Gardé sur l'appareil, par le site

| Clé | Contenu | Pourquoi | Combien de temps | Comment l'effacer |
|---|---|---|---|---|
| `bloom.preferences` | Réduire les animations, contraste renforcé | Garder les réglages d'accessibilité | Jusqu'à l'effacement | Paramètres > Effacer mes données de cet appareil |
| `bloom.session` | L'identifiant du compte connecté (démonstration ou compte créé dans ce navigateur), l'heure d'ouverture et une signature HMAC, par exemple `{"compte":"partenaire","le":"2026-12-01T09:30:00.000Z","signature":"…"}`. Ni mot de passe, ni empreinte, ni rôle. | Rester connecté | Jusqu'à « Se déconnecter » ou l'effacement | Se déconnecter, ou Effacer mes données de cet appareil |
| `bloom.mfa` (depuis le 01/12/2026) | Compte admin seulement : le nombre de codes à 6 chiffres faux, et l'heure de fin d'attente après 5 codes faux | Bloquer 5 minutes après 5 codes faux | Jusqu'à un bon code, ou l'effacement | Paramètres > Effacer mes données de cet appareil |
| `bloom.serveur.*` (depuis le 30/11/2026 au soir) | Mêmes clés et même contenu que l'app : comptes créés (e-mail, pseudo, sel, empreinte PBKDF2, jamais le mot de passe), inscriptions, alertes, événements publiés par le coach, événements masqués ou retirés par l'admin, signalements, messages des groupes | Faire marcher la démonstration comme un serveur, sans serveur | Jusqu'à l'effacement | Effacer mes données de cet appareil |
| `bloom.demo.profile` | Ancien profil de démonstration (pseudo et e-mail), d'avant le 29/11 | Plus rien | Effacé à chaque lancement s'il existe encore | Automatique |

Aucun cookie, aucun cache. Une seule base IndexedDB, `bloom.cles`, créée à la première connexion (depuis le 01/12/2026) : elle garde la clé qui signe la session, non exportable (ses octets ne peuvent pas être lus). Ce n'est pas une donnée personnelle. « Effacer mes données de cet appareil » la supprime (vérifié par les tests 3, 4 et 9).

Depuis le 30 novembre 2026 au soir, l'app a des comptes et des activités **de démonstration** : il n'y a pas de serveur pour le jury, `src/demo/serveur.js` joue son rôle sur le téléphone. Rien n'est envoyé. Les messages contiennent ce que la personne écrit : c'est la seule donnée libre gardée par l'app.

## 3. Gardé seulement en mémoire, jamais enregistré

| Donnée | Où | Pourquoi | Combien de temps |
|---|---|---|---|
| Position du téléphone (app) | Mémoire de l'app | Centrer la carte, « 6 min à pied », suivre la marche | Le temps de la visite. Oubliée tout de suite si « Utiliser ma position » est coupé. Pas gardée à plus de 30 km de Toulouse. |
| Point de départ choisi sur la carte (app et site) | Mémoire | Calculer un trajet | Le temps de la visite |
| Trajet et Boucle (app) | Mémoire | Afficher le tracé, la durée et la distance | Le temps de l'écran |
| Pause en cours (app) | Mémoire | Mesurer la durée de la pause | Jusqu'à la fin ou l'abandon de la pause |
| Recherches dans Se soigner | Mémoire | Filtrer la liste | Le temps de l'écran |
| Son du micro (Bourdon, app) | Mémoire | Analyser la note tenue, sur le téléphone | Le temps de la séance. Rien n'est enregistré, seule l'empreinte dessinée est gardée. |
| Mot de passe tapé (site) | Mémoire | Le comparer à l'empreinte | Vidé juste après l'essai |

- **Image de la caméra (Viseur, depuis le 30/11/2026 au soir)** : environ une image par seconde, réduite, analysée sur l'iPhone par Vision (Apple), puis oubliée. Seuls des mots reviennent (« bench », « tree »…) et ne sont pas gardés.
- **Voix guide et sons** : des fichiers livrés avec l'app, lus sur le téléphone. Rien n'est enregistré.

## 4. Envoyé hors de l'appareil

| Donnée envoyée | À qui | Quand | Pourquoi | Ce que le destinataire garde |
|---|---|---|---|---|
| Zone de carte affichée (tuiles), adresse IP, navigateur | OpenFreeMap (`tiles.openfreemap.org`) | À chaque affichage de la carte (app et site) | Dessiner le fond de carte | Selon OpenFreeMap. BLOOM ne garde rien. |
| Point de départ et arrivée, adresse IP | Service OSRM de FOSSGIS (`routing.openstreetmap.de`) | Une fois par trajet, quand on touche « Y aller » (app) | Tracer le trajet à pied | **Peut garder la demande dans les journaux de son serveur** (page « Privacy » de routing.openstreetmap.de, lue le 30/11/2026). BLOOM ne garde rien. |
| Point de départ, 2 ou 3 lieux publics, retour au départ, adresse IP | Le même service FOSSGIS | Une fois par Boucle (app) | Tracer la Boucle | Comme ci-dessus |
| Arrivée seulement | openstreetmap.org | Seulement si le service d'itinéraire ne répond pas et qu'on touche « Ouvrir sur OpenStreetMap » (app) | Voir le trajet ailleurs | Selon OpenStreetMap |
| Point de départ (point touché ou adresse tapée) et arrivée | openstreetmap.org, puis son service d'itinéraire (FOSSGIS) | Quand on touche « Ouvrir sur OpenStreetMap » (site) | Voir le trajet à pied | Selon OpenStreetMap. FOSSGIS peut garder la demande dans ses journaux. |
| Rien d'autre | | | | |

Ce qui n'est jamais envoyé : le mot de passe, la photo, les avis, les pauses, les préférences, la réponse à « Ce qui te pèse », le son du micro, les recherches dans Se soigner. Il n'y a ni mesure d'audience, ni publicité, ni script d'un tiers.

Les liens vers d'autres sites (sources, crédits photo, 3114) ne partent que si on les touche. Ils ouvrent ces sites, qui reçoivent alors la visite.

## 5. Données ouvertes lues par BLOOM

Elles ne concernent aucune personne.

- Lieux : quatre jeux de Toulouse Métropole (installations sportives, espaces verts, modules de fitness, marchés), sous Licence Ouverte v2.0.
- Lieux de soin : FINESS (data.gouv.fr), fichier national filtré sur la commune de Toulouse.

Une copie datée est livrée avec l'app et le site. Aucun appel aux portails pendant l'utilisation.

## 6. Ce qui changera avec le serveur

Les vrais comptes ajouteront des données gardées par BLOOM : e-mail, hash du mot de passe, session, et peut-être inscriptions et avis publiés. Leur durée de conservation, l'hébergeur et ses sous-traitants seront à fixer avec la filière cybersécurité. Le bouton « Supprimer mon compte » effacera aussi ce que garde le serveur (`references/auth-prevue.md`).
