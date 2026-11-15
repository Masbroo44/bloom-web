import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CarteBloc from '../components/CarteBloc.jsx';
import Icone from '../components/Icone.jsx';
import LigneLieu from '../components/LigneLieu.jsx';
import { useData } from '../data/DataContext.jsx';
import { distanceKm } from '../lib/places.js';
import './sesoigner.css';

// Se soigner V5 (Figma W04 desktop, M04 mobile) : vraies données FINESS
// (pharmacies, centres et maisons de santé de Toulouse), horaires « à vérifier »
// car la source ne les fournit pas, aucune note. Rappel d'urgence 15 / 112.

const TOULOUSE = { lon: 1.4442, lat: 43.6045 };
const NB_LIGNES = 8; // lieux de soin les plus proches du centre de la carte

export default function SeSoigner() {
  const { status, soins } = useData();
  const navigate = useNavigate();
  const [centre, setCentre] = useState(TOULOUSE);
  const [erreurCarte, setErreurCarte] = useState(null);

  const proches = useMemo(
    () =>
      [...soins]
        .map((l) => ({ l, d: distanceKm(centre.lon, centre.lat, l.lon, l.lat) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, NB_LIGNES)
        .map((x) => x.l),
    [soins, centre],
  );

  return (
    <div className="soigner">
      <div className="soigner__colonne">
        <img className="soigner__photo" src="/assets/v5/photos/se-soigner.jpg" alt="" />

        <div className="soigner__contenu">
          <h1 className="soigner__titre">Se soigner</h1>
          <p className="soigner__accroche">Une douleur qui dure mérite un avis, sans attendre que ça s’aggrave.</p>

          {status === 'loading' ? <p className="soigner__source">Chargement des lieux de soin…</p> : null}
          <ul className="soigner__liste">
            {proches.map((l) => (
              <li key={l.id}>
                <LigneLieu
                  lieu={l}
                  to={`/soin/${l.id}`}
                  icone="soin"
                  sousTitre={`${l.adresse} · Horaires : à vérifier`}
                />
              </li>
            ))}
          </ul>

          <p className="soigner__source seulement-desktop">
            Source : FINESS, data.gouv.fr (extraction du 04/05/2026). Pas de note. Rien n’est enregistré.
          </p>
          <p className="soigner__source soigner__source--mobile seulement-mobile">
            Source : FINESS, data.gouv.fr (04/05/2026). Rien n’est enregistré.
          </p>
        </div>
      </div>

      <div className="soigner__droite">
        <CarteBloc
          className="soigner__carte"
          label="Carte des lieux de soin"
          erreur={erreurCarte}
          onErreur={setErreurCarte}
          lieux={soins}
          onChoisir={(l) => navigate(`/soin/${l.id}`)}
          onDeplacement={setCentre}
        />
        <div className="givree soigner__urgence">
          <p className="givree__titre">Urgence</p>
          <p className="givree__texte">
            Appelle le <a href="tel:15">15</a> (Samu) ou le <a href="tel:112">112</a>.
          </p>
        </div>
      </div>

      {/* Mobile : bouton d'urgence fixé en bas (M04), appel direct */}
      <a href="tel:15" className="bouton bouton--contour soigner__appel">
        <Icone nom="telephone" />
        Urgence : 15 ou 112
      </a>
    </div>
  );
}
