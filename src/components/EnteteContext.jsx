import { createContext, useContext, useEffect, useState } from 'react';

// Chaque page peut régler l'en-tête mobile comme dans Figma :
// - surPhoto : l'en-tête passe par-dessus la photo du haut (logo et boutons crème)
// - retour   : { to, label } affiche le bouton ← à la place du logo
// - titre    : petit titre centré entre ← et ☰ (ex. « Itinéraire à pied »)
// Sur desktop, seul l'accueil met l'en-tête sur la photo (W01).

const EnteteContext = createContext(null);
const PAR_DEFAUT = { surPhoto: false, surPhotoDesktop: false, retour: null, titre: null };

export function EnteteProvider({ children }) {
  const [reglages, setReglages] = useState(PAR_DEFAUT);
  return (
    <EnteteContext.Provider value={{ reglages, setReglages }}>{children}</EnteteContext.Provider>
  );
}

// Lecture des réglages courants (utilisé par l'en-tête).
export function useReglagesEntete() {
  return useContext(EnteteContext).reglages;
}

// À appeler en haut d'une page. Les réglages sont remis à zéro en quittant la page.
export function useEntete({ surPhoto = false, surPhotoDesktop = false, retour = null, titre = null } = {}) {
  const { setReglages } = useContext(EnteteContext);
  const retourTo = retour?.to;
  const retourLabel = retour?.label;
  useEffect(() => {
    setReglages({
      surPhoto,
      surPhotoDesktop,
      retour: retourTo ? { to: retourTo, label: retourLabel } : null,
      titre,
    });
    return () => setReglages(PAR_DEFAUT);
  }, [setReglages, surPhoto, surPhotoDesktop, retourTo, retourLabel, titre]);
}
