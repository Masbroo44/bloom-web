import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  fetchMyInscriptions,
  registerInscription,
  cancelInscription,
} from '../services/activitiesService.js';

// État partagé et réactif des inscriptions. Toute la persistance passe par le
// service d'accès aux données (aujourd'hui local, demain des endpoints), jamais
// directement depuis les composants.

const InscriptionsContext = createContext(null);

export function InscriptionsProvider({ children }) {
  const [ids, setIds] = useState([]);

  // Chargement initial via le service (état « chargement » implicite : liste vide).
  useEffect(() => {
    let alive = true;
    fetchMyInscriptions().then((list) => alive && setIds(list));
    return () => {
      alive = false;
    };
  }, []);

  const isRegistered = useCallback((id) => ids.includes(id), [ids]);

  // Renvoie { ok, reason } ; le garde-fou « complet » est appliqué dans le service.
  const register = useCallback(async (id) => {
    const res = await registerInscription(id);
    if (res.ids) setIds(res.ids);
    return res;
  }, []);

  const unregister = useCallback(async (id) => {
    const res = await cancelInscription(id);
    if (res.ids) setIds(res.ids);
    return res;
  }, []);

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
