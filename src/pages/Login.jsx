import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import './login.css';

// Connexion de DÉMONSTRATION (voir AuthContext). Aucun mot de passe n'est demandé
// ni stocké : la vraie authentification est en Phase 4, après validation cyber.

export default function Login() {
  const { signInDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from ?? '/activites';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [adulte, setAdulte] = useState(false);
  const [err, setErr] = useState('');

  function submit(e) {
    e.preventDefault();
    if (!name.trim()) return setErr('Indiquez un nom affiché.');
    if (!adulte) return setErr('La première version est réservée aux personnes majeures.');
    signInDemo({ name, email });
    navigate(from, { replace: true });
  }

  return (
    <div className="container login-wrap">
      <div className="login-card">
        <h1>Connexion</h1>
        <p className="login-demo-note">
          <span className="tag tag-demo">Démonstration</span> Profil local, non sécurisé.
          Les comptes réels (serveur, mot de passe haché, session protégée) relèvent d’une
          phase ultérieure, à valider avec l’équipe cybersécurité. Aucun mot de passe n’est
          demandé ici.
        </p>

        <form onSubmit={submit} noValidate>
          <label className="field">
            <span>Nom affiché</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="nickname"
              required
            />
          </label>
          <label className="field">
            <span>E-mail (non vérifié)</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={adulte}
              onChange={(e) => setAdulte(e.target.checked)}
            />
            <span>Je certifie être majeur·e (18 ans ou plus).</span>
          </label>

          {err ? (
            <p className="login-error" role="alert">
              {err}
            </p>
          ) : null}

          <button className="btn btn-primary login-submit" type="submit">
            Entrer dans la démo
          </button>
        </form>

        <p className="login-back">
          <Link to="/explorer">Explorer sans compte</Link> — la carte, la recherche et le
          tableau de bord restent accessibles sans connexion.
        </p>
      </div>
    </div>
  );
}
