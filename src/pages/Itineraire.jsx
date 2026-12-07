import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import CarteBloc from '../components/CarteBloc.jsx';
import Icone from '../components/Icone.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import { useData } from '../data/DataContext.jsx';
import { categoryOf } from '../lib/categories.js';
import { distanceKm } from '../lib/places.js';
import { LieuIntrouvable } from './FicheLieu.jsx';
import './fiche.css';

// Itinéraire à pied V5 (Figma W09 desktop, M09 mobile).
// Pas de moteur d'itinéraires : on trace une LIGNE DROITE entre le départ et le
// lieu, avec une durée marquée « (estimation) ». Le vrai trajet s'ouvre sur
// openstreetmap.org : le lien contient le lieu et le point de départ, qui sont
// donc transmis à OpenStreetMap quand on le touche (l'écran le dit). BLOOM
// n'enregistre ni le point de départ ni le trajet.

const VITESSE_KMH = 4.5; // marche tranquille (450 m ≈ 6 min, comme l'exemple Figma)

function estimation(depart, lieu) {
  const km = distanceKm(depart.lon, depart.lat, lieu.lon, lieu.lat);
  const minutes = Math.max(1, Math.round((km / VITESSE_KMH) * 60));
  const distance = km < 1 ? `${Math.round(km * 100) * 10} m` : `${km.toFixed(1).replace('.', ',')} km`;
  return { minutes, distance };
}

// Lien vers l'itinéraire piéton d'OpenStreetMap (ouvert dans un nouvel onglet).
function lienCartes(depart, texteDepart, lieu) {
  const params = new URLSearchParams({ engine: 'fossgis_osrm_foot', to: `${lieu.lat},${lieu.lon}` });
  if (depart) params.set('from', `${depart.lat},${depart.lon}`);
  else if (texteDepart.trim()) params.set('from', `${texteDepart.trim()}, Toulouse`);
  return `https://www.openstreetmap.org/directions?${params}`;
}

export default function Itineraire() {
  const { id } = useParams();
  const { status, places, soins } = useData();
  const lieu = [...places, ...soins].find((p) => p.id === id);
  const lienFiche = lieu?.cat === 'soin' ? `/soin/${id}` : `/lieu/${id}`;
  useEntete({ retour: { to: lienFiche, label: 'Retour à la fiche' }, titre: 'Itinéraire à pied' });

  const [depart, setDepart] = useState(null); // point touché sur la carte
  const [texteDepart, setTexteDepart] = useState('');
  const [erreurCarte, setErreurCarte] = useState(null);

  if (status === 'loading') return <div className="route-loading">Chargement…</div>;
  if (!lieu) return <LieuIntrouvable />;

  const est = depart ? estimation(depart, lieu) : null;
  const vers = `Vers ${lieu.titre}`;

  return (
    <div className="page itineraire">
      <div className="itineraire__contenu">
        <Link to={lienFiche} className="bouton bouton--texte fiche__retour">
          <Icone nom="retour" />
          Retour à la fiche
        </Link>

        <div className="fiche__titres">
          <h1 className="fiche__titre itineraire__titre">Itinéraire à pied</h1>
          <p className="fiche__sous-titre seulement-desktop">
            {vers}
            {est ? ` · environ ${est.minutes} min · ${est.distance} (estimation)` : ''}
          </p>
          <p className="fiche__titre seulement-mobile">{vers}</p>
          {est ? (
            <p className="fiche__sous-titre seulement-mobile">
              Environ {est.minutes} min · {est.distance} (estimation)
            </p>
          ) : null}
        </div>

        <div className="itineraire__trajet seulement-desktop">
          <div className="ligne">
            <span className="ligne__pastille">
              <Icone nom="itineraire" />
            </span>
            {/* Toute la zone (libellé + champ) donne le focus au champ */}
            <label className="ligne__textes" htmlFor="depart">
              <span className="ligne__titre">Départ</span>
              <input
                id="depart"
                className="itineraire__champ"
                placeholder="Saisis une adresse ou touche un point sur la carte"
                value={depart ? 'Point touché sur la carte' : texteDepart}
                onChange={(e) => {
                  setDepart(null);
                  setTexteDepart(e.target.value);
                }}
              />
            </label>
          </div>
          <div className="ligne">
            <span className="ligne__pastille">
              <Icone nom={categoryOf(lieu.cat)?.icone ?? 'bouger'} />
            </span>
            <span className="ligne__textes">
              <span className="ligne__titre">Arrivée</span>
              <span className="ligne__sous-titre">{[lieu.titre, lieu.adresse].filter(Boolean).join(' · ')}</span>
            </span>
          </div>
        </div>

        <div className="givree">
          <p className="givree__titre seulement-desktop">Sur le web, pas de suivi en temps réel</p>
          <p className="givree__texte seulement-desktop">
            L’itinéraire s’ouvre sur OpenStreetMap. Quand tu touches le lien, ton point de départ lui est
            transmis. BLOOM n’enregistre ni ton point de départ ni ton trajet.
          </p>
          <p className="givree__titre seulement-mobile">Pas de suivi en temps réel</p>
          <p className="givree__texte seulement-mobile">
            L’itinéraire s’ouvre sur OpenStreetMap. Quand tu touches le lien, ton point de départ lui est
            transmis. Rien n’est enregistré par BLOOM.
          </p>
        </div>

        <div className="fiche__actions itineraire__actions">
          <a
            href={lienCartes(depart, texteDepart, lieu)}
            target="_blank"
            rel="noopener noreferrer"
            className="bouton bouton--primaire"
          >
            <Icone nom="itineraire" />
            Ouvrir sur OpenStreetMap
            <span className="visually-hidden"> (nouvel onglet)</span>
          </a>
          <Link to={lienFiche} className="bouton bouton--contour">
            Retour à la fiche
          </Link>
        </div>
      </div>

      <CarteBloc
        className="itineraire__carte"
        label="Carte de l’itinéraire : touche un point pour choisir ton départ"
        erreur={erreurCarte}
        onErreur={setErreurCarte}
        lieux={[lieu]}
        selectionId={lieu.id}
        centre={{ lon: lieu.lon, lat: lieu.lat }}
        zoom={15}
        depart={depart}
        trace={depart ? [[depart.lon, depart.lat], [lieu.lon, lieu.lat]] : null}
        onClicCarte={setDepart}
      />
    </div>
  );
}
