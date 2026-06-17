import { describe, it, expect, beforeEach, vi } from 'vitest';
import '../../../src/components/Card/Card.js';
import '../../../src/components/Button/Button.js';

describe('CustomCard Component', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    describe('Rendering', () => {
        it('should render empty card with no config', () => {
            const card = document.createElement('custom-card');
            document.body.appendChild(card);

            expect(card.innerHTML).toBe('');
        });

        it('should render card with title only', () => {
            const card = document.createElement('custom-card');
            card.config = { title: 'Test Card' };
            document.body.appendChild(card);

            const title = card.querySelector('.card-title');
            expect(title).toBeTruthy();
            expect(title.textContent).toBe('Test Card');
        });

        it('should render card with image', () => {
            const card = document.createElement('custom-card');
            card.config = {
                image: { src: '/test.jpg', alt: 'Test Image' },
                title: 'Card with Image',
            };
            document.body.appendChild(card);

            const img = card.querySelector('.card-img-top');
            expect(img).toBeTruthy();
            expect(img.getAttribute('src')).toBe('/test.jpg');
            expect(img.getAttribute('alt')).toBe('Test Image');
        });

        it('should render card with subtitle and body', () => {
            const card = document.createElement('custom-card');
            card.config = {
                title: 'Main Title',
                subtitle: 'Subtitle Text',
                body: 'Card body content',
            };
            document.body.appendChild(card);

            expect(card.querySelector('.card-subtitle').textContent).toBe('Subtitle Text');
            expect(card.querySelector('.card-text').textContent).toBe('Card body content');
        });

        it('should render card with action buttons', () => {
            const card = document.createElement('custom-card');
            card.config = {
                title: 'Card with Actions',
                actions: [
                    { text: 'View', variant: 'primary' },
                    { text: 'Delete', variant: 'danger' },
                ],
            };
            document.body.appendChild(card);

            const buttons = card.querySelectorAll('custom-button');
            expect(buttons.length).toBe(2);
            expect(buttons[0].getAttribute('text')).toBe('View');
            expect(buttons[1].getAttribute('text')).toBe('Delete');
        });
    });

    describe('Action Events', () => {
        it('should emit actionClicked event when button is clicked', () => {
            const handleAction = vi.fn();
            const card = document.createElement('custom-card');
            card.config = {
                title: 'Interactive Card',
                actions: [{ text: 'Click Me', variant: 'primary' }],
            };
            document.body.appendChild(card);

            card.addEventListener('actionClicked', handleAction);

            const button = card.querySelector('custom-button');
            button.click();

            expect(handleAction).toHaveBeenCalled();
            expect(handleAction.mock.calls[0][0].detail.index).toBe(0);
        });

        it('should pass correct action data in event', () => {
            const handleAction = vi.fn();
            const actionConfig = { text: 'Test Action', variant: 'success' };
            const card = document.createElement('custom-card');
            card.config = {
                title: 'Test',
                actions: [actionConfig],
            };
            document.body.appendChild(card);

            card.addEventListener('actionClicked', handleAction);
            card.querySelector('custom-button').click();

            const eventDetail = handleAction.mock.calls[0][0].detail;
            expect(eventDetail.action).toEqual(actionConfig);
        });
    });

    describe('Config Updates', () => {
        it('should update when config changes', () => {
            const card = document.createElement('custom-card');
            card.config = { title: 'Original' };
            document.body.appendChild(card);

            expect(card.querySelector('.card-title').textContent).toBe('Original');

            card.config = { title: 'Updated' };

            expect(card.querySelector('.card-title').textContent).toBe('Updated');
        });

        it('should get config property', () => {
            const card = document.createElement('custom-card');
            const config = { title: 'Test' };
            card.config = config;

            expect(card.config).toEqual(config);
        });
    });
});
