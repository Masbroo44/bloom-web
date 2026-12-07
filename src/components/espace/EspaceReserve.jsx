import { Link } from 'react-router-dom';

// Page d'un espace réservé (partenaire, admin) vue sans le bon compte.
// Le rôle vient du compte (liste du code), jamais du stockage. Ce contrôle est
// fait dans le navigateur : il sert la démonstration (voir references/auth-prevue.md).
export default function EspaceReserve({ titre, texte, retour }) {
  return (
    <div className="page partenaire partenaire--seul">
      <div className="partenaire__contenu">
        <h1 className="partenaire__titre">{titre}</h1>
        <div className="givree partenaire__vide">
          <p className="givree__texte">{texte}</p>
        </div>
        <div className="partenaire__actions">
          <Link to={`/connexion?retour=${encodeURIComponent(retour)}`} className="bouton bouton--primaire">
            Se connecter
          </Link>
          <Link to="/" className="bouton bouton--texte">
            Retour à l’accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
