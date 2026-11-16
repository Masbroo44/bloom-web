import { Link } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import './activities.css';

// Activités (Figma W05 / M05) : aucun jeu de données ouvert de Toulouse ne
// recense des activités sport et bien-être en petits groupes. Plutôt que
// d'inventer des créneaux, on affiche un écran vide qui renvoie vers Explorer.
export default function Activities() {
  useEntete({ surPhoto: true });

  return (
    <div className="page activites">
      <div className="activites__bandeau">
        <img src="/assets/v5/photos/activites.webp" alt="" width="1200" height="1800" decoding="async" />
        <span className="activites__voile" aria-hidden="true" />
        <h1 className="activites__titre">Activités</h1>
      </div>

      <div className="activites__vide givree">
        <p className="activites__vide-titre">Les premières activités arrivent bientôt</p>
        <p className="givree__texte">En attendant, trouve un parc, un équipement ou un marché près de toi.</p>
        <Link to="/explorer" className="bouton bouton--primaire">
          <Icone nom="carte" />
          Explorer la carte
        </Link>
      </div>
    </div>
  );
}
