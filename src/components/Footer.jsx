import { Link } from 'react-router-dom';
import { BMark } from './Logo.jsx';
import './footer.css';

// Pied de page V2 (Figma · W00/W11) : promesse Bloom à gauche, liens utiles à
// droite. Chaque lien ouvre un contenu réel de la page Informations.
const LINKS = [
  { to: '/infos', label: 'Le projet' },
  { to: '/infos#sources', label: 'Sources et licences' },
  { to: '/infos#confidentialite', label: 'Confidentialité' },
  { to: '/infos#accessibilite', label: 'Accessibilité' },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <BMark size={36} />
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
          {/* Lien visuel : l'application n'est pas encore publiée. Renvoie vers la
              présentation de l'app en bas de l'accueil, aucun store réel. */}
          <a href="/#telecharger-app" className="footer__link footer__link--app">
            Télécharger l’app
          </a>
        </nav>
      </div>
    </footer>
  );
}
