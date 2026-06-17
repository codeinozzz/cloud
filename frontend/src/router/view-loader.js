import { showLoading } from '../utils/helpers.js';

const getComponentFromRoute = (routeConfig) => {
    const component = routeConfig.component || routeConfig.Component;

    if (!component) {
        throw new Error('Route configuration is missing a "component" property.');
    }
    return component;
};

const createErrorViewHTML = (error) => `
    <div class="error-view" style="padding: 3rem; text-align: center;">
        <div class="alert alert-danger" role="alert">
            <h2>Oops! Something went wrong.</h2>
            <p>${error.message}</p>
            <button class="btn btn-primary mt-3" onclick="window.location.hash='#/'">
                Go to Home
            </button>
        </div>
    </div>
`;

const executeCleanup = (cleanupFn) => {
    if (typeof cleanupFn === 'function') {
        try {
            cleanupFn();
        } catch (error) {
            console.error('Error during cleanup:', error);
        }
    }
};

const renderInContainer = (container, html, title) => {
    document.title = title || 'NeighborBuy';
    container.innerHTML = html;
    window.scrollTo(0, 0);
};

let currentViewCleanup = null;

export const loadView = async (routeConfig, containerSelector, params = {}) => {
    const container = document.querySelector(containerSelector);
    if (!container) {
        console.error(`View loader error: Container "${containerSelector}" not found.`);
        return;
    }

    showLoading(true);
    executeCleanup(currentViewCleanup);

    try {
        const viewComponent = getComponentFromRoute(routeConfig);

        if (typeof viewComponent.render !== 'function') {
            throw new Error('View component must have a render() method');
        }

        const html = await viewComponent.render(params);

        renderInContainer(container, html, routeConfig.title);

        if (typeof viewComponent.afterRender === 'function') {
            await viewComponent.afterRender(params);
        }

        currentViewCleanup = viewComponent.cleanup || null;
    } catch (error) {
        console.error('Error loading view:', error);
        const errorHtml = createErrorViewHTML(error);
        renderInContainer(container, errorHtml, 'Error');
    } finally {
        showLoading(false);
    }
};
