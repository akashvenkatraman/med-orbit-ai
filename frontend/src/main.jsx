import React from 'react'
import ReactDOM from 'react-dom/client'
import { ErrorBoundary } from './components/ui/ErrorBoundary'
import { ThemeProvider } from './context/ThemeContext'
import App from './App.jsx'
import './index.css'

/**
 * Top-level Boot Sequence
 */
console.debug('[DR-SCREENING] Entry point reachable');

const mountApp = () => {
    const rootElement = document.getElementById('root');
    const marker = document.getElementById('boot-marker');
    
    if (marker) marker.style.display = 'block'; // Visual feedback for loading

    if (!rootElement) {
        console.error('[DR-SCREENING] CRITICAL: Root element #root not found');
        document.body.innerHTML = `
            <div style="background:#111;color:red;padding:2rem;font-family:sans-serif;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;">
                <h1 style="font-size:2.5rem;margin-bottom:1rem;">CRITICAL ERROR</h1>
                <p style="font-size:1.2rem;">The project root container was not found in index.html.</p>
                <code style="background:#222;padding:0.5rem 1rem;border-radius:8px;margin-top:1rem;">document.getElementById('root') returned NULL</code>
            </div>
        `;
        return;
    }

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
        console.debug('[DR-SCREENING] React bootstrap initiated');
        document.title = "DR Screening Station | Active";
        if (marker) marker.style.display = 'none'; // Hide marker on success
    } catch (err) {
        console.error('[DR-SCREENING] Bootstrap failed', err);
        document.body.innerHTML = `
            <div style="background:#111;color:red;padding:2rem;font-family:sans-serif;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;">
                <h1 style="font-size:2.5rem;margin-bottom:1rem;">BOOTSTRAP FAILED</h1>
                <p style="font-size:1.2rem;max-width:600px;text-align:center;">React encountered a fatal error during the mount sequence. This is likely due to a syntax error or a missing module.</p>
                <div style="background:#222;padding:1rem;border-radius:12px;margin-top:2rem;width:100%;max-width:800px;overflow-x:auto;">
                    <code style="color:#ff6b6b;font-family:monospace;white-space:pre-wrap;">${err.stack || err.message}</code>
                </div>
                <button onclick="window.location.reload()" style="margin-top:2rem;padding:1rem 2rem;background:#3b82f6;color:white;border:none;border-radius:8px;font-weight:bold;cursor:pointer;">FORCE RELOAD</button>
            </div>
        `;
    }
};

// Initiate mount
mountApp();
