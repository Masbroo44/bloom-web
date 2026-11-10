import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import './login.css';

const BASE = import.meta.env.BASE_URL;

// Connexion (Figma V2 · W04/W19). Écran d'interface UNIQUEMENT : rien n'est
// envoyé sur le réseau (les vrais comptes attendent la validation cyber). Le
// profil éventuel reste sur cet appareil. Aucune mention d'âge.

export default function Login() {
  const { signInDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from ?? '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState('');

  function submit(e) {
    e.preventDefault();
    if (!email.trim()) return setErr('Indiquez votre adresse e-mail.');
    if (!password) return setErr('Indiquez votre mot de passe.');
    // Aucun envoi réseau : on ouvre seulement un profil local pour essayer le
    // parcours. Le mot de passe n'est ni stocké ni transmis.
    setErr('');
    signInDemo({ name: email.split('@')[0] || 'Vous', email });
    navigate(from === '/connexion' ? '/' : from, { replace: true });
  }

  return (
    <div className="login">
      <div className="login__grid">
        <div className="login__visual">
          <img
            className="login__pousse"
            src={`${BASE}assets/v2/mascotte/pousse-coucou.png`}
            alt=""
            aria-hidden="true"
          />
        </div>

        <form className="login__card" onSubmit={submit} noValidate>
          <h1 className="login__title">Connexion</h1>

          <label className="login__field">
            <span className="login__label">Adresse e-mail</span>
            <input
              className="login__input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre@adresse.fr"
              autoComplete="email"
            />
          </label>

          <label className="login__field">
            <span className="login__label">Mot de passe</span>
            <span className="login__pw">
              <input
                className="login__input login__input--bare"
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="login__toggle"
                onClick={() => setShowPw((s) => !s)}
                aria-pressed={showPw}
              >
                {showPw ? 'Masquer' : 'Afficher'}
              </button>
            </span>
          </label>

          <Link to="/mot-de-passe-oublie" className="login__link">
            Mot de passe oublié ?
          </Link>

          {err ? (
            <p className="login__error" role="alert">
              {err}
            </p>
          ) : null}

          <button type="submit" className="bloom-btn bloom-btn--primary login__btn">
            Se connecter
          </button>
          <Link to="/inscription" className="bloom-btn bloom-btn--secondary login__btn">
            Créer un compte
          </Link>
          <button
            type="button"
            className="login__link"
            onClick={() => navigate('/', { replace: true })}
          >
            Continuer sans compte
          </button>

          <p className="login__note">
            Vos identifiants ne sont pas envoyés : la connexion sert à essayer le parcours, et votre
            profil reste sur cet appareil.
          </p>
        </form>
      </div>
    </div>
  );
}
