import { frontendLogger } from './logger.js';

const state = {
    startedAt: Date.now(),
    http: {
        total: 0,
        success: 0,
        failed: 0,
        durationMs: 0,
        minDurationMs: Number.POSITIVE_INFINITY,
        maxDurationMs: 0,
    },
    memory: {
        usedJSHeapSize: null,
        totalJSHeapSize: null,
        jsHeapSizeLimit: null,
        deviceMemoryGB: null,
        cpuCores: null,
    },
    navigation: {},
};

let fetchInstrumented = false;
let memorySampler = null;

const getUrlPath = (input) => {
    try {
        if (typeof input === 'string') {
            return new URL(input, window.location.origin).pathname;
        }

        if (input instanceof Request) {
            return new URL(input.url, window.location.origin).pathname;
        }

        return new URL(String(input), window.location.origin).pathname;
    } catch {
        return String(input);
    }
};

const sampleBrowserMemory = () => {
    if (typeof performance === 'undefined' || !performance.memory) {
        return;
    }

    const { usedJSHeapSize, totalJSHeapSize, jsHeapSizeLimit } = performance.memory;

    state.memory.usedJSHeapSize = usedJSHeapSize;
    state.memory.totalJSHeapSize = totalJSHeapSize;
    state.memory.jsHeapSizeLimit = jsHeapSizeLimit;
    state.memory.deviceMemoryGB = navigator.deviceMemory || null;
    state.memory.cpuCores = navigator.hardwareConcurrency || null;
};

const sampleNavigation = () => {
    if (typeof performance === 'undefined') {
        return;
    }

    const [navigationEntry] = performance.getEntriesByType('navigation');

    if (!navigationEntry) {
        return;
    }

    state.navigation = {
        domContentLoadedMs: navigationEntry.domContentLoadedEventEnd,
        loadEventEndMs: navigationEntry.loadEventEnd,
        responseEndMs: navigationEntry.responseEnd,
        transferSize: navigationEntry.transferSize,
    };
};

export const recordHttpMetric = ({ method, url, status, durationMs, error = null }) => {
    state.http.total += 1;
    state.http.durationMs += durationMs;
    state.http.minDurationMs = Math.min(state.http.minDurationMs, durationMs);
    state.http.maxDurationMs = Math.max(state.http.maxDurationMs, durationMs);

    if (status >= 200 && status < 500) {
        state.http.success += 1;
    } else {
        state.http.failed += 1;
    }

    frontendLogger.http('frontend_http_request', {
        method,
        url,
        status,
        durationMs,
        error,
    });
};

export const getFrontendMetricsSnapshot = () => {
    const averageDurationMs = state.http.total > 0 ? state.http.durationMs / state.http.total : 0;

    return {
        uptimeMs: Date.now() - state.startedAt,
        http: {
            ...state.http,
            averageDurationMs,
            minDurationMs: state.http.total > 0 ? state.http.minDurationMs : 0,
        },
        memory: { ...state.memory },
        navigation: { ...state.navigation },
    };
};

const flushMetricsSnapshot = () => {
    sampleBrowserMemory();
    sampleNavigation();

    frontendLogger.info('frontend_metrics_snapshot', {
        snapshot: getFrontendMetricsSnapshot(),
    });
};

export const installFrontendMetricsInstrumentation = () => {
    if (typeof window === 'undefined') {
        return;
    }

    if (!fetchInstrumented && typeof window.fetch === 'function') {
        const originalFetch = window.fetch.bind(window);

        window.fetch = async (...args) => {
            const startedAt = performance.now();
            const request = args[0];
            const options = args[1] || {};
            const method =
                (typeof request === 'object' && request?.method) ||
                options.method ||
                'GET';
            const url = getUrlPath(request);

            try {
                const response = await originalFetch(...args);
                recordHttpMetric({
                    method,
                    url,
                    status: response.status,
                    durationMs: performance.now() - startedAt,
                });

                return response;
            } catch (error) {
                recordHttpMetric({
                    method,
                    url,
                    status: 0,
                    durationMs: performance.now() - startedAt,
                    error: error instanceof Error ? error.message : String(error),
                });

                throw error;
            }
        };

        fetchInstrumented = true;
    }

    if (!memorySampler) {
        flushMetricsSnapshot();
        memorySampler = window.setInterval(flushMetricsSnapshot, 60000);
    }
};
