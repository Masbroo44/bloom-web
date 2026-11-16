import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import FondTraits from './components/FondTraits.jsx';
import { DISTANCES, DUREES, doux, fonduGlisse } from './motion.js';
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

// Un lien avec ancre (ex. « Télécharger l'app » → /#application) descend
// jusqu'au bloc visé, une fois la nouvelle page affichée.
function useDefilementAncre() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) return undefined;
    const id = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 400);
    return () => clearTimeout(id);
  }, [pathname, hash]);
}

// Réglage « Réduire les animations » (Paramètres) : relu à chaque changement.
function useReduireAnimations() {
  const lire = () => document.documentElement.classList.contains('reduire-animations');
  const [reduire, setReduire] = useState(lire);
  useEffect(() => {
    const surChangement = () => setReduire(lire());
    window.addEventListener('bloom:preferences', surChangement);
    return () => window.removeEventListener('bloom:preferences', surChangement);
  }, []);
  return reduire;
}

export default function App() {
  const location = useLocation();
  const reduire = useReduireAnimations();
  const systemeReduit = useReducedMotion(); // prefers-reduced-motion
  useDefilementAncre();

  // Transition entre pages : fondu lent + léger glissement vertical à l'arrivée.
  // La page qui part s'efface sans bouger. L'en-tête et le pied restent en place.
  const entree = fonduGlisse(DISTANCES.page, DUREES.pageEntree, 0, reduire || systemeReduit);

  return (
    // reducedMotion « user » : suit prefers-reduced-motion du système
    <MotionConfig reducedMotion={reduire ? 'always' : 'user'}>
      <div className="app-shell">
        <a className="skip-link" href="#contenu">
          Aller au contenu
        </a>
        <Header />
        {location.pathname !== '/' ? <FondTraits /> : null}
        <main id="contenu" className="app-main">
          {/* On remonte en haut une fois l'ancienne page effacée, sans saut visible */}
          <AnimatePresence mode="wait" onExitComplete={() => !location.hash && window.scrollTo(0, 0)}>
            <motion.div
              key={location.pathname}
              className="page-transition"
              initial={entree.initial}
              animate={entree.visible}
              exit={{ opacity: 0, transition: doux(DUREES.pageSortie) }}
            >
              <Suspense fallback={<Loading />}>
                <Routes location={location}>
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
            </motion.div>
          </AnimatePresence>
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
