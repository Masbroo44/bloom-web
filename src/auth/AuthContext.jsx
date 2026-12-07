import { useCallback, useEffect, useMemo, useState } from 'react';
import { annulerCode, compteParId, enregistrerCompte, verifierCode, verifierConnexion } from './comptesDemo.js';
import { compteDeLaSession, fermerSession, ouvrirSession as signerSession } from './session.js';
import { effacer } from '../lib/stockage.js';
import { AuthContext } from './useAuth.js';

// Session de démonstration : pas de serveur dans cette version.
//
// Ce qui est gardé dans le navigateur (localStorage, clé « bloom.session ») :
// l'identifiant du compte, l'heure d'ouverture et une signature HMAC
// (session.js). Ni mot de passe, ni empreinte, ni rôle. La signature est
// vérifiée au lancement (main.jsx) : une session écrite ou modifiée à la main
// est jetée. Le rôle est relu à chaque fois dans la liste du code
// (comptesDemo.js) : écrire « role: admin » dans le stockage ne donne aucun
// droit. Un compte suspendu ou supprimé n'a plus de session.
//
// Le compte admin se connecte en deux temps : le mot de passe, puis un code à
// 6 chiffres (totp.js). La session ne s'ouvre qu'après le code.
//
// Limite connue, sans serveur : quelqu'un qui tape du code dans la console de
// la page peut encore signer une session. Le serveur prévu la corrigera
// (cookie de session signé par le serveur, HttpOnly, rôle vérifié côté
// serveur) : voir references/auth-prevue.md.
//
// « Effacer mes données de cet appareil » efface aussi la session et la clé de
// signature (voir lib/preferences.js).

// Avant le 29 novembre 2026, une connexion de démonstration gardait un profil
// (pseudo et e-mail) sous cette clé. On l'efface au lancement s'il existe encore.
const ANCIENNE_CLE = 'demo.profile';

// Le compte de la session vérifiée, s'il existe encore (et n'est pas suspendu).
function lireSession() {
  const id = compteDeLaSession();
  return id ? compteParId(id) : null;
}

export function AuthProvider({ children }) {
  const [compte, setCompte] = useState(lireSession);

  useEffect(() => {
    effacer(ANCIENNE_CLE);
  }, []);

  const ouvrirSession = useCallback(async (trouve) => {
    await signerSession(trouve.id);
    setCompte(trouve);
  }, []);

  // Renvoie le compte, ou { codeDemande: true } pour l'admin (il reste le
  // code), ou lance une erreur avec le message à afficher.
  const seConnecter = useCallback(
    async (email, motDePasse) => {
      const trouve = await verifierConnexion(email, motDePasse);
      if (trouve.codeDemande) return trouve;
      await ouvrirSession(trouve);
      return trouve;
    },
    [ouvrirSession],
  );

  // Deuxième étape de l'admin : le code à 6 chiffres.
  const validerCode = useCallback(
    async (code) => {
      const trouve = await verifierCode(code);
      await ouvrirSession(trouve);
      return trouve;
    },
    [ouvrirSession],
  );

  // Crée un compte « utilisateur » dans ce navigateur, puis le connecte.
  const creerCompte = useCallback(
    async (champs) => {
      const nouveau = await enregistrerCompte(champs);
      await ouvrirSession(nouveau);
      return nouveau;
    },
    [ouvrirSession],
  );

  const seDeconnecter = useCallback(() => {
    fermerSession();
    setCompte(null);
  }, []);

  const valeur = useMemo(
    () => ({ compte, seConnecter, validerCode, annulerCode, creerCompte, seDeconnecter }),
    [compte, seConnecter, validerCode, creerCompte, seDeconnecter],
  );

  return <AuthContext.Provider value={valeur}>{children}</AuthContext.Provider>;
}
