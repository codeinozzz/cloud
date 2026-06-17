import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { Header } from '../../../src/components/Header/Header.js';

vi.mock('../../../src/router/index.js', () => ({
    navigateTo: vi.fn(),
}));

vi.mock('../../../src/services/AuthService.js', () => ({
    AuthService: {
        isAuthenticated: vi.fn(() => false),
        getCurrentUser: vi.fn(() => null),
        getUserRole: vi.fn(() => null),
        logout: vi.fn(() => Promise.resolve()),
        getAccessToken: vi.fn(() => null),
    },
}));
// eslint-disable-next-line no-undef
global.fetch = vi.fn();

vi.mock('bootstrap', () => ({
    Dropdown: {
        getOrCreateInstance: vi.fn(() => ({
            show: vi.fn(),
            hide: vi.fn(),
        })),
    },
}));

describe('Header Component', () => {
    let AuthService;

    beforeEach(async () => {
        document.body.innerHTML = '<div id="main-header"></div>';
        vi.clearAllMocks();
        // eslint-disable-next-line no-undef
        global.fetch.mockReset();
        AuthService = (await import('../../../src/services/AuthService.js')).AuthService;
        // eslint-disable-next-line no-undef
        global.fetch.mockResolvedValue({
            ok: true,
            json: async () => [],
        });
    });

    afterEach(() => {
        vi.clearAllTimers();
    });

    describe('Rendering', () => {
        it('should render header with logo', async () => {
            AuthService.isAuthenticated.mockReturnValue(false);

            await Header.render('#main-header');

            const logo = document.querySelector('.navbar-brand img');
            expect(logo).toBeTruthy();
            expect(logo.getAttribute('src')).toBe('/images/neighborBuyLogo.png');
        });

        it('should render navigation links', async () => {
            AuthService.isAuthenticated.mockReturnValue(false);

            await Header.render('#main-header');

            const navLinks = document.querySelectorAll('.nav-link');
            expect(navLinks.length).toBeGreaterThan(0);

            const homeLink = Array.from(navLinks).find((link) => link.textContent === 'Home');
            expect(homeLink).toBeTruthy();
        });

        it('should render search input', async () => {
            AuthService.isAuthenticated.mockReturnValue(false);

            await Header.render('#main-header');

            const searchInput = document.querySelector('input[placeholder="Search products..."]');
            expect(searchInput).toBeTruthy();
        });
    });

    describe('Unauthenticated State', () => {
        it('should show Login and Sign Up buttons when not authenticated', async () => {
            AuthService.isAuthenticated.mockReturnValue(false);

            await Header.render('#main-header');

            const loginBtn = document.querySelector('a.btn-outline-primary');
            const signUpBtn = document.querySelector('a.btn-primary');

            expect(loginBtn).toBeTruthy();
            expect(loginBtn.textContent.trim()).toBe('Login');
            expect(signUpBtn).toBeTruthy();
            expect(signUpBtn.textContent.trim()).toBe('Sign Up');
        });
    });

    describe('Authenticated State', () => {
        beforeEach(() => {
            AuthService.isAuthenticated.mockReturnValue(true);
            AuthService.getCurrentUser.mockReturnValue({
                email: 'test@example.com',
                name: 'Test',
                lastName: 'User',
            });
            AuthService.getAccessToken.mockReturnValue('mock-token');
        });

        it('should show user email and logout button when authenticated', async () => {
            AuthService.getUserRole.mockReturnValue('buyer');
            await Header.render('#main-header');

            const userBtn = document.querySelector('.user-button');
            const logoutBtn = document.querySelector('.logout-button');

            expect(userBtn).toBeTruthy();
            expect(userBtn.textContent).toContain('Test');
            expect(logoutBtn).toBeTruthy();
            expect(logoutBtn.textContent).toContain('Logout');
        });

        it('should show Admin Dashboard link for admin users', async () => {
            AuthService.getUserRole.mockReturnValue('admin');
            await Header.render('#main-header');

            const adminLink = Array.from(document.querySelectorAll('.nav-link')).find(
                (link) => link.textContent.trim() === 'Admin'
            );

            expect(adminLink).toBeTruthy();
        });

        it('should show My Products link for seller users', async () => {
            AuthService.getUserRole.mockReturnValue('seller');

            await Header.render('#main-header');
            await new Promise((resolve) => setTimeout(resolve, 0));

            const sellerLink = Array.from(document.querySelectorAll('.nav-link')).find(
                (link) => link.textContent === 'My Products'
            );

            expect(sellerLink).toBeTruthy();
        });

        it('should show Profile link for authenticated users', async () => {
            AuthService.getUserRole.mockReturnValue('buyer');
            await Header.render('#main-header');

            const profileLink = document.querySelector('.user-button[href="#/profile"]');

            expect(profileLink).toBeTruthy();
        });
    });

    describe('Navigation', () => {
        it('should navigate when clicking internal links', async () => {
            const { navigateTo } = await import('../../../src/router/index.js');
            AuthService.isAuthenticated.mockReturnValue(false);

            await Header.render('#main-header');

            const homeLink = document.querySelector('a[href="#/"]');
            expect(homeLink).toBeTruthy();

            homeLink.click();

            expect(navigateTo).toHaveBeenCalledWith('#/');
        });
    });

    describe('Logout', () => {
        beforeEach(() => {
            AuthService.isAuthenticated.mockReturnValue(true);
            AuthService.getCurrentUser.mockReturnValue({ email: 'test@example.com' });
            AuthService.getUserRole.mockReturnValue('buyer');
            AuthService.getAccessToken.mockReturnValue('mock-token');
        });

        it('should call logout service and navigate to login', async () => {
            const { navigateTo } = await import('../../../src/router/index.js');

            AuthService.logout.mockResolvedValue();

            await Header.render('#main-header');
            await new Promise((resolve) => setTimeout(resolve, 0));

            const logoutBtn = document.querySelector('a[href="#/logout"]');
            expect(logoutBtn).toBeTruthy();

            await logoutBtn.click();

            await vi.waitFor(() => {
                expect(AuthService.logout).toHaveBeenCalled();
            });

            expect(navigateTo).toHaveBeenCalledWith('#/login');
        });

        it('should handle logout errors gracefully', async () => {
            const { navigateTo } = await import('../../../src/router/index.js');

            AuthService.logout.mockRejectedValue(new Error('Logout failed'));

            const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

            await Header.render('#main-header');
            await new Promise((resolve) => setTimeout(resolve, 0));

            const logoutBtn = document.querySelector('a[href="#/logout"]');
            expect(logoutBtn).toBeTruthy();

            await logoutBtn.click();

            await vi.waitFor(() => {
                expect(consoleSpy).toHaveBeenCalledWith('Logout error:', expect.any(Error));
            });

            expect(navigateTo).toHaveBeenCalledWith('#/login');

            consoleSpy.mockRestore();
        });
    });

    describe('Update Method', () => {
        it('should re-render header when update is called', async () => {
            const renderSpy = vi.spyOn(Header, 'render').mockResolvedValue();

            await Header.update();

            expect(renderSpy).toHaveBeenCalledWith('#main-header');

            renderSpy.mockRestore();
        });
    });

    describe('Categories Fetching', () => {
        it('should handle successful categories fetch', async () => {
            AuthService.isAuthenticated.mockReturnValue(false);
            AuthService.getAccessToken.mockReturnValue('mock-token');

            const mockCategories = [
                { name: 'Electronics', subCategories: ['Phones', 'Laptops'] },
                { name: 'Clothing', subCategories: [] },
            ];
            // eslint-disable-next-line no-undef
            global.fetch.mockResolvedValue({
                ok: true,
                json: async () => mockCategories,
            });

            await Header.render('#main-header');
            // eslint-disable-next-line no-undef
            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/categories'),
                expect.objectContaining({
                    method: 'GET',
                    headers: expect.objectContaining({
                        Authorization: 'Bearer mock-token',
                    }),
                })
            );
        });

        it('should handle categories fetch error', async () => {
            AuthService.isAuthenticated.mockReturnValue(false);
            AuthService.getAccessToken.mockReturnValue('mock-token');
            // eslint-disable-next-line no-undef
            global.fetch.mockRejectedValue(new Error('Network error'));

            const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

            await Header.render('#main-header');

            expect(consoleSpy).toHaveBeenCalledWith(
                'Error fetching categories:',
                expect.any(Error)
            );

            consoleSpy.mockRestore();
        });
    });
});
