import { Link } from 'react-router-dom';

// Fenêtre compacte « Informations et crédits » pour l'Explorer. S'ouvre par-dessus la
// carte sans réduire sa surface, et renvoie à la page Informations pour le détail.
export default function InfoCredits({ onClose }) {
  return (
    <div className="infocredits" role="dialog" aria-label="Informations et crédits" aria-modal="true">
      <button className="infocredits__backdrop" aria-label="Fermer" onClick={onClose} />
      <div className="infocredits__card">
        <div className="infocredits__head">
          <h2>Informations et crédits</h2>
          <button className="infocredits__close" onClick={onClose} aria-label="Fermer">
            ×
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
          <Link to="/informations#projet" onClick={onClose}>
            Le projet
          </Link>
          <Link to="/informations#sources" onClick={onClose}>
            Sources et licences
          </Link>
          <Link to="/informations#confidentialite" onClick={onClose}>
            Confidentialité
          </Link>
          <Link to="/informations#accessibilite" onClick={onClose}>
            Accessibilité
          </Link>
        </nav>
      </div>
    </div>
  );
}
