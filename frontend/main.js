import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import { initializeFrontendTracing } from './src/observability/tracing.js';
import {
    installStructuredConsoleLogging,
} from './src/observability/logger.js';
import {
    installFrontendMetricsInstrumentation,
} from './src/observability/metrics.js';

/**
 * This is the main entry point of the application.
 * Its only responsibility is to wait for the DOM to be ready
 * and then start the main application module.
 */
document.addEventListener('DOMContentLoaded', async () => {
    installStructuredConsoleLogging();

    try {
        await initializeFrontendTracing();
    } catch (error) {
        console.warn('Frontend tracing could not be initialized', error);
    }

    installFrontendMetricsInstrumentation();

    const { App } = await import('./src/App.js');
    App.init();
});
