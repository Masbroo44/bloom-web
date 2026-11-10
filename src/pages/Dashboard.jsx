import { Link } from 'react-router-dom';
import { useData } from '../data/DataContext.jsx';
import ChartFigure from '../components/ChartFigure.jsx';
import './dashboard.css';

const BASE = import.meta.env.BASE_URL;

const C = {
  vert: '#549f71',
  vertFonce: '#125b4a',
  bleu: '#238485',
  bleuClair: '#62b8ba',
  vertClair: '#c1e4a0',
  gris: '#c7d6cc',
};

const noLegend = { plugins: { legend: { display: false } } };

export default function Dashboard() {
  const { status, stats, sources } = useData();

  if (status !== 'ready' || !stats) {
    return (
      <div className="dash">
        <h1 className="dash__title">Tableau de bord</h1>
        <p>{status === 'error' ? 'Données indisponibles.' : 'Chargement des données…'}</p>
      </div>
    );
  }

  const fmt = (n) => n.toLocaleString('fr-FR');
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

  return (
    <div className="dash">
      <header className="dash__head">
        <div className="dash__intro">
          <div className="dash__intro-text">
            <h1 className="dash__title">Tableau de bord</h1>
            <p className="dash__lead">
              Chaque visualisation s’appuie sur les <strong>données publiques</strong> de Toulouse.
              Pour chacune : une question concrète et une action possible.
            </p>
          </div>
          <div className="dash__intro-media">
            <img
              className="illus"
              src={`${BASE}assets/v2/illustrations/souffler-parc-etirements.webp`}
              alt="Personne qui s’étire au calme dans un parc arboré"
            />
          </div>
        </div>
        <div className="dash__totaux">
          <Stat value={fmt(stats.totaux.bouger)} label="équipements sportifs" to="/explorer?cat=bouger" />
          <Stat value={fmt(stats.totaux.souffler)} label="espaces verts recensés" to="/explorer?cat=souffler" />
          <Stat value={fmt(stats.totaux.manger)} label="marchés de quartier" to="/explorer?cat=manger" />
        </div>
      </header>

      <div className="dash__grid">
        {/* 1. Équipements par famille */}
        <ChartFigure
          question="Quels types d’équipements sportifs trouve-t-on dans la ville ?"
          caption={`${fmt(stats.sport_perimetre.equipements)} équipements. Un même site peut en regrouper plusieurs : la source ne fournit pas d’identifiant d’installation, donc le nombre de sites n’est pas certain (environ ${fmt(stats.sport_perimetre.noms_installations_distincts)} noms d’installations distincts). Top ${stats.equipements_par_famille.labels.length} des familles.`}
          action={<>Choisissez une discipline, puis <Link to="/explorer?cat=bouger">filtrez la carte</Link>.</>}
          type="bar"
          height={360}
          data={{
            labels: stats.equipements_par_famille.labels,
            datasets: [
              {
                label: 'Équipements',
                data: stats.equipements_par_famille.values,
                backgroundColor: C.bleu,
                borderRadius: 4,
              },
            ],
          }}
          options={{ indexAxis: 'y', ...noLegend }}
        />

        {/* 2. Accès libre vs réservé */}
        <ChartFigure
          question="Combien d’équipements sont en « accès libre » ?"
          caption={`${fmt(stats.acces_libre.libre)} en accès libre sur ${fmt(stats.acces_libre.total)} équipements renseignés (${pct(stats.acces_libre.libre, stats.acces_libre.total)} %). « Accès libre » est un champ de la source : cela ne veut dire ni gratuit, ni sans réservation.`}
          action={<>Sur la carte, catégorie Bouger, activez le filtre <Link to="/explorer?cat=bouger">« Accès libre »</Link>.</>}
          type="doughnut"
          data={{
            labels: ['Accès libre', 'Accès non libre'],
            datasets: [
              {
                data: [stats.acces_libre.libre, stats.acces_libre.reserve],
                backgroundColor: [C.vert, C.gris],
              },
            ],
          }}
          options={{ plugins: { legend: { position: 'bottom' } }, cutout: '58%' }}
        />

        {/* 3. Espaces verts par quartier */}
        <ChartFigure
          question="Où respirer ? Quels quartiers offrent le plus d’espaces verts ?"
          caption={`${fmt(stats.totaux.souffler)} espaces verts recensés. Top ${stats.verts_par_quartier.labels.length} des quartiers (codes de secteur de la ville).`}
          action={<>Cherchez votre quartier dans <Link to="/explorer?cat=souffler">la carte « Souffler »</Link>.</>}
          type="bar"
          height={320}
          data={{
            labels: stats.verts_par_quartier.labels.map((q) => `Secteur ${q}`),
            datasets: [
              {
                label: 'Espaces verts',
                data: stats.verts_par_quartier.values,
                backgroundColor: C.vert,
                borderRadius: 4,
              },
            ],
          }}
          options={{ indexAxis: 'y', ...noLegend }}
        />

        {/* 4. Marchés par jour */}
        <ChartFigure
          question="Quel jour trouver un marché près de chez soi ?"
          caption={`${fmt(stats.totaux.manger)} marchés. Nombre de marchés tenus chaque jour (jours réels issus de la source).`}
          action={<>Choisissez un jour dans <Link to="/explorer?cat=manger">la carte « Mieux manger »</Link>.</>}
          type="bar"
          height={280}
          data={{
            labels: stats.marches_par_jour.labels,
            datasets: [
              {
                label: 'Marchés',
                data: stats.marches_par_jour.values,
                backgroundColor: C.vertFonce,
                borderRadius: 4,
              },
            ],
          }}
          options={noLegend}
        />

        {/* 5. Accessibilité PSH */}
        <ChartFigure
          question="Combien d’équipements sportifs sont signalés accessibles (mobilité réduite) ?"
          caption={`Parmi les ${fmt(stats.accessibilite_psh.total)} équipements renseignés, ${fmt(stats.accessibilite_psh.oui)} sont signalés accessibles (${pct(stats.accessibilite_psh.oui, stats.accessibilite_psh.total)} %). Pour les autres, la source n’indique pas l’accessibilité — ce n’est pas la même chose qu’une inaccessibilité avérée.`}
          action="Un repère pour la ville : l’information d’accessibilité reste très partielle."
          type="doughnut"
          data={{
            labels: ['Accessible PMR', 'Non signalé accessible'],
            datasets: [
              {
                data: [stats.accessibilite_psh.oui, stats.accessibilite_psh.non],
                backgroundColor: [C.bleuClair, C.gris],
              },
            ],
          }}
          options={{ plugins: { legend: { position: 'bottom' } }, cutout: '58%' }}
        />
      </div>

      <section className="dash__sources">
        <h2>Sources des données</h2>
        <p>Données générées le {stats.generated_at}. Toutes sous Licence Ouverte v2.0 (Etalab), éditeur Mairie de Toulouse.</p>
        {stats.dedup ? (
          <p className="dash__dedup">
            Contrôle des doublons : le jeu « fitness » (2022) recoupant les installations
            sportives (2026), {stats.dedup.fitness_doublons_exclus} doublons ont été exclus et{' '}
            {stats.dedup.fitness_uniques_conserves} sites uniques conservés. L’entrée « Bouger »
            compte donc {fmt(stats.totaux.bouger)} équipements (et non 1 414).
          </p>
        ) : null}
        <ul>
          {sources.map((s) => (
            <li key={s.key}>
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.title}
              </a>{' '}
              — {fmt(s.records_geolocalises)} lieux · mise à jour source {s.modified?.slice(0, 10)} · récupéré le {s.retrieved}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Stat({ value, label, to }) {
  return (
    <Link className="dash-stat" to={to}>
      <span className="dash-stat__v">{value}</span>
      <span className="dash-stat__l">{label}</span>
    </Link>
  );
}
