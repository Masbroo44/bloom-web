import { createContext, useContext, useEffect, useState } from 'react';
import { chargerDonnees } from './chargement.js';

// Met les données publiques à disposition de toutes les pages. Le téléchargement
// lui-même est mis en cache dans chargement.js : il n'a lieu qu'une fois.
// `soins` = lieux de soin FINESS (pharmacies, centres et maisons de santé).

const DataContext = createContext(null);

const VIDE = { status: 'loading', places: [], soins: [], stats: null, sources: [], error: null };

export function DataProvider({ children }) {
  const [state, setState] = useState(VIDE);

  useEffect(() => {
    let actif = true;
    chargerDonnees()
      .then((donnees) => actif && setState({ status: 'ready', error: null, ...donnees }))
      .catch((err) => actif && setState({ ...VIDE, status: 'error', error: err.message }));
    return () => {
      actif = false;
    };
  }, []);

  return <DataContext.Provider value={state}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData doit être utilisé dans un DataProvider');
  return ctx;
}
