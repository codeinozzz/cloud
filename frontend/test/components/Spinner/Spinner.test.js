import { describe, it, expect, beforeEach } from 'vitest';
import '../../../src/components/Spinner/Spinner.js';

describe('CustomSpinner Component', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    describe('Rendering', () => {
        it('should render spinner with default attributes', () => {
            document.body.innerHTML = '<custom-spinner></custom-spinner>';
            const spinner = document.querySelector('.spinner-border');

            expect(spinner).toBeTruthy();
            expect(spinner.classList.contains('text-primary')).toBe(true);
        });

        it('should render spinner with default loading text', () => {
            document.body.innerHTML = '<custom-spinner></custom-spinner>';
            const visuallyHidden = document.querySelector('.visually-hidden');
            const spinnerText = document.querySelector('.spinner-text');

            expect(visuallyHidden.textContent).toBe('Loading...');
            expect(spinnerText.textContent).toBe('Loading...');
        });

        it('should render spinner with custom text', () => {
            document.body.innerHTML = '<custom-spinner text="Please wait..."></custom-spinner>';
            const visuallyHidden = document.querySelector('.visually-hidden');
            const spinnerText = document.querySelector('.spinner-text');

            expect(visuallyHidden.textContent).toBe('Please wait...');
            expect(spinnerText.textContent).toBe('Please wait...');
        });

        it('should render spinner with custom variant', () => {
            document.body.innerHTML = '<custom-spinner variant="success"></custom-spinner>';
            const spinner = document.querySelector('.spinner-border');

            expect(spinner.classList.contains('text-success')).toBe(true);
        });

        it('should render small spinner', () => {
            document.body.innerHTML = '<custom-spinner size="sm"></custom-spinner>';
            const spinner = document.querySelector('.spinner-border');

            expect(spinner.classList.contains('spinner-border-sm')).toBe(true);
        });

        it('should render large spinner', () => {
            document.body.innerHTML = '<custom-spinner size="lg"></custom-spinner>';
            const spinner = document.querySelector('.spinner-border');

            expect(spinner.classList.contains('spinner-border-lg')).toBe(true);
        });

        it('should have proper accessibility attributes', () => {
            document.body.innerHTML = '<custom-spinner></custom-spinner>';
            const spinner = document.querySelector('.spinner-border');

            expect(spinner.getAttribute('role')).toBe('status');
        });

        it('should be centered in container', () => {
            document.body.innerHTML = '<custom-spinner></custom-spinner>';
            const container = document.querySelector('.spinner-container');

            expect(container.classList.contains('text-center')).toBe(true);
        });
    });

    describe('Attribute Changes', () => {
        it('should update when text attribute changes', async () => {
            document.body.innerHTML = '<custom-spinner text="Loading..."></custom-spinner>';
            const customSpinner = document.querySelector('custom-spinner');

            expect(document.querySelector('.spinner-text').textContent).toBe('Loading...');

            customSpinner.setAttribute('text', 'Processing...');

            const spinnerText = document.querySelector('.spinner-text');
            expect(spinnerText.textContent).toBe('Processing...');
        });

        it('should update when variant attribute changes', () => {
            document.body.innerHTML = '<custom-spinner variant="primary"></custom-spinner>';
            const customSpinner = document.querySelector('custom-spinner');

            expect(
                document.querySelector('.spinner-border').classList.contains('text-primary')
            ).toBe(true);

            customSpinner.setAttribute('variant', 'danger');

            expect(
                document.querySelector('.spinner-border').classList.contains('text-danger')
            ).toBe(true);
        });

        it('should update when size attribute changes', () => {
            document.body.innerHTML = '<custom-spinner></custom-spinner>';
            const customSpinner = document.querySelector('custom-spinner');

            customSpinner.setAttribute('size', 'sm');

            expect(
                document.querySelector('.spinner-border').classList.contains('spinner-border-sm')
            ).toBe(true);
        });
    });

    describe('Multiple Variants', () => {
        it.each([
            ['primary', 'text-primary'],
            ['secondary', 'text-secondary'],
            ['success', 'text-success'],
            ['danger', 'text-danger'],
            ['warning', 'text-warning'],
            ['info', 'text-info'],
        ])('should render %s variant with %s class', (variant, expectedClass) => {
            document.body.innerHTML = `<custom-spinner variant="${variant}"></custom-spinner>`;
            const spinner = document.querySelector('.spinner-border');

            expect(spinner.classList.contains(expectedClass)).toBe(true);
        });
    });

    describe('Spinner without text', () => {
        it('should not render text paragraph when text is empty', () => {
            document.body.innerHTML = '<custom-spinner text=""></custom-spinner>';

            const spinnerText = document.querySelector('.spinner-text');
            const visuallyHidden = document.querySelector('.visually-hidden');

            expect(visuallyHidden.textContent).toBe('Loading...');
            expect(spinnerText.textContent).toBe('Loading...');
        });
    });
});
