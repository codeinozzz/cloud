import { describe, it, expect, beforeEach, vi } from 'vitest';
import '../../../src/components/Tooltip/Tootip.js';

describe('CustomTooltip Component', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    describe('Rendering', () => {
        it('should render tooltip with default position', () => {
            const tooltip = document.createElement('custom-tooltip');
            tooltip.setAttribute('text', 'Tooltip text');
            document.body.appendChild(tooltip);

            const tooltipText = tooltip.shadowRoot.querySelector('.tooltiptext');
            expect(tooltipText).toBeTruthy();
            expect(tooltipText.classList.contains('top')).toBe(true);
        });

        it('should render tooltip with custom text', () => {
            const tooltip = document.createElement('custom-tooltip');
            tooltip.setAttribute('text', 'Custom tooltip message');
            document.body.appendChild(tooltip);

            const tooltipText = tooltip.shadowRoot.querySelector('.tooltiptext');
            expect(tooltipText.textContent).toBe('Custom tooltip message');
        });

        it('should render tooltip with slot content', () => {
            const tooltip = document.createElement('custom-tooltip');
            tooltip.setAttribute('text', 'Tooltip');
            tooltip.innerHTML = '<button>Hover me</button>';
            document.body.appendChild(tooltip);

            const slot = tooltip.shadowRoot.querySelector('slot');
            expect(slot).toBeTruthy();
        });

        it('should render tooltip at bottom position', () => {
            const tooltip = document.createElement('custom-tooltip');
            tooltip.setAttribute('text', 'Bottom tooltip');
            tooltip.setAttribute('position', 'bottom');
            document.body.appendChild(tooltip);

            const tooltipText = tooltip.shadowRoot.querySelector('.tooltiptext');
            expect(tooltipText.classList.contains('bottom')).toBe(true);
        });

        it('should render tooltip at left position', () => {
            const tooltip = document.createElement('custom-tooltip');
            tooltip.setAttribute('text', 'Left tooltip');
            tooltip.setAttribute('position', 'left');
            document.body.appendChild(tooltip);

            const tooltipText = tooltip.shadowRoot.querySelector('.tooltiptext');
            expect(tooltipText.classList.contains('left')).toBe(true);
        });

        it('should render tooltip at right position', () => {
            const tooltip = document.createElement('custom-tooltip');
            tooltip.setAttribute('text', 'Right tooltip');
            tooltip.setAttribute('position', 'right');
            document.body.appendChild(tooltip);

            const tooltipText = tooltip.shadowRoot.querySelector('.tooltiptext');
            expect(tooltipText.classList.contains('right')).toBe(true);
        });
    });

    describe('Text Property', () => {
        it('should get text property', () => {
            const tooltip = document.createElement('custom-tooltip');
            tooltip.setAttribute('text', 'Test tooltip');
            document.body.appendChild(tooltip);

            expect(tooltip.text).toBe('Test tooltip');
        });

        it('should set text property', () => {
            const tooltip = document.createElement('custom-tooltip');
            document.body.appendChild(tooltip);

            tooltip.text = 'New tooltip text';

            expect(tooltip.text).toBe('New tooltip text');
            const tooltipText = tooltip.shadowRoot.querySelector('.tooltiptext');
            expect(tooltipText.textContent).toBe('New tooltip text');
        });
    });

    describe('Position Property', () => {
        it('should get position property', () => {
            const tooltip = document.createElement('custom-tooltip');
            tooltip.setAttribute('position', 'bottom');
            document.body.appendChild(tooltip);

            expect(tooltip.position).toBe('bottom');
        });

        it('should set position property', () => {
            const tooltip = document.createElement('custom-tooltip');
            document.body.appendChild(tooltip);

            tooltip.position = 'left';

            expect(tooltip.position).toBe('left');
            const tooltipText = tooltip.shadowRoot.querySelector('.tooltiptext');
            expect(tooltipText.classList.contains('left')).toBe(true);
        });
    });

    describe('Disabled Property', () => {
        it('should get disabled property', () => {
            const tooltip = document.createElement('custom-tooltip');
            tooltip.setAttribute('disabled', '');
            document.body.appendChild(tooltip);

            expect(tooltip.disabled).toBe(true);
        });

        it('should set disabled property to true', () => {
            const tooltip = document.createElement('custom-tooltip');
            document.body.appendChild(tooltip);

            tooltip.disabled = true;

            expect(tooltip.disabled).toBe(true);
            expect(tooltip.hasAttribute('disabled')).toBe(true);
        });

        it('should set disabled property to false', () => {
            const tooltip = document.createElement('custom-tooltip');
            tooltip.setAttribute('disabled', '');
            document.body.appendChild(tooltip);

            tooltip.disabled = false;

            expect(tooltip.disabled).toBe(false);
            expect(tooltip.hasAttribute('disabled')).toBe(false);
        });
    });

    describe('Attribute Changes', () => {
        it('should update when text attribute changes', async () => {
            const tooltip = document.createElement('custom-tooltip');
            tooltip.setAttribute('text', 'Original');
            document.body.appendChild(tooltip);

            tooltip.setAttribute('text', 'Updated');

            await vi.waitFor(() => {
                const tooltipText = tooltip.shadowRoot.querySelector('.tooltiptext');
                expect(tooltipText.textContent).toBe('Updated');
            });
        });

        it('should update when position attribute changes', async () => {
            const tooltip = document.createElement('custom-tooltip');
            tooltip.setAttribute('position', 'top');
            document.body.appendChild(tooltip);

            tooltip.setAttribute('position', 'bottom');

            await vi.waitFor(() => {
                const tooltipText = tooltip.shadowRoot.querySelector('.tooltiptext');
                expect(tooltipText.classList.contains('bottom')).toBe(true);
                expect(tooltipText.classList.contains('top')).toBe(false);
            });
        });

        it('should update when disabled attribute changes', async () => {
            const tooltip = document.createElement('custom-tooltip');
            document.body.appendChild(tooltip);

            expect(tooltip.disabled).toBe(false);

            tooltip.setAttribute('disabled', '');

            await vi.waitFor(() => {
                expect(tooltip.disabled).toBe(true);
            });
        });
    });

    describe('Multiple Positions', () => {
        it.each([
            ['top', 'top'],
            ['bottom', 'bottom'],
            ['left', 'left'],
            ['right', 'right'],
        ])('should render %s position with %s class', (position, expectedClass) => {
            const tooltip = document.createElement('custom-tooltip');
            tooltip.setAttribute('text', 'Test');
            tooltip.setAttribute('position', position);
            document.body.appendChild(tooltip);

            const tooltipText = tooltip.shadowRoot.querySelector('.tooltiptext');
            expect(tooltipText.classList.contains(expectedClass)).toBe(true);
        });
    });

    describe('Styling', () => {
        it('should have proper CSS loaded in shadow DOM', () => {
            const tooltip = document.createElement('custom-tooltip');
            tooltip.setAttribute('text', 'Test');
            document.body.appendChild(tooltip);

            const style = tooltip.shadowRoot.querySelector('style');
            expect(style).toBeTruthy();
            expect(style.textContent).toContain('.tooltiptext');
        });

        it('should have trigger button', () => {
            const tooltip = document.createElement('custom-tooltip');
            tooltip.setAttribute('text', 'Test');
            document.body.appendChild(tooltip);

            const trigger = tooltip.shadowRoot.querySelector('.tooltip-button-trigger');
            expect(trigger).toBeTruthy();
        });
    });
});
