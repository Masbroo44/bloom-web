import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Icone from './Icone.jsx';

// Fenêtre « Infos et crédits » ouverte par-dessus la carte (route /credits).
// Les textes reprennent ceux de la page Infos (Figma W07). Échap ferme, le focus
// revient ensuite à l'élément qui l'a ouverte.

const CREDITS = [
  ['Lieux et équipements', 'Mairie de Toulouse, Toulouse Métropole · Licence Ouverte v2.0 · récupérés le 2026-11-08'],
  ['Lieux de soin', 'FINESS, data.gouv.fr · extraction du 04/05/2026'],
  ['Fond de carte', '© OpenFreeMap © OpenMapTiles © contributeurs OpenStreetMap'],
];

export default function InfoCredits({ onClose }) {
  const fermer = useRef(null);

  useEffect(() => {
    const declencheur = document.activeElement;
    fermer.current?.focus();
    const surTouche = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', surTouche);
    return () => {
      document.removeEventListener('keydown', surTouche);
      declencheur?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="infocredits" role="dialog" aria-modal="true" aria-labelledby="titre-infocredits">
      <div className="infocredits__carte givree">
        <div className="infocredits__entete">
          <h2 id="titre-infocredits" className="infocredits__titre">
            Infos et crédits
          </h2>
          <button ref={fermer} type="button" className="rond rond--plein" aria-label="Fermer" onClick={onClose}>
            <Icone nom="fermer" />
          </button>
        </div>
        <ul className="infocredits__liste">
          {CREDITS.map(([titre, texte]) => (
            <li key={titre}>
              <p className="ligne__titre">{titre}</p>
              <p className="ligne__sous-titre">{texte}</p>
            </li>
          ))}
        </ul>
        <Link to="/infos" className="bouton bouton--contour">
          Infos
        </Link>
      </div>
    </div>
  );
}
