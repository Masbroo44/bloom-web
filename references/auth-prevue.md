# Authentification : la démo et ce qui est prévu

Document du 30 novembre 2026, pour la filière cybersécurité et le jury. Mis à jour le même jour : compte admin, comptes créés dans le navigateur, activités et espaces sans serveur. **Mis à jour le 1er décembre 2026 : session signée, code à 6 chiffres pour l'admin (TOTP), 5 essais puis 5 minutes d'attente.**

**La version actuelle est une démonstration.** Elle n'a pas de serveur. Elle protège mieux qu'avant, mais pas comme un vrai serveur. La vraie authentification est décrite plus bas, avec un tableau « fait dans la démo / prévu en production ».

L'app mobile (`bloom-app`) fait exactement la même chose, avec les mêmes fichiers : `src/demo/comptes.js`, `src/demo/session.js`, `src/demo/totp.js`.

## Décisions

- Décision du chef de projet, le 30 novembre 2026 : des comptes de démonstration pour le jury, écrits dans le code, sans serveur. Elle remplace la décision cyber du même jour « pas de compte pour le jury ».
- Mise à jour du 30 novembre 2026 : on peut aussi créer un compte dans le navigateur, et un compte admin de démonstration ouvre l'espace admin. Les activités, l'espace partenaire et l'espace admin marchent sans serveur (données gardées dans le navigateur).
- Demande du chef de projet, le 1er décembre 2026 : appliquer la décision cyber « MFA obligatoire pour les admins » dans la démo (code TOTP), signer la session, et nommer le coach de démonstration « Camille », avec la mention « Exemple ».

## Ce qui est fait pour la démo (site `bloom-web`)

### Trois comptes de démonstration

| Compte | Identifiant | Ce qu'il débloque |
|---|---|---|
| Utilisateur | `demo.utilisateur@bloom.example` | S'inscrire aux activités |
| Partenaire (coach) « Camille », marqué « Exemple » | `demo.partenaire@bloom.example` | En plus, l'espace partenaire : tableau de bord, créer un événement, mes événements et leurs inscrits, mes groupes et leur discussion |
| Admin | `demo.admin@bloom.example` | En plus, l'espace admin (`/admin`) : événements (masquer, remontrer, supprimer, signalements) et comptes (suspendre, réactiver, supprimer un compte créé). **Mot de passe, puis code à 6 chiffres.** |

Le domaine `bloom.example` est réservé aux exemples. Il n'existe pas.

Les mots de passe et le secret TOTP de l'admin sont donnés au jury à part, dans un fichier hors des dépôts. Ils ne figurent ni dans le dépôt ni dans le README.

Pour ces trois comptes, le code ne contient pas le mot de passe. Il garde seulement son empreinte : SHA-256 du sel du compte suivi du mot de passe. Le navigateur calcule l'empreinte du mot de passe tapé avec `crypto.subtle`, puis la compare. Les comptes de démonstration sont en lecture seule dans l'espace admin.

Fichier : `src/auth/comptesDemo.js`.

### Les comptes créés dans le navigateur

- Formulaire « Créer un compte » de la page Connexion : e-mail, pseudo, mot de passe de 10 caractères minimum.
- Le compte est gardé dans le navigateur, clé `bloom.serveur.comptes` : identifiant, e-mail, pseudo, sel, empreinte, jour de création, et `suspendu` si l'admin l'a suspendu.
- Le mot de passe n'est jamais gardé. On garde son empreinte PBKDF2 (SHA-256, 100 000 tours, 256 bits), avec un sel aléatoire de 16 octets propre au compte (`crypto.getRandomValues`). Calcul par `crypto.subtle`, aucune bibliothèque ajoutée.
- **Un compte créé a toujours le rôle « utilisateur ».** Le rôle n'est jamais lu dans le stockage : écrire `"role":"admin"` ou `"role":"partenaire"` dans `bloom.serveur.comptes` ou dans `bloom.session` ne donne aucun droit.
- Une adresse déjà prise est refusée (« Un compte existe déjà avec cette adresse. »).
- Connexion : même message si l'e-mail ou le mot de passe est faux (« E-mail ou mot de passe incorrect. »). Pour un e-mail inconnu, l'empreinte PBKDF2 est calculée quand même : la réponse prend le même temps.
- Un compte suspendu ne peut plus se connecter (« Ce compte est suspendu par l'équipe BLOOM. », affiché seulement après un mot de passe juste) et perd sa session. Un compte supprimé disparaît, avec ses inscriptions et ses alertes.
- Après l'essai, le champ « Mot de passe » est vidé. Rien n'est envoyé : aucune requête ne part pendant la connexion ou la création.
- `crypto.subtle` n'existe que sur une adresse sécurisée (`https` ou `localhost`). Sur une adresse `http` comme l'IP du Mac, la page affiche « La connexion demande une adresse sécurisée (https ou localhost). »

Même logique et mêmes clés que l'app mobile (`bloom-app`, `src/demo/comptes.js`).

### La session signée

- La session reste dans le navigateur, dans `localStorage`, sous la clé `bloom.session`.
- Elle contient l'identifiant du compte, l'heure d'ouverture et une signature : `{"compte":"partenaire","le":"2026-12-01T09:30:00.000Z","signature":"…"}`. Elle ne contient ni mot de passe, ni empreinte, ni rôle.
- La signature est un HMAC-SHA-256 de « compte|heure », calculé par `crypto.subtle` (Web Crypto), sans bibliothèque.
- La clé HMAC est créée à la première connexion, puis gardée dans IndexedDB (base `bloom.cles`). Elle est **non exportable** : la page peut signer avec elle, mais ses octets ne peuvent pas être lus, ni par le code ni dans les outils du navigateur. Elle n'est pas créée avant une connexion : rien n'est écrit sans action de la personne.
- Au lancement, avant d'afficher la page, le site vérifie la signature. Une session sans signature, avec une fausse signature, ou dont on a changé le compte ou l'heure est **effacée**. Écrire `{"compte":"admin"}` à la main n'ouvre donc plus rien.
- Le rôle est relu à chaque fois dans la liste des comptes du code, jamais dans la session. Un compte suspendu ou supprimé n'a plus de session.
- « Se déconnecter » efface la session. « Effacer mes données de cet appareil » efface toutes les clés `bloom.*` et la clé de signature.

Fichiers : `src/auth/session.js`, `src/auth/AuthContext.jsx`, `src/main.jsx`.

### Le code à 6 chiffres de l'admin (MFA)

- Après un mot de passe juste, le compte admin doit taper un code à 6 chiffres. La session ne s'ouvre qu'après ce code.
- C'est un **TOTP** (RFC 6238) : HMAC-SHA-1, pas de 30 secondes, 6 chiffres. Toute application d'authentification calcule le même code (Google Authenticator, Microsoft Authenticator, l'app Mots de passe de l'iPhone…). Le code du pas précédent et du pas suivant est aussi accepté : 30 secondes d'écart d'horloge au plus. Le calcul est vérifié avec les vecteurs de test de la RFC 6238.
- Calcul par `crypto.subtle` (HMAC), sans bibliothèque.
- **5 codes faux, puis 5 minutes d'attente.** Pendant l'attente, même le bon mot de passe ne mène plus au code. Le compteur est gardé sous la clé `bloom.mfa` (un nombre et une heure). Un bon code le remet à zéro.
- **Le secret TOTP n'est pas dans le dépôt.** Pour vérifier un code, il faut pourtant le secret. Le code garde donc seulement le secret **chiffré** (AES-GCM 256 bits), avec une clé tirée du mot de passe admin (PBKDF2, SHA-256, 100 000 tours, sel aléatoire). Après un mot de passe juste, le navigateur déchiffre le secret, le garde en mémoire comme clé non exportable pendant 5 minutes au plus, puis l'oublie.
- Le secret en clair et son adresse `otpauth://` (à ajouter dans une application d'authentification) sont dans le fichier des mots de passe, hors des dépôts. Pour changer le secret : `node scripts/chiffrer-totp.mjs`, avec le mot de passe admin dans `BLOOM_MDP_ADMIN`.
- Textes : « Code à 6 chiffres », « Compte administrateur : ouvre ton application d'authentification et tape le code à 6 chiffres. », « Valider le code », « Annuler », « Code incorrect. Encore 4 essais. », « Trop d'essais. Réessaie dans 5 min. », « Le délai est passé : reconnecte-toi. ».

Fichiers : `src/auth/totp.js`, `src/auth/comptesDemo.js`, `src/pages/Login.jsx`, `scripts/chiffrer-totp.mjs`.

### Les espaces réservés

- `/partenaire/…` : réservé au compte partenaire. `/admin/…` : réservé au compte admin. Sans le bon compte, la page dit qu'elle est réservée et propose « Se connecter » (avec retour à la page après la connexion).
- Les actions vérifient aussi le rôle dans `src/demo/serveur.js` (publier : partenaire ; masquer : admin ; supprimer : l'organisateur ou l'admin ; suspendre et supprimer un compte : admin).
- Le coach ne voit que les pseudos des inscrits : ni e-mail, ni autre information.

### Limites connues de la démo

1. **Signer depuis la console.** La clé ne peut pas être lue, mais le code de la page peut signer avec elle. Quelqu'un qui tape du code dans la console du navigateur peut donc encore fabriquer une session valide. Écrire une valeur à la main dans le stockage ne suffit plus. Sans serveur, le navigateur ne peut pas garder un secret hors de portée de la page.
2. **Les deux facteurs de l'admin ne sont pas séparés.** Le secret TOTP est chiffré avec le mot de passe admin, et l'empreinte de ce mot de passe est dans le code envoyé au navigateur. Qui trouve le mot de passe hors ligne (en essayant des mots de passe sur sa copie) peut aussi déchiffrer le secret. Sur un vrai serveur, le secret ne quitte jamais le serveur.
3. **Compteur d'essais dans le navigateur.** Effacer `bloom.mfa` (ou « Effacer mes données ») remet le compteur à zéro. Les essais de mot de passe, eux, restent illimités.
4. **Un code peut servir deux fois** pendant sa période de validité (90 secondes au plus). Le serveur gardera le dernier pas accepté pour refuser un code déjà utilisé.
5. **Empreintes lisibles.** Le fichier des comptes de démonstration est envoyé au navigateur, et les empreintes des comptes créés sont dans le `localStorage`. L'empreinte cache le mot de passe à la lecture. PBKDF2 ralentit les essais, mais n'arrête pas quelqu'un qui essaie des mots de passe un par un sur sa copie.
6. **Contrôle dans le navigateur seulement.** Les espaces et les actions sont fermés par le code de la page. Ce code et le stockage peuvent être modifiés par l'utilisateur : par exemple, retirer `suspendu` d'un compte le réactive.
7. **Tout vaut pour ce navigateur seulement.** Un compte créé, une inscription, une suspension ou un signalement n'existe que dans le navigateur où il a été fait.
8. **L'adresse déjà prise est dite.** « Un compte existe déjà avec cette adresse » révèle qu'un compte existe dans ce navigateur.
9. **Pas de codes de secours** pour l'admin, et pas de durée maximale de session.

Ces limites sont acceptées pour la démo. Les comptes de démo ne donnent accès à aucune donnée réelle. Les événements, groupes et messages de démonstration sont inventés et marqués « Exemple ».

## Fait dans la démo, prévu en production

| Point | Fait dans la démo (1er décembre 2026) | Prévu en production |
|---|---|---|
| Serveur | Aucun. Tout reste dans le navigateur ou sur le téléphone. | Un serveur BLOOM et son hébergeur, pas encore choisis. HTTPS sur tout le site. |
| Mot de passe | Empreinte SHA-256 salée (comptes de démo) ou PBKDF2 100 000 tours (comptes créés), dans le code ou le stockage. | Hash salé et lent côté serveur (par exemple Argon2id, à choisir avec la cyber), politique de mots de passe robustes (ANSSI). Le navigateur n'a plus aucune empreinte. |
| Session | Signée en HMAC-SHA-256 avec une clé non exportable gardée dans IndexedDB. Vérifiée au lancement, jetée si elle ne va pas. Rôle relu dans la liste des comptes. | Cookie de session signé **par le serveur**, `HttpOnly`, `Secure`, `SameSite`. Durée courte pour l'admin. Rôle vérifié par le serveur à chaque demande. |
| MFA admin | **Faite** : code TOTP à 6 chiffres après le mot de passe (RFC 6238, SHA-1, 30 s). Secret chiffré dans le code avec le mot de passe admin. | Même code TOTP, mais le secret reste sur le serveur. Codes de secours donnés à l'activation. Code déjà utilisé refusé. Facultative pour les utilisateurs et les coachs. |
| Force brute | 5 codes faux, puis 5 minutes d'attente (compteur dans le navigateur). Essais de mot de passe illimités. | Blocage après plusieurs essais ratés (mot de passe et code), compté par le serveur, et limitation des demandes par adresse. |
| Google | Non. | Connexion avec un compte Google, en plus de l'e-mail. |
| Création de compte | Dans le navigateur, sans vérification de l'e-mail. | Inscription avec e-mail vérifié (lien de confirmation), et mot de passe oublié. Message neutre si l'adresse existe déjà. |
| Suppression de compte | « Effacer mes données de cet appareil ». | Bouton « Supprimer mon compte », qui efface aussi les données gardées par le serveur. |
| Administrateur | Espace admin fermé par le code de la page, MFA demandée. | Espace protégé côté serveur, MFA obligatoire, journal des actions de modération (masquer, supprimer, suspendre). Rôle coach donné par l'équipe BLOOM, jamais à l'inscription. |

Ces mesures reprennent le threat model v1 et l'audit cyber v1 du 10 novembre 2026 (menaces « Vol de compte » et « Accès non autorisé »).

## Textes du site changés

Les textes validés par l'équipe le 30 novembre 2026 sont intégrés dans les pages Connexion, Paramètres, Compte, Effacer, Confidentialité et Espace partenaire. Mise à jour du même jour : la page Connexion permet de créer un compte (« Ton compte reste dans ce navigateur »), Paramètres et Confidentialité disent tout ce que le site garde maintenant dans le navigateur, et l'espace partenaire publie vraiment.
