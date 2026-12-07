import { V5 } from '../lib/fichiers.js';

// Badges App Store / Google Play (Figma : « lien visuel, site web uniquement »).
// Aucune app n'est publiée : ce ne sont PAS des liens, juste des images avec
// leur texte, pour ne promettre aucun téléchargement qui n'existe pas.

export default function BadgesStores({ className = '' }) {
  return (
    <div className={`badges-stores ${className}`}>
      <div className="badge-store">
        <img src={`${V5}/badges/apple-blanc.svg`} alt="" width="24" height="24" />
        <span className="badge-store__texte">
          <span className="badge-store__petit">Télécharger dans l’</span>
          <span className="badge-store__grand">App Store</span>
        </span>
      </div>
      <div className="badge-store">
        <img src={`${V5}/badges/google-play-blanc.svg`} alt="" width="24" height="24" />
        <span className="badge-store__texte">
          <span className="badge-store__petit">Disponible sur</span>
          <span className="badge-store__grand">Google Play</span>
        </span>
      </div>
    </div>
  );
}
