import { createContext, useContext } from 'react';

// Le compte connecté, pour toutes les pages (voir AuthContext.jsx).
// Dans une page : const { compte, seConnecter, creerCompte, seDeconnecter } = useAuth();
//   compte : null, ou { id, email, role, nom } (+ demo: true pour un compte de
//   démonstration, cree: true pour un compte créé dans ce navigateur)
//   seConnecter(email, motDePasse) et creerCompte({ email, pseudo, motDePasse })
//   renvoient le compte, ou lancent une erreur avec le message à afficher.

export const AuthContext = createContext(null);

export function useAuth() {
  const contexte = useContext(AuthContext);
  if (!contexte) throw new Error('useAuth doit être utilisé dans un AuthProvider');
  return contexte;
}
