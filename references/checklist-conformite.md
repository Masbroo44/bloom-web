# BLOOM – Liste de contrôle de conformité (avant chaque version)

Référence : politique de confidentialité v1 du 10 novembre 2026, annexe B. Noter pour chaque version : date, version testée, personne qui vérifie.

- [ ] Compte : seuls e-mail, pseudo et hash Argon2id sont enregistrés. Vérifier : Lecture du schéma et d’un compte de test en base.
- [ ] Aucun mot de passe en clair, ni en base ni dans les journaux. Vérifier : Recherche du mot de passe de test dans la base et les journaux.
- [ ] Position jamais enregistrée ni envoyée. Vérifier : Onglet réseau ; recherche des coordonnées de test dans base, journaux, sauvegardes et Matomo.
- [ ] Journaux purgés automatiquement à 6 mois, sans position ni mot de passe. Vérifier : Lecture de la tâche de purge et d’un extrait de journal.
- [ ] Comptes inactifs : avertissement à J-30, suppression à 2 ans. Vérifier : Test avec un compte daté artificiellement.
- [ ] Liens e-mail à usage unique, expirés après 1 heure. Vérifier : Réutiliser un lien, puis tester un lien de plus d’une heure.
- [ ] Inscriptions supprimées 3 mois après l’activité ; l’organisateur ne voit que le nombre. Vérifier : Test avec une activité passée ; vue organisateur.
- [ ] Notifications désactivées par défaut ; message push chiffré et sans contenu. Vérifier : Nouveau compte ; inspection d’un message push.
- [ ] Avis : texte signé « Un utilisateur BLOOM », totaux anonymes, date au jour près. Vérifier : Affichage d’un avis de test ; lecture en base.
- [ ] Se soigner : aucune requête serveur pendant une recherche, aucune trace dans les journaux, pas de notation possible. Vérifier : Onglet réseau pendant une recherche ; recherche dans les journaux ; tentative de notation.
- [ ] Réglages d’accessibilité stockés seulement sur l’appareil. Vérifier : Onglet réseau et stockage local ; aucune donnée côté serveur.
- [ ] Données ouvertes servies depuis la copie datée de BLOOM. Vérifier : Onglet réseau : aucun appel vers les sites des producteurs.
- [ ] Cookies : seulement session (HttpOnly, Secure, SameSite=Lax, 30 jours), anti-falsification et Matomo. Vérifier : Outils du navigateur : liste et attributs des cookies.
- [ ] Matomo réglé selon l’exemption CNIL ; le refus dans Paramètres > Données fonctionne. Vérifier : Revue de la configuration ; test du refus.
- [ ] Droits : export JSON, modification du profil et suppression du compte effectives. Vérifier : Test complet avec un compte ; vérification en base.
- [ ] Sauvegardes : rotation sur 30 jours. Vérifier : Lecture de la configuration de sauvegarde.
- [ ] Sous-traitants et pays conformes à la section 4. Vérifier : Comparaison avec les contrats et la configuration.
- [ ] Politique à jour : version, date, mentions [à compléter] remplies. Vérifier : Relecture avant mise en ligne.
