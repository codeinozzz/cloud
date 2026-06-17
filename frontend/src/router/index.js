import { ROUTES } from './routes.js';
import { loadView } from './view-loader.js';
//import { NotFoundView } from '../views/NotFoundView.js';
import { WorkingOn } from '../views/WorkingOn.js';

let mainContainerSelector;

function parseUrl(hash) {
    const fullPath = hash.slice(1) || '/';

    const queryIndex = fullPath.indexOf('?');
    const path = queryIndex === -1 ? fullPath : fullPath.substring(0, queryIndex);
    const queryString = queryIndex === -1 ? '' : fullPath.substring(queryIndex + 1);

    const queryParams = {};
    if (queryString) {
        const params = new URLSearchParams(queryString);
        params.forEach((value, key) => {
            queryParams[key] = value;
        });
    }

    return { path, queryParams };
}

function handleRouteChange() {
    if (!mainContainerSelector) {
        console.error("Router not initialized. Call router.init('#selector') first.");
        return;
    }

    const { path, queryParams } = parseUrl(window.location.hash);
    const pathSegments = path.split('/').filter(Boolean);

    let match = null;

    if (ROUTES[path]) {
        match = { route: ROUTES[path], params: { ...queryParams } };
    } else {
        for (const routePath in ROUTES) {
            const routeSegments = routePath.split('/').filter(Boolean);

            if (pathSegments.length !== routeSegments.length) {
                continue;
            }

            const params = { ...queryParams };
            const isMatch = routeSegments.every((segment, i) => {
                if (segment.startsWith(':')) {
                    const paramName = segment.slice(1);
                    params[paramName] = pathSegments[i];
                    return true;
                }
                return segment === pathSegments[i];
            });

            if (isMatch) {
                match = { route: ROUTES[routePath], params };
                break;
            }
        }
    }

    if (match) {
        const { route: routeConfig, params } = match;

        if (routeConfig.guard) {
            const redirectPath = routeConfig.guard();
            if (redirectPath) {
                window.location.hash = redirectPath;
                return;
            }
        }

        loadView(routeConfig, mainContainerSelector, params);
    } else {
        loadView({ component: WorkingOn, title: 'Page Not Found' }, mainContainerSelector);
    }
}

export function navigateTo(path) {
    if (path.startsWith('#')) {
        window.location.hash = path;
    } else {
        const normalizedPath = path.startsWith('/') ? path : `/${path}`;
        window.location.hash = `#${normalizedPath}`;
    }
}

export const router = {
    init: (containerSelector) => {
        mainContainerSelector = containerSelector;
        window.addEventListener('hashchange', handleRouteChange);
        window.addEventListener('load', handleRouteChange);
        handleRouteChange();
    },
};
