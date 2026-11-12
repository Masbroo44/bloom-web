import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  fetchMyInscriptions,
  registerInscription,
  cancelInscription,
  fetchMyAlertes,
  enableAlerte,
} from '../services/activitiesService.js';

// État partagé et réactif des inscriptions. Toute la persistance passe par le
// service d'accès aux données (aujourd'hui local, demain des endpoints), jamais
// directement depuis les composants.

const InscriptionsContext = createContext(null);

export function InscriptionsProvider({ children }) {
  const [ids, setIds] = useState([]);
  const [alertes, setAlertes] = useState([]);

  // Chargement initial via le service (état « chargement » implicite : liste vide).
  useEffect(() => {
    let alive = true;
    fetchMyInscriptions().then((list) => alive && setIds(list));
    fetchMyAlertes().then((list) => alive && setAlertes(list));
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

  // Alerte « place libérée » : mémorisée sur l'appareil, aucun e-mail envoyé.
  const activerAlerte = useCallback(async (id) => {
    const res = await enableAlerte(id);
    setAlertes(res.ids);
    return res;
  }, []);

  const value = useMemo(
    () => ({ ids, alertes, isRegistered, register, unregister, activerAlerte }),
    [ids, alertes, isRegistered, register, unregister, activerAlerte],
  );
  return <InscriptionsContext.Provider value={value}>{children}</InscriptionsContext.Provider>;
}

export function useInscriptions() {
  const ctx = useContext(InscriptionsContext);
  if (!ctx) throw new Error('useInscriptions doit être utilisé dans un InscriptionsProvider');
  return ctx;
}
