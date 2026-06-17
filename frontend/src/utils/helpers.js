export function showLoading(show) {
    const loadingElement = document.getElementById('loading-overlay');
    if (loadingElement) {
        loadingElement.style.display = show ? 'block' : 'none';
    }
}

export const getApiUrl = () => {
    if (window.__ENV__ && window.__ENV__.VITE_API_URL) {
        return window.__ENV__.VITE_API_URL;
    }

    const apiUrl = import.meta.env.VITE_API_URL;

    if (!apiUrl) {
        console.error('FATAL ERROR: VITE_API_URL is not defined in the .env file.');
        return 'http://localhost:3000/api';
    }

    return apiUrl;
};

export async function apiFetch(endpoint, options = {}) {
    const baseUrl = getApiUrl();
    const url = `${baseUrl}${endpoint}`;
    const headers = new Headers(options.headers || {});

    if (!headers.has('accept')) {
        headers.set('accept', 'application/json');
    }

    return fetch(url, {
        ...options,
        headers,
    });
}
