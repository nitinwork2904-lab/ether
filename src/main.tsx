import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { AuthProvider } from './components/AuthProvider';

const container = document.getElementById('root');
if (container) {
  if (!(window as any)._reactRoot) {
    (window as any)._reactRoot = createRoot(container);
  }
  
  (window as any)._reactRoot.render(
    <StrictMode>
      <AuthProvider>
        <App />
      </AuthProvider>
    </StrictMode>,
  );
}
