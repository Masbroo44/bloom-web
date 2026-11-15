import { Link } from 'react-router-dom';
import { Wordmark } from './Logo.jsx';
import BadgesStores from './BadgesStores.jsx';

// Pied de page V5 (desktop seulement : sur mobile, ces liens sont dans le menu ☰
// et la page Infos). Logo et liens à gauche, appli à droite, calés sur la grille
// du contenu. « Sources » mène à la liste complète des sources dans Infos.
const COLONNES = [
  [
    { to: '/infos#sources', label: 'Sources' },
    { to: '/confidentialite', label: 'Confidentialité' },
    { to: '/credits-photos', label: 'Crédits photos' },
    { to: '/#application', label: 'Télécharger l’app' },
  ],
  [
    { to: '/donnees', label: 'Données de la ville' },
    { to: '/parametres', label: 'Paramètres et données' },
    { to: '/connexion', label: 'Se connecter' },
  ],
];

export default function Footer() {
  return (
    <footer className="pied">
      <div className="pied__grille">
        <div className="pied__colonne">
          <Link to="/" className="pied__logo" aria-label="Bloom, accueil">
            <Wordmark />
          </Link>
          <nav className="pied__liens" aria-label="Liens de bas de page">
            <div className="pied__colonnes">
              {COLONNES.map((colonne, i) => (
                <ul key={i}>
                  {colonne.map((l) => (
                    <li key={l.label}>
                      <Link to={l.to} className="pied__lien">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
            <Link to="/partenaire" className="pied__lien pied__lien--partenaire">
              Espace partenaire
            </Link>
          </nav>
        </div>
        <div className="pied__app">
          <p className="pied__app-titre">BLOOM, aussi dans ta poche</p>
          <BadgesStores />
        </div>
      </div>
    </footer>
  );
}
