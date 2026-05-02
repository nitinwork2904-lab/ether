import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { AuthProvider } from './components/AuthProvider';

const container = document.getElementById('root');

if (container) {
  if (!(window as any).__REACT_ROOT__) {
    (window as any).__REACT_ROOT__ = createRoot(container);
  }
  
  (window as any).__REACT_ROOT__.render(
    <StrictMode>
      <AuthProvider>
        <App />
      </AuthProvider>
    </StrictMode>
  );
}
