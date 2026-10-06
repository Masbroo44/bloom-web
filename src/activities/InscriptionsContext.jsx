import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { readInscriptions, writeInscriptions, getActivity, isFull } from '../lib/activities.js';

// État partagé des inscriptions (démo locale). Permet à la liste et à la fiche de
// rester synchronisées. Persisté en localStorage via lib/activities.

const InscriptionsContext = createContext(null);

export function InscriptionsProvider({ children }) {
  const [ids, setIds] = useState(() => readInscriptions());

  const persist = useCallback((next) => {
    setIds(next);
    writeInscriptions(next);
  }, []);

  const isRegistered = useCallback((id) => ids.includes(id), [ids]);

  // Renvoie { ok, reason }. On refuse si complet (hors inscrit) — garde-fou réel.
  const register = useCallback(
    (id) => {
      if (ids.includes(id)) return { ok: true };
      const a = getActivity(id);
      if (!a) return { ok: false, reason: 'introuvable' };
      if (isFull(a, false)) return { ok: false, reason: 'complet' };
      persist([...ids, id]);
      return { ok: true };
    },
    [ids, persist],
  );

  const unregister = useCallback(
    (id) => persist(ids.filter((x) => x !== id)),
    [ids, persist],
  );

  const value = useMemo(
    () => ({ ids, isRegistered, register, unregister }),
    [ids, isRegistered, register, unregister],
  );
  return <InscriptionsContext.Provider value={value}>{children}</InscriptionsContext.Provider>;
}

export function useInscriptions() {
  const ctx = useContext(InscriptionsContext);
  if (!ctx) throw new Error('useInscriptions doit être utilisé dans un InscriptionsProvider');
  return ctx;
}
