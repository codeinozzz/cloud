import { describe, it, expect, beforeEach, vi } from 'vitest';

import '../../../src/components/Button/Button.js';

describe('CustomButton Component', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    describe('Rendering', () => {
        it('should render with default attributes', () => {
            document.body.innerHTML = '<custom-button></custom-button>';
            const button = document.querySelector('button');

            expect(button).toBeTruthy();
            expect(button.textContent.trim()).toBe('Button');
            expect(button.className).toContain('btn-secondary');
        });

        it('should render with custom text', () => {
            document.body.innerHTML = '<custom-button text="Click me"></custom-button>';
            const button = document.querySelector('button');

            expect(button.textContent.trim()).toBe('Click me');
        });

        it('should render with primary variant', () => {
            document.body.innerHTML = '<custom-button variant="primary"></custom-button>';
            const button = document.querySelector('button');

            expect(button.className).toContain('btn-primary');
        });

        it('should render with secondary variant by default', () => {
            document.body.innerHTML = '<custom-button></custom-button>';
            const button = document.querySelector('button');

            expect(button.className).toContain('btn-secondary');
        });

        it('should have w-100 class', () => {
            document.body.innerHTML = '<custom-button></custom-button>';
            const button = document.querySelector('button');

            expect(button.className).toContain('w-100');
        });
    });

    describe('Disabled state', () => {
        it('should render as disabled when disabled attribute is present', () => {
            document.body.innerHTML = '<custom-button disabled></custom-button>';
            const button = document.querySelector('button');

            expect(button.disabled).toBe(true);
            expect(button.hasAttribute('disabled')).toBe(true);
        });

        it('should not be disabled by default', () => {
            document.body.innerHTML = '<custom-button></custom-button>';
            const button = document.querySelector('button');

            expect(button.disabled).toBe(false);
        });

        it('should prevent click events when disabled', () => {
            const handleClick = vi.fn();

            document.body.innerHTML =
                '<custom-button disabled text="Disabled Button"></custom-button>';
            const customButton = document.querySelector('custom-button');

            customButton.addEventListener('click', handleClick);

            const clickEvent = new MouseEvent('click', {
                bubbles: true,
                cancelable: true,
            });

            customButton.dispatchEvent(clickEvent);

            expect(handleClick).not.toHaveBeenCalled();
        });
    });

    describe('Attribute changes', () => {
        it('should update text when text attribute changes', async () => {
            document.body.innerHTML = '<custom-button text="Initial"></custom-button>';
            const customButton = document.querySelector('custom-button');

            expect(customButton.querySelector('button').textContent.trim()).toBe('Initial');

            customButton.setAttribute('text', 'Updated');

            await vi.waitFor(() => {
                expect(customButton.querySelector('button').textContent.trim()).toBe('Updated');
            });
        });

        it('should update variant when variant attribute changes', async () => {
            document.body.innerHTML = '<custom-button variant="primary"></custom-button>';
            const customButton = document.querySelector('custom-button');

            expect(customButton.querySelector('button').className).toContain('btn-primary');

            customButton.setAttribute('variant', 'secondary');

            await vi.waitFor(() => {
                expect(customButton.querySelector('button').className).toContain('btn-secondary');
            });
        });

        it('should update disabled state when disabled attribute changes', async () => {
            document.body.innerHTML = '<custom-button></custom-button>';
            const customButton = document.querySelector('custom-button');
            const button = customButton.querySelector('button');

            expect(button.disabled).toBe(false);

            customButton.setAttribute('disabled', '');

            await vi.waitFor(() => {
                const updatedButton = customButton.querySelector('button');
                expect(updatedButton.disabled).toBe(true);
            });
        });
    });

    describe('Click behavior', () => {
        it('should allow click events when not disabled', () => {
            const handleClick = vi.fn();

            document.body.innerHTML = '<custom-button text="Enabled Button"></custom-button>';
            const customButton = document.querySelector('custom-button');

            customButton.addEventListener('click', handleClick);

            const clickEvent = new MouseEvent('click', {
                bubbles: true,
                cancelable: true,
            });

            customButton.dispatchEvent(clickEvent);

            expect(handleClick).toHaveBeenCalledOnce();
        });
    });

    describe('Lifecycle', () => {
        it('should properly connect and disconnect', () => {
            const customButton = document.createElement('custom-button');
            document.body.appendChild(customButton);

            expect(customButton.isConnected).toBe(true);
            expect(customButton.querySelector('button')).toBeTruthy();

            customButton.remove();

            expect(customButton.isConnected).toBe(false);
        });
    });

    describe('Multiple variants', () => {
        it.each([
            ['primary', 'btn-primary'],
            ['secondary', 'btn-secondary'],
            ['success', 'btn-success'],
            ['danger', 'btn-danger'],
        ])('should render %s variant with %s class', (variant, expectedClass) => {
            document.body.innerHTML = `<custom-button variant="${variant}"></custom-button>`;
            const button = document.querySelector('button');

            expect(button.className).toContain(expectedClass);
        });
    });
});
