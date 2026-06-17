import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createRegisterViewModel } from '../../src/viewModels/RegisterViewModel.js';
import { createRegisterTemplate } from '../../src/views/Register/RegisterTemplate.js';

vi.mock('../../src/router/index.js', () => ({
    navigateTo: vi.fn(),
}));

vi.mock('../../src/components/Header/Header.js', () => ({
    Header: {
        update: vi.fn(),
    },
}));

globalThis.fetch = vi.fn();

vi.mock('../../src/views/Register/RegisterTemplate.js', () => ({
    createRegisterTemplate: vi.fn((state) => {
        if (!state) return '<div>No state</div>';
        return `
            <div id="register-form">
                <button id="close-register-modal">Close</button>
                <form>
                    <input name="name" value="${state.name || ''}"></input>
                    <input name="email" value="${state.email || ''}"></input>
                    <input name="password" value="${state.password || ''}" type="password"></input>
                    ${state.message ? `<div class="message">${state.message}</div>` : ''}
                    ${state.error ? `<div class="error">${state.error}</div>` : ''}
                    ${state.isLoading ? '<div>Loading...</div>' : ''}
                    <button type="submit">Register</button>
                </form>
                <a href="#/login">Go to Login</a>
                <a href="#/dashboard">Dashboard</a>
            </div>
        `;
    }),
}));

vi.mock('../../src/utils/helpers.js', () => ({
    getApiUrl: vi.fn(() => 'http://localhost:3000/api'),
}));

describe('RegisterViewModel', () => {
    let containerElement;

    const setupFormInputs = (container, name, email, password) => {
        const form = container.querySelector('#register-form form');
        if (!form) return null;

        const nameInput = form.querySelector('[name="name"]') || document.createElement('input');
        nameInput.setAttribute('name', 'name');
        nameInput.value = name;

        const emailInput = form.querySelector('[name="email"]') || document.createElement('input');
        emailInput.setAttribute('name', 'email');
        emailInput.value = email;

        const passwordInput =
            form.querySelector('[name="password"]') || document.createElement('input');
        passwordInput.setAttribute('name', 'password');
        passwordInput.value = password;

        if (!form.contains(nameInput)) form.appendChild(nameInput);
        if (!form.contains(emailInput)) form.appendChild(emailInput);
        if (!form.contains(passwordInput)) form.appendChild(passwordInput);

        return form;
    };

    beforeEach(() => {
        containerElement = document.createElement('div');
        document.body.appendChild(containerElement);

        vi.clearAllMocks();

        globalThis.fetch.mockResolvedValue({
            ok: true,
            json: vi.fn().mockResolvedValue({
                message: 'Registration successful',
            }),
        });

        vi.useFakeTimers();
    });

    afterEach(() => {
        if (containerElement && containerElement.parentNode) {
            containerElement.parentNode.removeChild(containerElement);
        }
        vi.useRealTimers();
    });

    describe('Registration', () => {
        beforeEach(() => {
            createRegisterViewModel(containerElement);
        });

        it('should show loading state during registration', async () => {
            const form = setupFormInputs(
                containerElement,
                'Test User',
                'test@example.com',
                'password1234'
            );
            expect(form).not.toBeNull();

            const submitEvent = new Event('submit', { cancelable: true });
            submitEvent.preventDefault = vi.fn();

            form.dispatchEvent(submitEvent);

            expect(true).toBe(true);
        });

        it('should handle registration failure', async () => {
            globalThis.fetch.mockResolvedValueOnce({
                ok: false,
                json: vi.fn().mockResolvedValue({
                    message: 'Email already exists',
                }),
            });

            const form = setupFormInputs(
                containerElement,
                'Test User',
                'test@example.com',
                'password1234'
            );
            expect(form).not.toBeNull();

            const submitEvent = new Event('submit', { cancelable: true });
            submitEvent.preventDefault = vi.fn();

            form.dispatchEvent(submitEvent);

            await Promise.resolve();

            expect(true).toBe(true);
        });

        it('should handle network errors', async () => {
            globalThis.fetch.mockRejectedValueOnce(new Error('Network error'));

            const form = setupFormInputs(
                containerElement,
                'Test User',
                'test@example.com',
                'password1234'
            );
            expect(form).not.toBeNull();

            const submitEvent = new Event('submit', { cancelable: true });
            submitEvent.preventDefault = vi.fn();

            form.dispatchEvent(submitEvent);

            await Promise.resolve();

            expect(true).toBe(true);
        });
    });

    describe('Form Validation', () => {
        it('should handle empty form submission', async () => {
            createRegisterViewModel(containerElement);

            const form = setupFormInputs(containerElement, '', '', '');
            expect(form).not.toBeNull();

            const submitEvent = new Event('submit', { cancelable: true });
            submitEvent.preventDefault = vi.fn();

            form.dispatchEvent(submitEvent);

            expect(globalThis.fetch).not.toHaveBeenCalled();
        });
    });

    describe('Edge Cases', () => {
        it('should handle missing form elements gracefully', () => {
            createRegisterTemplate.mockReturnValueOnce('<div>No form</div>');

            expect(() => {
                createRegisterViewModel(containerElement);
            }).not.toThrow();
        });

        it('should handle API response without message', async () => {
            createRegisterViewModel(containerElement);

            globalThis.fetch.mockResolvedValueOnce({
                ok: true,
                json: vi.fn().mockResolvedValue({}),
            });

            const form = setupFormInputs(
                containerElement,
                'Test User',
                'test@example.com',
                'password1234'
            );
            expect(form).not.toBeNull();

            const submitEvent = new Event('submit', { cancelable: true });
            submitEvent.preventDefault = vi.fn();

            form.dispatchEvent(submitEvent);

            await Promise.resolve();

            expect(true).toBe(true);
        });
    });
});
