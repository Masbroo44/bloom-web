import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './styles/tokens.css';
import './index.css';
import App from './App.jsx';
import { DataProvider } from './data/DataContext.jsx';
import { AuthProvider } from './auth/AuthContext.jsx';
import { InscriptionsProvider } from './activities/InscriptionsContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <DataProvider>
          <InscriptionsProvider>
            <App />
          </InscriptionsProvider>
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
