import React from 'react'
import ReactDOM from 'react-dom/client'
import { ErrorBoundary } from './components/ui/ErrorBoundary'
import { ThemeProvider } from './context/ThemeContext'
import App from './App.jsx'
import './index.css'

console.debug('[DR-SCREENING] Entry point reached');

const rootElement = document.getElementById('root');

if (!rootElement) {
  console.error('[DR-SCREENING] CRITICAL: Root element #root not found in DOM');
  document.body.innerHTML = '<div style="background:#111;color:red;padding:2rem;font-family:sans-serif;"><h1>Critical Error</h1><p>The root container was not found. Please reload the page.</p></div>';
} else {
  try {
    const root = ReactDOM.createRoot(rootElement);
    
    root.render(
      <React.StrictMode>
        <ErrorBoundary>
          <ThemeProvider>
            <App />
          </ThemeProvider>
        </ErrorBoundary>
      </React.StrictMode>
    );
    
    console.debug('[DR-SCREENING] React bootstrap complete');
    document.title = "DR Screening Assistant | Active";
  } catch (err) {
    console.error('[DR-SCREENING] Bootstrap failed', err);
    document.body.innerHTML = `<div style="background:#111;color:red;padding:2rem;font-family:sans-serif;"><h1>Bootstrap Failed</h1><p>${err.message}</p></div>`;
  }
}
