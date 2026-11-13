import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
// Nunito auto-hébergée (paquet @fontsource, licence SIL OFL) : pas de Google Fonts.
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/500.css';
import '@fontsource/nunito/600.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import './styles/tokens-v2.css'; // anciens jetons, retirés quand toutes les pages seront en V5
import './styles/tokens.css';
import './index.css';
import App from './App.jsx';
import { DataProvider } from './data/DataContext.jsx';
import { AuthProvider } from './auth/AuthContext.jsx';
import { InscriptionsProvider } from './activities/InscriptionsContext.jsx';
import { EnteteProvider } from './components/EnteteContext.jsx';
import { appliquerAccessibilite, lirePreferences } from './lib/preferences.js';

// Réglages d'accessibilité mémorisés sur cet appareil (Paramètres et données).
appliquerAccessibilite(lirePreferences());

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <DataProvider>
          <InscriptionsProvider>
            <EnteteProvider>
              <App />
            </EnteteProvider>
          </InscriptionsProvider>
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
