import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import { useAuth } from '../auth/AuthContext.jsx';
import './login.css';

// Connexion V5 (Figma W22 desktop, M19 mobile). Interface UNIQUEMENT : rien
// n'est envoyé sur le réseau, les vrais comptes attendent la validation cyber.
// Le mot de passe n'est ni stocké ni transmis ; seul un pseudo local est gardé
// sur cet appareil pour afficher le compte dans Paramètres.

export default function Login() {
  useEntete({ retour: { to: '/parametres', label: 'Retour' }, titre: 'Connexion' });
  const { signInDemo } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');

  function valider(e) {
    e.preventDefault();
    if (!email.trim()) return setErreur('Indique ton adresse e-mail.');
    if (motDePasse.length < 8) return setErreur('Le mot de passe doit faire 8 caractères minimum.');
    setErreur('');
    signInDemo({ name: email.split('@')[0], email });
    navigate('/parametres/compte');
  }

  return (
    <form className="page connexion" onSubmit={valider} noValidate>
      <Link to="/parametres" className="bouton bouton--texte fiche__retour seulement-desktop">
        <Icone nom="retour" />
        Retour
      </Link>
      <h1 className="connexion__titre seulement-desktop">Connexion</h1>
      <p className="connexion__intro">
        Un compte sert à garder tes lieux favoris et tes préférences, sur tous tes appareils.
      </p>

      <div className="givree">
        <p className="givree__titre">Version de démonstration</p>
        <p className="givree__texte">
          Rien n’est envoyé ni enregistré : aucune vraie donnée n’est collectée pour l’instant.
        </p>
      </div>

      <div className="champ">
        <label className="champ__label" htmlFor="connexion-email">
          E-mail
        </label>
        <input
          id="connexion-email"
          className="champ__saisie"
          type="email"
          autoComplete="email"
          placeholder="ton.adresse@exemple.fr"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="champ">
        <label className="champ__label" htmlFor="connexion-mdp">
          Mot de passe
        </label>
        <input
          id="connexion-mdp"
          className="champ__saisie"
          type="password"
          autoComplete="current-password"
          placeholder="8 caractères minimum"
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
        />
      </div>

      {erreur ? (
        <p className="connexion__erreur" role="alert">
          {erreur}
        </p>
      ) : null}

      <div className="connexion__actions">
        <button type="submit" className="bouton bouton--primaire">
          Se connecter
        </button>
        <button type="submit" className="bouton bouton--contour">
          Créer un compte
        </button>
      </div>

      <div className="connexion__sans-compte">
        <Link to="/" className="bouton bouton--texte">
          Continuer sans compte
        </Link>
        <p>La carte, la recherche et les données restent accessibles sans compte.</p>
      </div>
    </form>
  );
}
