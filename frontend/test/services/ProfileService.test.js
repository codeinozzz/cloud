import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ProfileService } from '../../src/services/ProfileService.js';
import { AuthService } from '../../src/services/AuthService.js';

vi.mock('../../src/utils/helpers.js', () => ({
    getApiUrl: vi.fn(() => 'http://localhost:3000/api'),
}));

vi.mock('../../src/services/AuthService.js', () => ({
    AuthService: {
        getAccessToken: vi.fn(() => 'test_token'),
    },
}));

vi.spyOn(console, 'error').mockImplementation(() => {});

describe('ProfileService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        // eslint-disable-next-line no-undef
        global.fetch = vi.fn();
        AuthService.getAccessToken.mockReturnValue('test_token');
    });

    describe('updateProfile', () => {
        it('should update user profile successfully', async () => {
            const userData = { name: 'John Doe', email: 'john@example.com' };
            const mockResponse = { id: 'user123', ...userData };
            // eslint-disable-next-line no-undef
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse,
            });

            const result = await ProfileService.updateProfile('user123', userData);

            expect(result.name).toBe('John Doe');
            // eslint-disable-next-line no-undef
            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/users/user123'),
                expect.objectContaining({
                    method: 'PUT',
                    headers: expect.objectContaining({
                        'Content-Type': 'application/json',
                        Authorization: 'Bearer test_token',
                    }),
                    body: JSON.stringify(userData),
                })
            );
        });

        it('should handle update errors', async () => {
            // eslint-disable-next-line no-undef
            global.fetch.mockResolvedValueOnce({
                ok: false,
                json: async () => ({ message: 'Update failed' }),
            });

            await expect(ProfileService.updateProfile('user123', {})).rejects.toThrow(
                'Update failed'
            );

            expect(console.error).toHaveBeenCalledWith(
                'Error updating profile:',
                expect.any(Error)
            );
        });
    });

    describe('updateProfilePicture', () => {
        it('should upload profile picture successfully', async () => {
            const mockFile = new File(['image'], 'test.jpg', { type: 'image/jpeg' });
            const mockResponse = { profilePictureUrl: 'http://example.com/pic.jpg' };
            // eslint-disable-next-line no-undef
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse,
            });

            const result = await ProfileService.updateProfilePicture('user123', mockFile);

            expect(result.profilePictureUrl).toBe('http://example.com/pic.jpg');
            // eslint-disable-next-line no-undef
            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/users/profile/picture'),
                expect.objectContaining({
                    method: 'PATCH',
                    headers: expect.objectContaining({
                        Authorization: 'Bearer test_token',
                    }),
                })
            );
        });

        it('should throw error if no token available', async () => {
            AuthService.getAccessToken.mockReturnValue(null);

            await expect(
                ProfileService.updateProfilePicture('user123', new File([''], 'test.jpg'))
            ).rejects.toThrow('No authentication token available');

            expect(console.error).toHaveBeenCalledWith(
                'Error updating profile picture:',
                expect.any(Error)
            );
        });

        it('should throw error if no user ID provided', async () => {
            await expect(
                ProfileService.updateProfilePicture(null, new File([''], 'test.jpg'))
            ).rejects.toThrow('User ID is required');

            expect(console.error).toHaveBeenCalledWith(
                'Error updating profile picture:',
                expect.any(Error)
            );
        });
    });

    describe('getUserProfile', () => {
        it('should fetch user profile successfully', async () => {
            const mockProfile = { id: 'user123', name: 'John Doe', email: 'john@example.com' };
            // eslint-disable-next-line no-undef
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockProfile,
            });

            const result = await ProfileService.getUserProfile('user123');

            expect(result.id).toBe('user123');
            expect(result.name).toBe('John Doe');
            expect(result.email).toBe('john@example.com');
            // eslint-disable-next-line no-undef
            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/users/user123'),
                expect.objectContaining({
                    headers: expect.objectContaining({
                        Authorization: 'Bearer test_token',
                    }),
                })
            );
        });

        it('should handle fetch errors', async () => {
            // eslint-disable-next-line no-undef
            global.fetch.mockResolvedValueOnce({
                ok: false,
                json: async () => ({ message: 'User not found' }),
            });

            await expect(ProfileService.getUserProfile('user123')).rejects.toThrow(
                'User not found'
            );

            expect(console.error).toHaveBeenCalledWith(
                'Error fetching user profile:',
                expect.any(Error)
            );
        });

        it('should handle network errors', async () => {
            // eslint-disable-next-line no-undef
            global.fetch.mockRejectedValueOnce(new Error('Network error'));

            await expect(ProfileService.getUserProfile('user123')).rejects.toThrow('Network error');

            expect(console.error).toHaveBeenCalledWith(
                'Error fetching user profile:',
                expect.any(Error)
            );
        });
    });

    describe('error handling', () => {
        it('should propagate original error messages', async () => {
            // eslint-disable-next-line no-undef
            global.fetch.mockResolvedValueOnce({
                ok: false,
                json: async () => ({ message: 'Custom error message' }),
            });

            await expect(ProfileService.updateProfile('user123', {})).rejects.toThrow(
                'Custom error message'
            );
        });

        it('should use default error message when no custom message provided', async () => {
            // eslint-disable-next-line no-undef
            global.fetch.mockResolvedValueOnce({
                ok: false,
                json: async () => ({}),
            });

            await expect(ProfileService.updateProfile('user123', {})).rejects.toThrow(
                'Error updating profile'
            );
        });
    });
});
