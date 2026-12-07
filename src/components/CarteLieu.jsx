import { Link } from 'react-router-dom';
import Icone from './Icone.jsx';
import { photoCarteDe, sousTitreLieu } from '../lib/categories.js';

// Carte d'un lieu dans la grille d'Explorer (7 décembre 2026) : une photo
// d'illustration de sa catégorie, le nom, la précision et le chevron (même lien
// que la ligne de liste). Liseré de la catégorie (vert ; bleu pour Souffler) et
// halo doux de la même couleur au survol.
export default function CarteLieu({ lieu, to }) {
  return (
    <Link to={to} className={`carte-lieu carte-lieu--${lieu.cat}`}>
      <img className="carte-lieu__photo" src={photoCarteDe(lieu)} alt="" width="480" height="300" loading="lazy" decoding="async" />
      <span className="carte-lieu__textes">
        <span className="carte-lieu__titre">{lieu.titre}</span>
        <span className="carte-lieu__sous-titre">{sousTitreLieu(lieu)}</span>
      </span>
      <Icone nom="chevron" className="carte-lieu__chevron" />
    </Link>
  );
}
