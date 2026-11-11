import { Link } from 'react-router-dom';
import { Wordmark } from './Logo.jsx';
import BadgesStores from './BadgesStores.jsx';

// Pied de page V5 (Figma « Pied de page », présent sur toutes les frames desktop,
// absent des frames mobiles : sur mobile, ces liens sont dans le menu ☰ et Infos).
const LIENS = [
  { to: '/infos', label: 'Sources et licences' },
  { to: '/confidentialite', label: 'Confidentialité' },
  { to: '/parametres', label: 'Paramètres et données' },
  { to: '/#application', label: 'Télécharger l’app' },
];

export default function Footer() {
  return (
    <footer className="pied">
      <div className="pied__grille">
        <div className="pied__colonne">
          <Link to="/" className="pied__logo">
            <Wordmark />
          </Link>
          <nav className="pied__liens" aria-label="Liens de bas de page">
            {LIENS.map((l) => (
              <Link key={l.label} to={l.to} className="pied__lien">
                {l.label}
              </Link>
            ))}
            <Link to="/partenaire" className="pied__lien pied__lien--partenaire">
              Espace partenaire
            </Link>
          </nav>
        </div>
        <p className="pied__devise">Breathe Like Only One Minute</p>
        <div className="pied__app">
          <p className="pied__app-titre">BLOOM, aussi dans ta poche</p>
          <BadgesStores />
        </div>
      </div>
    </footer>
  );
}
