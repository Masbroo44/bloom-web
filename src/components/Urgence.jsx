import Icone from './Icone.jsx';

// Rappel d'urgence (Se soigner, fiche lieu de soin) : numéros en gras et
// cliquables pour appeler directement depuis un téléphone.
export default function Urgence({ className = '' }) {
  return (
    <div className={`urgence ${className}`} role="note" aria-label="Urgence">
      <Icone nom="telephone" taille={28} />
      <p className="urgence__texte">
        <span className="urgence__titre">Urgence</span>
        Appelle le{' '}
        <a href="tel:15" className="urgence__numero">
          15
        </a>{' '}
        (Samu) ou le{' '}
        <a href="tel:112" className="urgence__numero">
          112
        </a>
        .
      </p>
    </div>
  );
}
