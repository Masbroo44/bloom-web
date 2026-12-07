import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { animate, useInView, useReducedMotion } from 'framer-motion';
import Apparition from '../components/Apparition.jsx';
import { COURBE, DUREES } from '../motion.js';
import { useData } from '../data/DataContext.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import './dashboard.css';
import BandeauPage from '../components/BandeauPage.jsx';
import { V5 } from '../lib/fichiers.js';

// Données de la ville V5 (Figma W21 desktop, M18 mobile). Les chiffres viennent
// de public/data/stats.json, calculé par le pipeline à partir des jeux ouverts
// de Toulouse. Les sources sont listées dans la page Infos.
// Graphiques en simples barres CSS.

// Libellés courts de Figma pour les familles d'équipements de la source.
const FAMILLES = {
  "Equipement d'activités de forme et de santé": 'Activités de forme et de santé',
  'Multisports/City-stades': 'Multisports / city-stades',
  'Terrain extérieur de petits jeux collectifs': 'Terrain extérieur de petits jeux',
};
const JOURS = { Lundi: 'Lun.', Mardi: 'Mar.', Mercredi: 'Mer.', Jeudi: 'Jeu.', Vendredi: 'Ven.', Samedi: 'Sam.', Dimanche: 'Dim.' };

const fmt = (n) => n.toLocaleString('fr-FR');

// Chiffre clé qui défile de 0 jusqu'à sa valeur quand il apparaît à l'écran
// (une seule fois). Animations réduites : la valeur s'affiche directement.
function Compteur({ valeur }) {
  const ref = useRef(null);
  const visible = useInView(ref, { once: true });
  const reduire = useReducedMotion();
  const [affiche, setAffiche] = useState(0);

  useEffect(() => {
    if (!visible || reduire) return undefined;
    const animation = animate(0, valeur, {
      duration: DUREES.compteur,
      ease: COURBE, // ralentit nettement sur la fin
      onUpdate: (v) => setAffiche(Math.round(v)),
    });
    return () => animation.stop();
  }, [visible, reduire, valeur]);

  return (
    <span ref={ref} aria-label={fmt(valeur)}>
      <span aria-hidden="true">{fmt(reduire ? valeur : affiche)}</span>
    </span>
  );
}
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

// Composant « Donnée · Barre horizontale »
function BarreHorizontale({ libelle, valeur, part, libelleMobile }) {
  return (
    <div className="barre-h">
      <p className="barre-h__ligne">
        <span className="barre-h__libelle">
          {libelleMobile ? (
            <>
              <span className="seulement-desktop">{libelle}</span>
              <span className="seulement-mobile">{libelleMobile}</span>
            </>
          ) : (
            libelle
          )}
        </span>
        <span className="barre-h__valeur">{valeur}</span>
      </p>
      <span className="barre-h__piste" aria-hidden="true">
        <span className="barre-h__barre" style={{ width: `${part * 100}%` }} />
      </span>
    </div>
  );
}

export default function Dashboard() {
  useEntete({ surPhoto: true, surPhotoDesktop: true, titre: 'Données de la ville', retour: { to: '/infos', label: 'Retour aux infos' } });
  const { status, stats } = useData();

  if (status !== 'ready' || !stats) {
    return (
      <div className="page donnees">
        <h1 className="donnees__titre">Données de la ville</h1>
        <p className="donnees__intro">{status === 'error' ? 'Données indisponibles.' : 'Chargement des données…'}</p>
      </div>
    );
  }

  const { totaux, acces_libre: libre, accessibilite_psh: psh } = stats;
  const familles = stats.equipements_par_famille;
  const verts = stats.verts_par_quartier;
  const marches = stats.marches_par_jour;
  const maxFamille = familles.values[0];
  const maxVert = verts.values[0];
  const maxMarche = Math.max(...marches.values);

  return (
    <>
      <BandeauPage photo={`${V5}/photos/position-refusee.webp`} largeur="1046" hauteur="1688" cadrage="50% 62%" voile="bleu" separateur="bleu">
        <h1 className="donnees__titre seulement-desktop">Données de la ville</h1>
        <p className="donnees__intro">
          Les données publiques de Toulouse qui font tourner BLOOM. Chaque chiffre vient d’un jeu ouvert, cité dans{' '}
          <Link to="/infos#sources">Infos</Link>.
        </p>
      </BandeauPage>
      <Apparition section className="page donnees bande-calme">
        <div className="donnees__chiffres">
          {[
            [totaux.bouger, 'équipements sportifs'],
            [totaux.souffler, 'espaces verts recensés'],
            [totaux.manger, 'marchés alimentaires'],
          ].map(([valeur, libelle], i) => (
            <Apparition key={libelle} rang={i} className="chiffre-cle">
              <p className="chiffre-cle__valeur">
                <Compteur valeur={valeur} />
              </p>
              <p className="chiffre-cle__libelle">{libelle}</p>
            </Apparition>
          ))}
        </div>

        <div className="donnees__grille">
          <Apparition as="section" rang={0} className="donnees__carte" aria-labelledby="titre-equipements">
            <h2 id="titre-equipements" className="donnees__carte-titre">
              Quels équipements sportifs ?
            </h2>
            <div className="donnees__barres">
              {familles.labels.slice(0, 5).map((l, i) => (
                <BarreHorizontale
                  key={l}
                  libelle={FAMILLES[l] ?? l}
                  valeur={fmt(familles.values[i])}
                  part={familles.values[i] / maxFamille}
                />
              ))}
            </div>
            <p className="donnees__note">
              Top 5 des familles sur {fmt(totaux.bouger)} équipements (un site peut en regrouper plusieurs).
            </p>
          </Apparition>

          <Apparition as="section" rang={1} className="donnees__carte donnees__carte--calme" aria-labelledby="titre-verts">
            <h2 id="titre-verts" className="donnees__carte-titre">
              Où respirer ?
            </h2>
            <div className="donnees__barres">
              {verts.labels.slice(0, 5).map((l, i) => (
                <BarreHorizontale
                  key={l}
                  libelle={`Secteur ${l}`}
                  valeur={fmt(verts.values[i])}
                  part={verts.values[i] / maxVert}
                />
              ))}
            </div>
            <p className="donnees__note">
              Espaces verts par quartier (codes de secteur), top 5 sur {fmt(totaux.souffler)}.
            </p>
          </Apparition>

          <Apparition as="section" rang={2} className="donnees__carte" aria-labelledby="titre-marches">
            <h2 id="titre-marches" className="donnees__carte-titre">
              Quel jour pour un marché ?
            </h2>
            <ul className="jours">
              {marches.labels.map((jour, i) => (
                <li key={jour} className="jour">
                  <span className="jour__colonne">
                    <span className="jour__valeur">{marches.values[i]}</span>
                    <span className="jour__barre" style={{ height: `${(marches.values[i] / maxMarche) * 100}%` }} />
                  </span>
                  <span className="jour__nom" aria-label={jour}>
                    {JOURS[jour]}
                  </span>
                </li>
              ))}
            </ul>
            <p className="donnees__note">
              {fmt(totaux.manger)} marchés alimentaires. Nombre de marchés tenus chaque jour de la semaine.
            </p>
          </Apparition>

          <Apparition as="section" rang={3} className="donnees__carte" aria-labelledby="titre-acces">
            <h2 id="titre-acces" className="donnees__carte-titre">
              Accès aux équipements
            </h2>
            <div className="acces">
              <p className="acces__pct">{pct(libre.libre, libre.total)} %</p>
              <BarreHorizontale
                libelle="En accès libre"
                valeur={`${fmt(libre.libre)} sur ${fmt(libre.total)}`}
                part={libre.libre / libre.total}
              />
              <p className="donnees__note">« Accès libre » est un champ de la source : ni gratuit, ni sans réservation.</p>
            </div>
            <div className="acces">
              <p className="acces__pct">{pct(psh.oui, psh.total)} %</p>
              <BarreHorizontale
                libelle="Signalés accessibles (mobilité réduite)"
                libelleMobile="Mobilité réduite"
                valeur={`${fmt(psh.oui)} sur ${fmt(psh.total)}`}
                part={psh.oui / psh.total}
              />
              <p className="donnees__note">
                Pour les autres, la source ne dit rien : ce n’est pas une inaccessibilité avérée.
              </p>
            </div>
          </Apparition>
        </div>
      </Apparition>
    </>
  );
}
