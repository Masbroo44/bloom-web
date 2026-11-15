import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { preparerNoms } from '../lib/places.js';

// Charge une seule fois les données publiques transformées (servies depuis /data).
// Fournit aussi les statistiques calculées et les métadonnées de source.
// `soins` = lieux de soin FINESS (pharmacies, centres et maisons de santé).

const DataContext = createContext(null);

const BASE = import.meta.env.BASE_URL; // compatible avec un déploiement en sous-chemin

export function DataProvider({ children }) {
  const [state, setState] = useState({
    status: 'loading', // loading | ready | error
    places: [], // tableau de propriétés (geometry réduite au point)
    soins: [],
    stats: null,
    sources: [],
    error: null,
  });

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const [lieux, soin, stats, sources] = await Promise.all([
          fetch(`${BASE}data/lieux.geojson`).then((r) => {
            if (!r.ok) throw new Error(`lieux.geojson: HTTP ${r.status}`);
            return r.json();
          }),
          // Lieux de soin : s'ils manquent, le reste du site fonctionne quand même.
          fetch(`${BASE}data/soin.geojson`).then((r) => (r.ok ? r.json() : { features: [] })),
          fetch(`${BASE}data/stats.json`).then((r) => (r.ok ? r.json() : null)),
          fetch(`${BASE}data/sources-meta.json`).then((r) => (r.ok ? r.json() : [])),
        ]);
        if (!alive) return;
        // Noms en casse normale, et un titre distinct pour les lieux homonymes
        const enPoints = (geojson) =>
          preparerNoms(
            geojson.features.map((f) => ({
              ...f.properties,
              lon: f.geometry.coordinates[0],
              lat: f.geometry.coordinates[1],
            })),
          );
        setState({
          status: 'ready',
          places: enPoints(lieux),
          soins: enPoints(soin),
          stats,
          sources,
          error: null,
        });
      } catch (err) {
        if (!alive) return;
        setState((s) => ({ ...s, status: 'error', error: err.message }));
      }
    }
    load();
    return () => {
      alive = false;
    };
  }, []);

  const value = useMemo(() => state, [state]);
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData doit être utilisé dans un DataProvider');
  return ctx;
}
