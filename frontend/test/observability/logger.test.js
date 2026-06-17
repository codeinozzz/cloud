import { describe, expect, it, vi } from 'vitest';
import { frontendLogger, installStructuredConsoleLogging } from '../../src/observability/logger.js';

describe('frontend observability logger', () => {
    it('formats structured error logs as JSON', () => {
        const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

        frontendLogger.error('login_failed', { reason: 'invalid_credentials' });

        expect(spy).toHaveBeenCalledTimes(1);

        const [payload] = spy.mock.calls[0];
        const parsed = JSON.parse(payload);

        expect(parsed.level).toBe('error');
        expect(parsed.message).toBe('login_failed');
        expect(parsed.reason).toBe('invalid_credentials');

        spy.mockRestore();
    });

    it('wraps console methods in structured JSON', () => {
        const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});

        installStructuredConsoleLogging();
        console.warn('access denied', { route: '/admin' });

        expect(spy).toHaveBeenCalledTimes(1);

        const [payload] = spy.mock.calls[0];
        const parsed = JSON.parse(payload);

        expect(parsed.level).toBe('warn');
        expect(parsed.message).toBe('access denied');
        expect(parsed.args).toEqual([{ route: '/admin' }]);

        spy.mockRestore();
    });
});
