import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { AuthProvider } from './components/AuthProvider';

const container = document.getElementById('root');

if (container) {
  // Check window to persist root across script re-executions in development
  if (!(window as any)._root) {
    (window as any)._root = createRoot(container);
  }
  
  (window as any)._root.render(
    <StrictMode>
      <AuthProvider>
        <App />
      </AuthProvider>
    </StrictMode>,
  );
}
