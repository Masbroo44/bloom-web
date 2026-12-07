import { Link } from 'react-router-dom';
import Icone from './Icone.jsx';
import { sousTitreLieu, vignetteDe } from '../lib/categories.js';

// Composant Figma « Ligne de liste » appliqué à un lieu : vignette (variante
// Photo) ou pastille d'icône (variante Icône), titre, précision et chevron.
// Nos lieux n'ont pas de photo à eux : la vignette est une photo d'illustration
// de leur catégorie (vignetteDe), bordée de la couleur de la catégorie.

export default function LigneLieu({ lieu, to, sousTitre, icone = null }) {
  return (
    <Link to={to} className="ligne">
      {icone ? (
        <span className="ligne__pastille">
          <Icone nom={icone} />
        </span>
      ) : (
        <img
          className={`ligne__photo ligne__photo--${lieu.cat}`}
          src={vignetteDe(lieu)}
          alt=""
          width="56"
          height="56"
          loading="lazy"
          decoding="async"
        />
      )}
      <span className="ligne__textes">
        <span className="ligne__titre">{lieu.titre}</span>
        <span className="ligne__sous-titre">{sousTitre ?? sousTitreLieu(lieu)}</span>
      </span>
      <Icone nom="chevron" className="ligne__chevron" />
    </Link>
  );
}
