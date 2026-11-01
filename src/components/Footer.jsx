import { Link } from 'react-router-dom';
import { BMark } from './Logo.jsx';
import './footer.css';

// Pied de page sobre pour les pages classiques (hors Explorer). Chaque lien ouvre
// un contenu réel de la page Informations.
const LINKS = [
  { to: '/informations#projet', label: 'Le projet' },
  { to: '/informations#sources', label: 'Sources et licences' },
  { to: '/informations#confidentialite', label: 'Confidentialité' },
  { to: '/informations#accessibilite', label: 'Accessibilité' },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner container">
        <div className="footer__brand">
          <BMark size={34} />
          <p className="footer__pitch">
            Trouver où bouger, souffler et mieux manger près de chez soi, à partir de données
            publiques ouvertes.
          </p>
        </div>
        <nav className="footer__links" aria-label="Liens de bas de page">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} className="footer__link">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
