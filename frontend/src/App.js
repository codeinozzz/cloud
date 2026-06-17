import { router } from './router/index.js';
import { Header } from './components/Header/Header.js';
import { Footer } from './components/Footer/Footer.js';

/**
 * App is the main module that orchestrates the application's startup.
 */
export const App = {
    /**
     * Initializes the main layout (persistent components) and the router.
     */
    init: () => {
        document.body.classList.add('christmas-theme');
        Header.render('#main-header');
        router.init('#router-view');
        Footer.render('#main-footer');
    },
};
