import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import CarteBloc from '../components/CarteBloc.jsx';
import Icone from '../components/Icone.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import { useData } from '../data/DataContext.jsx';
import { LieuIntrouvable } from './FicheLieu.jsx';
import './fiche.css';

// Fiche lieu de soin V5 (Figma W10 desktop, M10 mobile), même modèle pour les
// pharmacies, centres et maisons de santé FINESS. Pas d'horaires dans la
// source : « à vérifier ». Pas de temps de trajet affiché, faute de position.

export default function FicheSoin() {
  const { id } = useParams();
  const { status, soins } = useData();
  const lieu = soins.find((s) => s.id === id);
  const [erreurCarte, setErreurCarte] = useState(null);
  useEntete({ retour: { to: '/se-soigner', label: 'Retour aux lieux de soin' } });

  if (status === 'loading') return <div className="route-loading">Chargement…</div>;
  if (!lieu) return <LieuIntrouvable />;

  return (
    <div className="fiche fiche--soin">
      <CarteBloc
        className="fiche__carte"
        label={`Carte : ${lieu.titre}`}
        erreur={erreurCarte}
        onErreur={setErreurCarte}
        lieux={[lieu]}
        selectionId={lieu.id}
        centre={{ lon: lieu.lon, lat: lieu.lat }}
        zoom={16}
      />

      <div className="fiche__feuille fiche__feuille--simple">
        <Link to="/se-soigner" className="bouton bouton--texte fiche__retour">
          <Icone nom="retour" />
          Retour aux lieux de soin
        </Link>

        <div className="fiche__titres">
          <h1 className="fiche__titre">{lieu.titre}</h1>
          <p className="fiche__sous-titre">{lieu.adresse}, Toulouse</p>
        </div>

        <div className="fiche__etiquettes">
          <span className="etiquette etiquette--vert">{lieu.type}</span>
        </div>

        <div className="givree">
          <p className="givree__titre">Horaires : à vérifier</p>
          <p className="givree__texte seulement-desktop">
            La source ne fournit pas les horaires. Vérifie sur place avant de te déplacer.
          </p>
          <p className="givree__texte seulement-mobile">La source ne fournit pas les horaires. Vérifie sur place.</p>
        </div>
        <div className="givree seulement-desktop">
          <p className="givree__titre">Une douleur qui dure mérite un avis, sans attendre que ça s’aggrave.</p>
        </div>

        <p className="fiche__source fiche__source--soin">Source : FINESS · data.gouv.fr · Licence Ouverte.</p>

        <div className="fiche__actions fiche__actions--soin">
          <Link to={`/soin/${lieu.id}/itineraire`} className="bouton bouton--primaire">
            <Icone nom="itineraire" />
            Y aller
          </Link>
          <a href="tel:15" className="bouton bouton--contour fiche__urgence">
            Urgence : 15 ou 112
          </a>
        </div>
      </div>
    </div>
  );
}
