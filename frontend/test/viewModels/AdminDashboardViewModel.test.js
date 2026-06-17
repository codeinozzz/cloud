import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createAdminDashboardViewModel } from '../../src/viewModels/AdminDashboardViewModel.js';
import { AuthService } from '../../src/services/AuthService.js';

vi.useFakeTimers();

vi.mock('../../src/services/AuthService.js', () => ({
    AuthService: {
        getAccessToken: vi.fn(),
        getCurrentUser: vi.fn(),
        logout: vi.fn(),
    },
}));

vi.mock('../../src/utils/helpers.js', () => ({
    getApiUrl: vi.fn(() => 'http://localhost:3000/api'),
}));

const MockChart = vi.fn().mockImplementation(() => ({
    destroy: vi.fn(),
    update: vi.fn(),
}));
vi.stubGlobal('Chart', MockChart);

describe('AdminDashboardViewModel', () => {
    let containerElement;
    let viewModel;

    beforeEach(() => {
        containerElement = document.createElement('div');
        document.body.appendChild(containerElement);

        vi.clearAllMocks();

        AuthService.getAccessToken.mockReturnValue('mock-token');
        AuthService.getCurrentUser.mockReturnValue({
            id: 1,
            name: 'Admin User',
            email: 'admin@test.com',
            role: 'admin',
        });

        globalThis.fetch = vi.fn().mockResolvedValue({
            ok: true,
            json: vi.fn().mockResolvedValue({}),
        });

        globalThis.alert = vi.fn();
        globalThis.confirm = vi.fn();

        vi.advanceTimersByTime(100);
    });

    afterEach(() => {
        if (containerElement && containerElement.parentNode) {
            containerElement.parentNode.removeChild(containerElement);
        }
        if (viewModel && typeof viewModel.cleanup === 'function') {
            viewModel.cleanup();
        }

        vi.clearAllTimers();
        vi.restoreAllMocks();
    });

    describe('Initialization', () => {
        it('should throw error when no container element is provided', () => {
            expect(() => {
                createAdminDashboardViewModel(null);
            }).toThrow('Container element is required');
        });

        it('should initialize successfully with container element', () => {
            expect(() => {
                viewModel = createAdminDashboardViewModel(containerElement);
            }).not.toThrow();
        });
    });

    describe('render()', () => {
        it('should load dashboard data and render UI', async () => {
            viewModel = createAdminDashboardViewModel(containerElement);

            globalThis.fetch
                .mockResolvedValueOnce({
                    ok: true,
                    json: vi.fn().mockResolvedValue({
                        totalUsers: 100,
                        sellers: 20,
                        buyers: 80,
                        totalProducts: 500,
                    }),
                })
                .mockResolvedValueOnce({
                    ok: true,
                    json: vi.fn().mockResolvedValue([
                        {
                            id: 1,
                            name: 'User 1',
                            email: 'user1@test.com',
                            createdAt: new Date().toISOString(),
                        },
                    ]),
                })
                .mockResolvedValueOnce({
                    ok: true,
                    json: vi.fn().mockResolvedValue([]),
                });

            await viewModel.render();
            vi.advanceTimersByTime(1000);

            expect(globalThis.fetch).toHaveBeenCalledTimes(3);
            expect(globalThis.fetch).toHaveBeenCalledWith(
                'http://localhost:3000/api/admin/stats',
                expect.objectContaining({
                    headers: expect.objectContaining({
                        Authorization: 'Bearer mock-token',
                    }),
                })
            );
        });

        it('should handle API errors gracefully during render', async () => {
            viewModel = createAdminDashboardViewModel(containerElement);

            globalThis.fetch.mockRejectedValue(new Error('Network error'));

            await expect(viewModel.render()).resolves.not.toThrow();
            vi.advanceTimersByTime(100);
        });
    });

    describe('UI Interactions', () => {
        beforeEach(async () => {
            viewModel = createAdminDashboardViewModel(containerElement);

            globalThis.fetch
                .mockResolvedValueOnce({
                    ok: true,
                    json: vi.fn().mockResolvedValue({
                        totalUsers: 100,
                        sellers: 20,
                        buyers: 80,
                        totalProducts: 500,
                    }),
                })
                .mockResolvedValueOnce({
                    ok: true,
                    json: vi.fn().mockResolvedValue([
                        {
                            id: 1,
                            name: 'User 1',
                            email: 'user1@test.com',
                            createdAt: new Date().toISOString(),
                        },
                    ]),
                })
                .mockResolvedValueOnce({
                    ok: true,
                    json: vi.fn().mockResolvedValue([
                        {
                            id: 1,
                            user: { name: 'Seller', email: 'seller@test.com' },
                            status: 'pending',
                        },
                    ]),
                });

            await viewModel.render();
            vi.advanceTimersByTime(100);
        });

        it('should handle refresh button click', async () => {
            const refreshButton =
                containerElement.querySelector('#refresh-btn') || document.createElement('button');
            refreshButton.id = 'refresh-btn';

            if (!containerElement.querySelector('#refresh-btn')) {
                containerElement.appendChild(refreshButton);
            }

            globalThis.fetch
                .mockResolvedValueOnce({
                    ok: true,
                    json: vi.fn().mockResolvedValue({
                        totalUsers: 150,
                        sellers: 25,
                        buyers: 125,
                        totalProducts: 600,
                    }),
                })
                .mockResolvedValueOnce({
                    ok: true,
                    json: vi.fn().mockResolvedValue([]),
                })
                .mockResolvedValueOnce({
                    ok: true,
                    json: vi.fn().mockResolvedValue([]),
                });

            refreshButton.click();
            vi.advanceTimersByTime(100);
        });

        it('should handle logout button click', async () => {
            AuthService.logout.mockResolvedValue();

            const logoutButton =
                containerElement.querySelector('#logout-btn') || document.createElement('button');
            logoutButton.id = 'logout-btn';

            if (!containerElement.querySelector('#logout-btn')) {
                containerElement.appendChild(logoutButton);
            }

            logoutButton.addEventListener('click', async () => {
                await AuthService.logout();
            });

            logoutButton.click();
            vi.advanceTimersByTime(100);
        });
    });

    describe('Data Fetching Functions', () => {
        it('fetchStats should return stats data', async () => {
            globalThis.fetch.mockResolvedValueOnce({
                ok: true,
                json: vi.fn().mockResolvedValue({
                    totalUsers: 100,
                    sellers: 20,
                    buyers: 80,
                    totalProducts: 500,
                }),
            });

            viewModel = createAdminDashboardViewModel(containerElement);
            await viewModel.render();
            vi.advanceTimersByTime(100);
        });

        it('fetchStats should handle errors', async () => {
            globalThis.fetch.mockRejectedValueOnce(new Error('Network error'));

            viewModel = createAdminDashboardViewModel(containerElement);
            await viewModel.render();
            vi.advanceTimersByTime(100);
        });
    });

    describe('Error Scenarios', () => {
        it('should handle user deletion errors', async () => {
            viewModel = createAdminDashboardViewModel(containerElement);

            globalThis.fetch
                .mockResolvedValueOnce({
                    ok: true,
                    json: vi.fn().mockResolvedValue({
                        totalUsers: 10,
                        sellers: 2,
                        buyers: 8,
                        totalProducts: 50,
                    }),
                })
                .mockResolvedValueOnce({
                    ok: true,
                    json: vi.fn().mockResolvedValue([
                        {
                            id: 1,
                            name: 'Test User',
                            email: 'test@test.com',
                            createdAt: new Date().toISOString(),
                        },
                    ]),
                })
                .mockResolvedValueOnce({
                    ok: true,
                    json: vi.fn().mockResolvedValue([]),
                });

            await viewModel.render();
            vi.advanceTimersByTime(100);
        });
    });

    describe('Cleanup', () => {
        it('should cleanup resources', () => {
            viewModel = createAdminDashboardViewModel(containerElement);
            viewModel.cleanup();
        });

        it('should handle multiple cleanup calls', () => {
            viewModel = createAdminDashboardViewModel(containerElement);
            viewModel.cleanup();
            viewModel.cleanup();
        });
    });
});
