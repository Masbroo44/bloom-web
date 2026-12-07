import { Link } from 'react-router-dom';
import Icone from '../Icone.jsx';
import MentionExemple from '../MentionExemple.jsx';
import { heureLisible, pastilleDate } from '../../lib/dates.js';

// Ligne d'événement des espaces partenaire et admin (W18, W20) : pastille de
// date, titre, lieu et heure, « Gratuit », inscrits / places, chevron.
// `to` : un lien ; `onClick` : un bouton (W20, choisir l'événement).
export default function LigneEvenement({ evenement, to, onClick, actif = false, children }) {
  const date = pastilleDate(evenement.date);
  const contenu = (
    <>
      <span className="pastille-date" aria-hidden="true">
        <span>{date.semaine}</span>
        <strong>{date.jour}</strong>
        <span>{date.mois}</span>
      </span>
      <span className="ligne__textes">
        <span className="ligne__titre">{evenement.titre}</span>
        <span className="ligne__sous-titre">
          {evenement.lieuNom} · {heureLisible(evenement.heure)}
        </span>
        {children}
      </span>
      <span className="ligne-evenement__infos">
        {evenement.exemple ? <MentionExemple /> : null}
        <span className="etiquette etiquette--clair">Gratuit</span>
        <span className="ligne-evenement__places">
          {evenement.inscrits}/{evenement.places}
          <span className="visually-hidden"> inscrits</span>
        </span>
      </span>
      <Icone nom="chevron" className="ligne__chevron" />
    </>
  );
  const classe = `ligne ligne-evenement ${actif ? 'est-actif' : ''}`;
  if (onClick) {
    return (
      <button type="button" className={classe} onClick={onClick} aria-pressed={actif}>
        {contenu}
      </button>
    );
  }
  return (
    <Link to={to} className={classe}>
      {contenu}
    </Link>
  );
}
