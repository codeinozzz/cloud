import { describe, it, expect, beforeEach, vi } from 'vitest';
import '../../../src/components/ProgressIndicator/progressIndicator.js';

describe('ProgressIndicator Component', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    describe('Rendering', () => {
        it('should render progress bar with default values', () => {
            const progress = document.createElement('progress-indicator');
            document.body.appendChild(progress);

            const progressBar = progress.shadowRoot.querySelector('.progress-bar');
            expect(progressBar).toBeTruthy();
            expect(progressBar.style.width).toBe('0%');
        });

        it('should render progress bar with custom value', () => {
            const progress = document.createElement('progress-indicator');
            progress.setAttribute('value', '50');
            document.body.appendChild(progress);

            const progressBar = progress.shadowRoot.querySelector('.progress-bar');
            expect(progressBar.style.width).toBe('50%');
        });

        it('should render progress bar with custom max', () => {
            const progress = document.createElement('progress-indicator');
            progress.setAttribute('value', '25');
            progress.setAttribute('max', '50');
            document.body.appendChild(progress);

            const progressBar = progress.shadowRoot.querySelector('.progress-bar');
            expect(progressBar.style.width).toBe('50%');
        });

        it('should render progress bar with label', () => {
            const progress = document.createElement('progress-indicator');
            progress.setAttribute('label', 'Upload Progress');
            document.body.appendChild(progress);

            const label = progress.shadowRoot.querySelector('.progress-label');
            expect(label).toBeTruthy();
            expect(label.textContent).toContain('Upload Progress');
        });

        it('should show percentage when show-percentage attribute is present', () => {
            const progress = document.createElement('progress-indicator');
            progress.setAttribute('value', '75');
            progress.setAttribute('label', 'Progress');
            progress.setAttribute('show-percentage', '');
            document.body.appendChild(progress);

            const label = progress.shadowRoot.querySelector('.progress-label');
            expect(label.textContent).toContain('75%');
        });

        it('should render with custom variant', () => {
            const progress = document.createElement('progress-indicator');
            progress.setAttribute('variant', 'success');
            document.body.appendChild(progress);

            const progressBar = progress.shadowRoot.querySelector('.progress-bar');
            expect(progressBar.classList.contains('bg-success')).toBe(true);
        });

        it('should render with custom height', () => {
            const progress = document.createElement('progress-indicator');
            progress.setAttribute('height', '20px');
            document.body.appendChild(progress);

            const style = progress.shadowRoot.querySelector('style');
            expect(style.textContent).toContain('height: 20px');
        });
    });

    describe('Value Property', () => {
        it('should get value property', () => {
            const progress = document.createElement('progress-indicator');
            progress.setAttribute('value', '60');
            document.body.appendChild(progress);

            expect(progress.value).toBe(60);
        });

        it('should set value property', () => {
            const progress = document.createElement('progress-indicator');
            document.body.appendChild(progress);

            progress.value = 80;

            expect(progress.value).toBe(80);
            const progressBar = progress.shadowRoot.querySelector('.progress-bar');
            expect(progressBar.style.width).toBe('80%');
        });

        it('should clamp value to max', () => {
            const progress = document.createElement('progress-indicator');
            progress.setAttribute('max', '100');
            document.body.appendChild(progress);

            progress.value = 150;

            expect(progress.value).toBe(100);
        });

        it('should clamp value to minimum 0', () => {
            const progress = document.createElement('progress-indicator');
            document.body.appendChild(progress);

            progress.value = -10;

            expect(progress.value).toBe(0);
        });
    });

    describe('Max Property', () => {
        it('should get max property', () => {
            const progress = document.createElement('progress-indicator');
            progress.setAttribute('max', '200');
            document.body.appendChild(progress);

            expect(progress.max).toBe(200);
        });

        it('should set max property', () => {
            const progress = document.createElement('progress-indicator');
            document.body.appendChild(progress);

            progress.max = 150;

            expect(progress.max).toBe(150);
        });

        it('should not allow max below 1', () => {
            const progress = document.createElement('progress-indicator');
            document.body.appendChild(progress);

            progress.max = 0;

            expect(progress.max).toBe(1);
        });
    });

    describe('Methods', () => {
        it('should increment value', () => {
            const progress = document.createElement('progress-indicator');
            progress.setAttribute('value', '50');
            document.body.appendChild(progress);

            progress.increment(10);

            expect(progress.value).toBe(60);
        });

        it('should increment by 1 by default', () => {
            const progress = document.createElement('progress-indicator');
            progress.setAttribute('value', '50');
            document.body.appendChild(progress);

            progress.increment();

            expect(progress.value).toBe(51);
        });

        it('should not increment beyond max', () => {
            const progress = document.createElement('progress-indicator');
            progress.setAttribute('value', '95');
            progress.setAttribute('max', '100');
            document.body.appendChild(progress);

            progress.increment(10);

            expect(progress.value).toBe(100);
        });

        it('should decrement value', () => {
            const progress = document.createElement('progress-indicator');
            progress.setAttribute('value', '50');
            document.body.appendChild(progress);

            progress.decrement(10);

            expect(progress.value).toBe(40);
        });

        it('should decrement by 1 by default', () => {
            const progress = document.createElement('progress-indicator');
            progress.setAttribute('value', '50');
            document.body.appendChild(progress);

            progress.decrement();

            expect(progress.value).toBe(49);
        });

        it('should not decrement below 0', () => {
            const progress = document.createElement('progress-indicator');
            progress.setAttribute('value', '5');
            document.body.appendChild(progress);

            progress.decrement(10);

            expect(progress.value).toBe(0);
        });

        it('should reset value to 0', () => {
            const progress = document.createElement('progress-indicator');
            progress.setAttribute('value', '75');
            document.body.appendChild(progress);

            progress.reset();

            expect(progress.value).toBe(0);
        });
    });

    describe('Attribute Changes', () => {
        it('should update when value attribute changes', async () => {
            const progress = document.createElement('progress-indicator');
            progress.setAttribute('value', '30');
            document.body.appendChild(progress);

            progress.setAttribute('value', '70');

            await vi.waitFor(() => {
                const progressBar = progress.shadowRoot.querySelector('.progress-bar');
                expect(progressBar.style.width).toBe('70%');
            });
        });

        it('should update when label changes', async () => {
            const progress = document.createElement('progress-indicator');
            progress.setAttribute('label', 'Original');
            document.body.appendChild(progress);

            progress.setAttribute('label', 'Updated');

            await vi.waitFor(() => {
                const label = progress.shadowRoot.querySelector('.progress-label');
                expect(label.textContent).toContain('Updated');
            });
        });
    });

    describe('Multiple Variants', () => {
        it.each([
            ['primary', 'bg-primary'],
            ['success', 'bg-success'],
            ['info', 'bg-info'],
            ['warning', 'bg-warning'],
            ['danger', 'bg-danger'],
        ])('should render %s variant with %s class', (variant, expectedClass) => {
            const progress = document.createElement('progress-indicator');
            progress.setAttribute('variant', variant);
            document.body.appendChild(progress);

            const progressBar = progress.shadowRoot.querySelector('.progress-bar');
            expect(progressBar.classList.contains(expectedClass)).toBe(true);
        });
    });
});
