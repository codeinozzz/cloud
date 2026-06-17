import { afterEach, vi } from 'vitest';

vi.spyOn(console, 'error').mockImplementation(() => {});

afterEach(() => {
    document.body.innerHTML = '';
    document.head.innerHTML = '';
});

if (typeof globalThis.fetch === 'undefined') {
    globalThis.fetch = () =>
        Promise.resolve({
            ok: true,
            json: () => Promise.resolve({}),
            text: () => Promise.resolve(''),
        });
}
globalThis.alert = vi.fn();
globalThis.confirm = vi.fn();

globalThis.Chart = vi.fn().mockImplementation(() => ({
    destroy: vi.fn(),
}));
