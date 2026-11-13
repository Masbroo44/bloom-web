import { useData } from '../data/DataContext.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import './dashboard.css';

// Données de la ville V5 (Figma W21 desktop, M18 mobile). Les chiffres viennent
// de public/data/stats.json, calculé par le pipeline à partir des jeux ouverts
// de Toulouse (ils correspondent à ceux de la maquette). Les libellés, phrases
// et sources sont recopiés de Figma. Graphiques en simples barres CSS.

// Libellés courts de Figma pour les familles d'équipements de la source.
const FAMILLES = {
  "Equipement d'activités de forme et de santé": 'Activités de forme et de santé',
  'Multisports/City-stades': 'Multisports / city-stades',
  'Terrain extérieur de petits jeux collectifs': 'Terrain extérieur de petits jeux',
};
const JOURS = { Lundi: 'Lun.', Mardi: 'Mar.', Mercredi: 'Mer.', Jeudi: 'Jeu.', Vendredi: 'Ven.', Samedi: 'Sam.', Dimanche: 'Dim.' };

const fmt = (n) => n.toLocaleString('fr-FR');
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
  useEntete({ titre: 'Données de la ville', retour: { to: '/infos', label: 'Retour aux infos' } });
  const { status, stats } = useData();

  if (status !== 'ready' || !stats) {
    return (
      <div className="donnees">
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
    <div className="donnees">
      <header className="donnees__entete">
        <h1 className="donnees__titre seulement-desktop">Données de la ville</h1>
        <p className="donnees__intro">
          Les données publiques de Toulouse qui font tourner BLOOM. Chaque chiffre vient d’un jeu ouvert, cité en bas de
          page.
        </p>
      </header>

      <div className="donnees__chiffres">
        {[
          [totaux.bouger, 'équipements sportifs'],
          [totaux.souffler, 'espaces verts recensés'],
          [totaux.manger, 'marchés de quartier'],
        ].map(([valeur, libelle]) => (
          <div key={libelle} className="chiffre-cle">
            <p className="chiffre-cle__valeur">{fmt(valeur)}</p>
            <p className="chiffre-cle__libelle">{libelle}</p>
          </div>
        ))}
      </div>

      <div className="donnees__grille">
        <section className="donnees__carte" aria-labelledby="titre-equipements">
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
        </section>

        <section className="donnees__carte" aria-labelledby="titre-verts">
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
        </section>

        <section className="donnees__carte" aria-labelledby="titre-marches">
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
            {fmt(totaux.manger)} marchés. Nombre de marchés tenus chaque jour de la semaine.
          </p>
        </section>

        <section className="donnees__carte" aria-labelledby="titre-acces">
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
        </section>
      </div>

      <section className="donnees__sources" aria-labelledby="titre-sources">
        <h2 id="titre-sources" className="donnees__carte-titre">
          Sources
        </h2>
        <p>Installations sportives de la ville de Toulouse · Mairie de Toulouse · mise à jour 2026-11-04</p>
        <p>Espaces verts - Toulouse · mise à jour 2026-11-06</p>
        <p>Marchés couverts et de plein-vent - Toulouse · mise à jour 2026-11-06</p>
        <p>Implantation des modules communaux de fitness · mise à jour 2022-10-14</p>
        <p>
          Toutes récupérées le 2026-11-08 · Licence Ouverte v2.0 (Etalab), éditeur Mairie de Toulouse. 15 doublons avec
          le jeu « fitness » ont été retirés : 1 399 équipements au lieu de 1 414.
        </p>
      </section>
    </div>
  );
}
