import { describe, expect, it, vi } from 'vitest';
import {
    getFrontendMetricsSnapshot,
    installFrontendMetricsInstrumentation,
    recordHttpMetric, 
} from '../../src/observability/metrics.js';

describe('frontend observability metrics', () => {
    it('records HTTP request metrics', () => {
        recordHttpMetric({
            method: 'GET',
            url: '/api/products',
            status: 200,
            durationMs: 42,
        });

        const snapshot = getFrontendMetricsSnapshot();

        expect(snapshot.http.total).toBeGreaterThanOrEqual(1);
        expect(snapshot.http.success).toBeGreaterThanOrEqual(1);
        expect(snapshot.http.averageDurationMs).toBeGreaterThan(0);
    });

    it('installs fetch instrumentation once', () => {
        const originalFetch = globalThis.fetch;

        installFrontendMetricsInstrumentation();
        installFrontendMetricsInstrumentation();

        expect(globalThis.fetch).not.toBe(originalFetch);
    });
});
