import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AuthService } from '../../src/services/AuthService.js';

vi.mock('../../src/utils/helpers.js', () => ({
    getApiUrl: vi.fn(() => 'http://localhost:3000/api'),
}));

describe('AuthService', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
        // eslint-disable-next-line no-undef
        global.fetch = vi.fn();
    });

    afterEach(() => {
        localStorage.clear();
    });

    describe('login', () => {
        it('should login successfully and store tokens', async () => {
            const mockResponse = {
                message: 'Login successful',
                token: {
                    // eslint-disable-next-line camelcase
                    access_token: 'test_access_token',
                    // eslint-disable-next-line camelcase
                    refresh_token: 'test_refresh_token',
                    // eslint-disable-next-line camelcase
                    expires_at: 1234567890,
                    user: {
                        id: 'user123',
                        email: 'test@example.com',
                        // eslint-disable-next-line camelcase
                        user_metadata: { role: 'buyer' },
                    },
                },
            };

            // eslint-disable-next-line no-undef
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse,
            });

            // eslint-disable-next-line no-undef
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse.token.user,
            });

            const result = await AuthService.login('test@example.com', 'password123');

            expect(result.accessToken).toBe('test_access_token');
            expect(localStorage.getItem('jwt_token')).toBe('test_access_token');
            expect(localStorage.getItem('refresh_token')).toBe('test_refresh_token');
        });

        it('should throw error on invalid credentials', async () => {
            // eslint-disable-next-line no-undef
            global.fetch.mockResolvedValueOnce({
                ok: false,
                json: async () => ({ message: 'Invalid credentials' }),
            });

            await expect(AuthService.login('test@example.com', 'wrong')).rejects.toThrow(
                'Invalid credentials'
            );
        });

        it('should handle network errors', async () => {
            // eslint-disable-next-line no-undef
            global.fetch.mockRejectedValueOnce(new Error('Network error'));

            await expect(AuthService.login('test@example.com', 'password')).rejects.toThrow();
        });
    });

    describe('logout', () => {
        it('should clear localStorage on logout', async () => {
            localStorage.setItem('jwt_token', 'test_token');
            localStorage.setItem('refresh_token', 'refresh_token');
            localStorage.setItem('user_data', JSON.stringify({ id: '123' }));

            // eslint-disable-next-line no-undef
            global.fetch.mockResolvedValueOnce({ ok: true });

            await AuthService.logout();

            expect(localStorage.getItem('jwt_token')).toBeNull();
            expect(localStorage.getItem('refresh_token')).toBeNull();
            expect(localStorage.getItem('user_data')).toBeNull();
        });

        it('should handle logout API errors gracefully', async () => {
            localStorage.setItem('jwt_token', 'test_token');
            // eslint-disable-next-line no-undef
            global.fetch.mockRejectedValueOnce(new Error('API error'));

            await expect(AuthService.logout()).resolves.not.toThrow();
            expect(localStorage.getItem('jwt_token')).toBeNull();
        });
    });

    describe('getCurrentUser', () => {
        it('should return user data from localStorage', () => {
            const userData = { id: '123', email: 'test@example.com' };
            localStorage.setItem('user_data', JSON.stringify(userData));

            const result = AuthService.getCurrentUser();

            expect(result).toEqual(userData);
        });

        it('should return null if no user data', () => {
            const result = AuthService.getCurrentUser();
            expect(result).toBeNull();
        });
    });

    describe('getCurrentUserId', () => {
        it('should extract user id correctly', () => {
            localStorage.setItem('user_data', JSON.stringify({ id: 'user123' }));

            const userId = AuthService.getCurrentUserId();

            expect(userId).toBe('user123');
        });

        it('should return null if no user', () => {
            const userId = AuthService.getCurrentUserId();
            expect(userId).toBeNull();
        });
    });

    describe('isAuthenticated', () => {
        it('should return true for valid token', () => {
            const futureTime = Math.floor(Date.now() / 1000) + 3600;
            localStorage.setItem('jwt_token', 'valid_token');
            localStorage.setItem('token_expires_at', futureTime.toString());

            expect(AuthService.isAuthenticated()).toBe(true);
        });

        it('should return false for expired token', () => {
            const pastTime = Math.floor(Date.now() / 1000) - 3600;
            localStorage.setItem('jwt_token', 'expired_token');
            localStorage.setItem('token_expires_at', pastTime.toString());

            expect(AuthService.isAuthenticated()).toBe(false);
        });

        it('should return false if no token', () => {
            expect(AuthService.isAuthenticated()).toBe(false);
        });
    });

    describe('getUserRole', () => {
        it('should return user role from metadata', () => {
            const userData = {
                id: '123',
                // eslint-disable-next-line camelcase
                user_metadata: { role: 'admin' },
            };
            localStorage.setItem('user_data', JSON.stringify(userData));

            const role = AuthService.getUserRole();

            expect(role).toBe('admin');
        });

        it('should return null if no role', () => {
            localStorage.setItem('user_data', JSON.stringify({ id: '123' }));

            const role = AuthService.getUserRole();

            expect(role).toBeNull();
        });
    });

    describe('isAdmin', () => {
        it('should return true for admin user', () => {
            const futureTime = Math.floor(Date.now() / 1000) + 3600;
            localStorage.setItem('jwt_token', 'token');
            localStorage.setItem('token_expires_at', futureTime.toString());
            localStorage.setItem(
                'user_data',
                JSON.stringify({
                    id: '123',
                    // eslint-disable-next-line camelcase
                    user_metadata: { role: 'admin' },
                })
            );

            expect(AuthService.isAdmin()).toBe(true);
        });

        it('should return false for non-admin user', () => {
            const futureTime = Math.floor(Date.now() / 1000) + 3600;
            localStorage.setItem('jwt_token', 'token');
            localStorage.setItem('token_expires_at', futureTime.toString());
            localStorage.setItem(
                'user_data',
                JSON.stringify({
                    id: '123',
                    // eslint-disable-next-line camelcase
                    user_metadata: { role: 'buyer' },
                })
            );

            expect(AuthService.isAdmin()).toBe(false);
        });
    });

    describe('isSeller', () => {
        it('should return true for seller user', () => {
            const futureTime = Math.floor(Date.now() / 1000) + 3600;
            localStorage.setItem('jwt_token', 'token');
            localStorage.setItem('token_expires_at', futureTime.toString());
            localStorage.setItem(
                'user_data',
                JSON.stringify({
                    id: '123',
                    // eslint-disable-next-line camelcase
                    user_metadata: { role: 'seller' },
                })
            );

            expect(AuthService.isSeller()).toBe(true);
        });
    });

    describe('isBuyer', () => {
        it('should return true for buyer user', () => {
            const futureTime = Math.floor(Date.now() / 1000) + 3600;
            localStorage.setItem('jwt_token', 'token');
            localStorage.setItem('token_expires_at', futureTime.toString());
            localStorage.setItem(
                'user_data',
                JSON.stringify({
                    id: '123',
                    // eslint-disable-next-line camelcase
                    user_metadata: { role: 'buyer' },
                })
            );

            expect(AuthService.isBuyer()).toBe(true);
        });
    });

    describe('updateUserData', () => {
        it('should merge and update user data', () => {
            const currentUser = { id: '123', email: 'old@example.com' };
            localStorage.setItem('user_data', JSON.stringify(currentUser));

            const updated = AuthService.updateUserData({ email: 'new@example.com', name: 'John' });

            expect(updated.email).toBe('new@example.com');
            expect(updated.name).toBe('John');
            expect(updated.id).toBe('123');
        });

        it('should return null if no current user', () => {
            const result = AuthService.updateUserData({ email: 'test@example.com' });
            expect(result).toBeNull();
        });
    });

    describe('getAccessToken', () => {
        it('should return token if authenticated', () => {
            const futureTime = Math.floor(Date.now() / 1000) + 3600;
            localStorage.setItem('jwt_token', 'test_token');
            localStorage.setItem('token_expires_at', futureTime.toString());

            const token = AuthService.getAccessToken();

            expect(token).toBe('test_token');
        });

        it('should return null if not authenticated', () => {
            const token = AuthService.getAccessToken();
            expect(token).toBeNull();
        });
    });
});
