import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

const BASE = import.meta.env.BASE_URL;

// Fenêtre compacte « Informations et crédits » pour l'Explorer. S'ouvre par-dessus la
// carte sans réduire sa surface, et renvoie à la page Informations pour le détail.
// Accessibilité : fermeture par Échap, focus porté dans la fenêtre à l'ouverture,
// focus rendu à l'élément déclencheur à la fermeture.
export default function InfoCredits({ onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    const trigger = document.activeElement; // bouton « Informations et crédits »
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (trigger && typeof trigger.focus === 'function') trigger.focus(); // retour du focus
    };
  }, [onClose]);

  return (
    <div className="infocredits" role="dialog" aria-label="Informations et crédits" aria-modal="true">
      <button className="infocredits__backdrop" aria-label="Fermer" onClick={onClose} tabIndex={-1} />
      <div className="infocredits__card">
        <img
          className="infocredits__pousse"
          src={`${BASE}assets/v2/mascotte/pousse-intello.png`}
          alt=""
          aria-hidden="true"
        />
        <div className="infocredits__head">
          <h2>Informations et crédits</h2>
          <button className="infocredits__close" onClick={onClose} aria-label="Fermer" ref={closeRef}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <p>
          <strong>Fond de carte :</strong> OpenFreeMap © OpenMapTiles, données OpenStreetMap.
        </p>
        <p>
          <strong>Lieux :</strong> données ouvertes de Toulouse Métropole (Mairie de Toulouse),
          Licence Ouverte (Etalab).
        </p>
        <nav className="infocredits__links" aria-label="Informations">
          <Link to="/infos#projet" onClick={onClose}>
            Le projet
          </Link>
          <Link to="/infos#sources" onClick={onClose}>
            Sources et licences
          </Link>
          <Link to="/infos#confidentialite" onClick={onClose}>
            Confidentialité
          </Link>
          <Link to="/infos#accessibilite" onClick={onClose}>
            Accessibilité
          </Link>
        </nav>
      </div>
    </div>
  );
}
