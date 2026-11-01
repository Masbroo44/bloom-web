import CategoryIcon from './CategoryIcon.jsx';
import { categoryOf } from '../lib/categories.js';

// Fiche d'un lieu, au-dessus de la carte. N'affiche QUE les champs réellement
// présents dans la source (pas d'horaires/gratuité/calme inventés). Une ligne de
// source rappelle d'où vient l'information.

function Row({ label, children }) {
  if (children == null || children === '') return null;
  return (
    <div className="placecard__row">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

const SOURCE_LABEL = {
  'installations-sportives': 'Installations sportives — Mairie de Toulouse',
  fitness: 'Modules de fitness — Mairie de Toulouse',
  'espaces-verts': 'Espaces verts — Mairie de Toulouse',
  marches: 'Marchés — Mairie de Toulouse',
};

export default function PlaceCard({ place, onClose }) {
  if (!place) return null;
  const meta = categoryOf(place.cat);

  return (
    <section className="placecard" aria-label={`Fiche : ${place.name}`}>
      <header className="placecard__head" style={{ background: meta?.color }}>
        <span className="placecard__cat">
          <CategoryIcon cat={place.cat} size={18} color="#fff" />
          {meta?.label}
        </span>
        <button className="placecard__close" onClick={onClose} aria-label="Fermer la fiche">
          ×
        </button>
      </header>

      <div className="placecard__body">
        <h2 className="placecard__title">{place.name}</h2>
        <p className="placecard__type">{place.type}</p>

        <dl className="placecard__list">
          <Row label="Adresse">{place.address}</Row>
          <Row label="Quartier">{place.quartier}</Row>
          {place.equipement && place.equipement !== place.name ? (
            <Row label="Équipement">{place.equipement}</Row>
          ) : null}
          <Row label="Gestionnaire">{place.gestionnaire}</Row>

          {/* « Accès libre » est un champ de la source : on ne déduit ni gratuité ni
              absence de réservation. */}
          {place.acces_libre === true ? (
            <Row label="Accès">Accès libre (indiqué par la source ; tarif et réservation non précisés)</Row>
          ) : null}
          {place.acces_libre === false ? (
            <Row label="Accès">Accès non libre (indiqué par la source)</Row>
          ) : null}
          {place.accessible_psh === true ? (
            <Row label="Accessibilité">Accessible aux personnes à mobilité réduite (indiqué par la source)</Row>
          ) : null}
          {place.nb_equipements ? <Row label="Équipements">{place.nb_equipements}</Row> : null}
          {place.detail ? <Row label="Détail">{place.detail}</Row> : null}
          {typeof place.horaires === 'string' ? (
            <Row label="Horaires (source)">{place.horaires}</Row>
          ) : null}

          {/* Espaces verts */}
          {place.date_maj ? <Row label="Mise à jour (source)">{place.date_maj}</Row> : null}

          {/* Marchés : jours + horaires réels issus de la source */}
          {Array.isArray(place.jours) && place.jours.length ? (
            <Row label="Jours de tenue">
              <ul className="placecard__days">
                {place.jours.map((j) => (
                  <li key={j}>
                    {j}
                    {place.horaires_jour?.[j] ? ` · ${place.horaires_jour[j]}` : ''}
                  </li>
                ))}
              </ul>
            </Row>
          ) : null}
          {/* `infobulle` est un fragment HTML de la source : on ne l'injecte pas
              (threat model) et on ne l'affiche pas brut — les infos utiles (nom,
              jours, horaires) sont déjà présentées de façon structurée ci-dessus. */}
        </dl>

        {place.cat === 'souffler' ? (
          <p className="placecard__note">
            Espace vert recensé par la ville. La donnée ne précise ni s’il est librement
            visitable, ni son calme, ni ses horaires.
          </p>
        ) : null}

        <p className="placecard__source">Source : {SOURCE_LABEL[place.source] ?? 'Mairie de Toulouse'} · Licence Ouverte (Etalab)</p>
      </div>
    </section>
  );
}
