import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Footer } from '../../../src/components/Footer/Footer.js';

vi.mock('../../../src/router/index.js', () => ({
    navigateTo: vi.fn(),
}));

describe('Footer Component', () => {
    beforeEach(() => {
        document.body.innerHTML = '<div id="footer-container"></div>';
    });

    afterEach(() => {
        document.body.innerHTML = '';
    });

    describe('Rendering', () => {
        it('should render footer in container', () => {
            Footer.render('#footer-container');

            const footer = document.querySelector('footer');
            expect(footer).toBeTruthy();
            expect(footer.classList.contains('footer-container')).toBe(true);
        });

        it('should display NeighborBuy branding', () => {
            Footer.render('#footer-container');

            const heading = document.querySelector('.footer-heading');
            expect(heading.textContent).toBe('NeighborBuy');
        });

        it('should render social media links', () => {
            Footer.render('#footer-container');

            const socialLinks = document.querySelectorAll('.footer-social-icon');
            expect(socialLinks.length).toBe(3);
        });

        it('should render quick links section', () => {
            Footer.render('#footer-container');

            const quickLinks = document.querySelectorAll('.footer-link');
            expect(quickLinks.length).toBeGreaterThan(0);
        });

        it('should render newsletter form', () => {
            Footer.render('#footer-container');

            const form = document.querySelector('.newsletter-form');
            const emailInput = form.querySelector('input[type="email"]');

            expect(form).toBeTruthy();
            expect(emailInput).toBeTruthy();
        });

        it('should display current year in copyright', () => {
            Footer.render('#footer-container');

            const currentYear = new Date().getFullYear();
            const copyright = document.querySelector('.footer-bottom-row p');

            expect(copyright.textContent).toContain(currentYear.toString());
        });

        it('should log error if container not found', () => {
            const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

            Footer.render('#non-existent-container');

            expect(consoleSpy).toHaveBeenCalledWith(
                expect.stringContaining('Container "#non-existent-container" not found')
            );

            consoleSpy.mockRestore();
        });
    });

    describe('Navigation', () => {
        it('should prevent default and navigate on footer link click', async () => {
            const { navigateTo } = await import('../../../src/router/index.js');

            Footer.render('#footer-container');

            const link = document.querySelector('a[href="#/about"]');
            const event = new MouseEvent('click', { bubbles: true, cancelable: true });

            link.dispatchEvent(event);

            expect(navigateTo).toHaveBeenCalledWith('#/about');
        });

        it('should handle bottom links navigation', async () => {
            const { navigateTo } = await import('../../../src/router/index.js');

            Footer.render('#footer-container');

            const sitemapLink = document.querySelector('a[href="#/sitemap"]');
            sitemapLink.click();

            expect(navigateTo).toHaveBeenCalledWith('#/sitemap');
        });
    });

    describe('Newsletter Form', () => {
        it('should handle newsletter subscription', () => {
            const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

            Footer.render('#footer-container');

            const form = document.querySelector('.newsletter-form');
            const emailInput = form.querySelector('input[type="email"]');

            emailInput.value = 'test@example.com';

            const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
            form.dispatchEvent(submitEvent);

            expect(alertSpy).toHaveBeenCalledWith(
                'Thank you for subscribing with: test@example.com'
            );

            alertSpy.mockRestore();
        });

        it('should reset form after submission', () => {
            const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

            Footer.render('#footer-container');

            const form = document.querySelector('.newsletter-form');
            const emailInput = form.querySelector('input[type="email"]');

            emailInput.value = 'test@example.com';
            form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

            expect(emailInput.value).toBe('');

            alertSpy.mockRestore();
        });

        it('should not submit if email is empty', () => {
            const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

            document.body.innerHTML = '<div id="footer-fresh"></div>';
            Footer.render('#footer-fresh');

            const form = document.querySelector('.newsletter-form');
            const emailInput = form.querySelector('input[type="email"]');

            expect(emailInput.value).toBe('');

            const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
            form.dispatchEvent(submitEvent);

            expect(alertSpy).not.toHaveBeenCalled();

            alertSpy.mockRestore();
        });
    });
});
