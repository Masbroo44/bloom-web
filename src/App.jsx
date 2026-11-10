import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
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
const ActivityDetail = lazy(() => import('./pages/ActivityDetail.jsx'));
const Informations = lazy(() => import('./pages/Informations.jsx'));

function Loading() {
  return <div className="route-loading">Chargement…</div>;
}

export default function App() {
  const { pathname } = useLocation();
  // L'Explorer occupe tout l'écran (carte) : pas de pied de page, il a sa propre
  // entrée « Informations et crédits ».
  const showFooter =
    pathname !== '/explorer' &&
    pathname !== '/se-soigner' &&
    pathname !== '/credits' &&
    !pathname.startsWith('/lieu/');

  return (
    <div className="app-shell">
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <Header />
      <main id="contenu" className="app-main">
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explorer" element={<Explorer />} />
            <Route path="/lieu/:id" element={<Explorer />} />
            <Route path="/se-soigner" element={<SeSoigner />} />
            {/* Crédits (W26) = carte + fenêtre « Informations et crédits » ouverte */}
            <Route path="/credits" element={<Explorer />} />
            <Route path="/activites" element={<Activities />} />
            <Route path="/activites/:id" element={<ActivityDetail />} />
            {/* Routes V2 (le découpage V1 reste accessible via des redirections) */}
            <Route path="/donnees" element={<Dashboard />} />
            <Route path="/infos" element={<Informations />} />
            <Route path="/connexion" element={<Login />} />
            {/* Redirections depuis les anciens chemins V1 */}
            <Route path="/tableau-de-bord" element={<Navigate to="/donnees" replace />} />
            <Route path="/informations" element={<Navigate to="/infos" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      {showFooter && <Footer />}
    </div>
  );
}
