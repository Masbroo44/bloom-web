import { createContext, useContext, useEffect, useMemo, useState } from 'react';

// ⚠️ AUTHENTIFICATION DE DÉMONSTRATION, LOCALE ET NON SÉCURISÉE.
// La vraie authentification (serveur, mot de passe haché, sessions, CSRF, anti-force
// brute) relève de la Phase 4 et doit être validée avec la filière cybersécurité avant
// implémentation. Ici, on ne stocke AUCUN mot de passe : juste un profil local en
// localStorage pour faire fonctionner le parcours d'inscription aux activités dans la
// démo. Rien de tout cela ne doit être considéré comme sûr.

const AuthContext = createContext(null);
const KEY = 'bloom.demo.profile';

function readProfile() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readProfile());

  useEffect(() => {
    try {
      if (user) localStorage.setItem(KEY, JSON.stringify(user));
      else localStorage.removeItem(KEY);
    } catch {
      /* stockage indisponible (navigation privée) : la démo reste utilisable en mémoire */
    }
  }, [user]);

  const value = useMemo(
    () => ({
      user,
      isAuth: !!user,
      // Profil de démo : un nom affiché, un e-mail (non vérifié), confirmation de majorité.
      signInDemo: ({ name, email }) =>
        setUser({ name: name?.trim() || 'Invité', email: email?.trim() || '', demo: true }),
      signOut: () => setUser(null),
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans un AuthProvider');
  return ctx;
}
