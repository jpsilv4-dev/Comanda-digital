import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import { UserProvider } from './contexts/UserContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <UserProvider>
        <App />
        <Toaster position="top-right" toastOptions={{
          style: { background: '#1a1a1a', color: '#f5f0eb', border: '1px solid #2a2a2a' }
        }} />
      </UserProvider>
    </BrowserRouter>
  </React.StrictMode>
);
