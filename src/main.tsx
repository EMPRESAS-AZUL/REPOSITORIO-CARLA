import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import App from './App';
import { SessionProvider } from './services/session';
import './styles/global.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <SessionProvider>
        <MotionConfig reducedMotion="user">
          <App />
        </MotionConfig>
      </SessionProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
