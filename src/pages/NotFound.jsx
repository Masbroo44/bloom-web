import { Link } from 'react-router-dom';

// Page introuvable : pas de maquette V5 dédiée, on n'utilise que les composants
// V5 existants (carte givrée, bouton) et un lien de retour, jamais d'impasse.
export default function NotFound() {
  return (
    <div className="page page-introuvable">
      <div className="givree">
        <h1 className="givree__titre">Page introuvable</h1>
        <p className="givree__texte">Cette page n’existe pas (ou plus).</p>
      </div>
      <Link className="bouton bouton--primaire" to="/">
        Retour à l’accueil
      </Link>
    </div>
  );
}
