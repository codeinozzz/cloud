import React from 'react';
import ReactDOM from 'react-dom/client';
import { initializeFrontendTracing } from './observability/tracing.js';
import App from './App.jsx';

await initializeFrontendTracing();

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>,
);
