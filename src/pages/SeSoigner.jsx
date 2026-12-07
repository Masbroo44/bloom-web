import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Apparition from '../components/Apparition.jsx';
import CarteBloc from '../components/CarteBloc.jsx';
import LigneLieu from '../components/LigneLieu.jsx';
import Urgence from '../components/Urgence.jsx';
import { useData } from '../data/DataContext.jsx';
import { distanceKm } from '../lib/places.js';
import './sesoigner.css';
import { V5 } from '../lib/fichiers.js';
import BandeauPage from '../components/BandeauPage.jsx';
import { useEntete } from '../components/EnteteContext.jsx';

// Se soigner V5 (Figma W04 desktop, M04 mobile) : vraies données FINESS
// (pharmacies, centres et maisons de santé de Toulouse), horaires « à vérifier »
// car la source ne les fournit pas. La source est citée dans Infos.

const TOULOUSE = { lon: 1.4442, lat: 43.6045 };
const NB_LIGNES = 8; // lieux de soin les plus proches du centre de la carte

export default function SeSoigner() {
  // L'en-tête passe sur la photo du bandeau, comme sur l'accueil
  useEntete({ surPhoto: true, surPhotoDesktop: true });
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
    <>
      <BandeauPage photo={`${V5}/photos/se-soigner.webp`} largeur="1200" hauteur="1800" cadrage="50% 30%" voile="vert" separateur="vert">
        <h1 className="soigner__titre">Se soigner</h1>
        <p className="soigner__accroche">Une douleur qui dure mérite un avis, sans attendre que ça s’aggrave.</p>
      </BandeauPage>
      <Apparition section className="page soigner bande-calme bande-calme--vert">
        <div className="soigner__colonne">
          {status === 'loading' ? <p className="soigner__chargement">Chargement des lieux de soin…</p> : null}
          {/* La liste change quand la carte bouge : le fondu ne joue qu'une fois, sur le bloc */}
          <Apparition as="ul" className="soigner__liste">
            {proches.map((l) => (
              <li key={l.id}>
                <LigneLieu lieu={l} to={`/soin/${l.id}`} icone="soin" sousTitre={`${l.adresse} · Horaires : à vérifier`} />
              </li>
            ))}
          </Apparition>
        </div>

        {/* Colonne de droite : reste visible pendant qu'on fait défiler la liste */}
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
          <Urgence />
        </div>

        {/* Mobile : l'urgence reste accessible en bas de l'écran (M04) */}
        <Urgence className="soigner__urgence-mobile" />
      </Apparition>
    </>
  );
}
