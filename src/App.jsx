import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import FondTraits from './components/FondTraits.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import NotFound from './pages/NotFound.jsx';
import './styles/layout.css';

// Routes lourdes chargées à la demande (MapLibre, Chart.js) pour alléger la page
// d'accueil : la carte et les graphiques ne sont téléchargés que si on y va.
const Explorer = lazy(() => import('./pages/Explorer.jsx'));
const SeSoigner = lazy(() => import('./pages/SeSoigner.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Activities = lazy(() => import('./pages/Activities.jsx'));
const Informations = lazy(() => import('./pages/Informations.jsx'));
const FicheLieu = lazy(() => import('./pages/FicheLieu.jsx'));
const Itineraire = lazy(() => import('./pages/Itineraire.jsx'));
const FicheSoin = lazy(() => import('./pages/FicheSoin.jsx'));
const Confidentialite = lazy(() => import('./pages/Confidentialite.jsx'));
const CreditsPhotos = lazy(() => import('./pages/CreditsPhotos.jsx'));
const Parametres = lazy(() => import('./pages/Parametres.jsx'));
const ParametresCompte = lazy(() =>
  import('./pages/Parametres.jsx').then((m) => ({ default: m.ParametresCompte })),
);
const ParametresDonnees = lazy(() =>
  import('./pages/Parametres.jsx').then((m) => ({ default: m.ParametresDonnees })),
);
const Partenaire = lazy(() => import('./pages/Partenaire.jsx'));
const PartenaireCreer = lazy(() =>
  import('./pages/Partenaire.jsx').then((m) => ({ default: m.PartenaireCreer })),
);
const PartenaireEvenements = lazy(() =>
  import('./pages/Partenaire.jsx').then((m) => ({ default: m.PartenaireEvenements })),
);
const ParametresSupprimer = lazy(() =>
  import('./pages/Parametres.jsx').then((m) => ({ default: m.ParametresSupprimer })),
);

function Loading() {
  return <div className="route-loading">Chargement…</div>;
}

// À chaque changement de page on remonte en haut ; un lien avec ancre
// (ex. « Télécharger l'app » → /#application) descend jusqu'au bloc visé.
function useDefilementNavigation() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      // laisse le temps à la page (chargée à la demande) de s'afficher
      const id = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 60);
      return () => clearTimeout(id);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
}

export default function App() {
  const { pathname } = useLocation();
  useDefilementNavigation();

  return (
    <div className="app-shell">
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <Header />
      {pathname !== '/' ? <FondTraits /> : null}
      <main id="contenu" className="app-main">
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explorer" element={<Explorer />} />
            <Route path="/lieu/:id" element={<FicheLieu />} />
            <Route path="/lieu/:id/itineraire" element={<Itineraire />} />
            <Route path="/soin/:id" element={<FicheSoin />} />
            <Route path="/soin/:id/itineraire" element={<Itineraire />} />
            <Route path="/se-soigner" element={<SeSoigner />} />
            {/* Les crédits et sources sont regroupés dans Infos */}
            <Route path="/credits" element={<Navigate to="/infos#sources" replace />} />
            <Route path="/activites" element={<Activities />} />
            {/* Plus d'activités d'exemple : un ancien lien de détail mène à la liste */}
            <Route path="/activites/:id" element={<Navigate to="/activites" replace />} />
            <Route path="/donnees" element={<Dashboard />} />
            <Route path="/infos" element={<Informations />} />
            <Route path="/confidentialite" element={<Confidentialite />} />
            <Route path="/credits-photos" element={<CreditsPhotos />} />
            <Route path="/parametres" element={<Parametres />} />
            <Route path="/parametres/compte" element={<ParametresCompte />} />
            <Route path="/parametres/donnees" element={<ParametresDonnees />} />
            <Route path="/parametres/supprimer" element={<ParametresSupprimer />} />
            <Route path="/partenaire" element={<Partenaire />} />
            <Route path="/partenaire/creer" element={<PartenaireCreer />} />
            <Route path="/partenaire/evenements" element={<PartenaireEvenements />} />
            <Route path="/connexion" element={<Login />} />
            {/* Redirections depuis les anciens chemins V1 */}
            <Route path="/tableau-de-bord" element={<Navigate to="/donnees" replace />} />
            <Route path="/informations" element={<Navigate to="/infos" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
