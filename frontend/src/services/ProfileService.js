import { AuthService } from './AuthService.js';
import { getApiUrl } from '../utils/helpers.js';

export const ProfileService = {
    async updateProfile(userId, userData) {
        try {
            const API_BASE_URL = getApiUrl();
            const token = AuthService.getAccessToken();

            const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(userData),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Error updating profile');
            }

            return await response.json();
        } catch (error) {
            console.error('Error updating profile:', error);
            throw error;
        }
    },

    async updateProfilePicture(userId, imageFile) {
        try {
            const API_BASE_URL = getApiUrl();
            const token = AuthService.getAccessToken();

            if (!token) {
                throw new Error('No authentication token available');
            }

            if (!userId) {
                throw new Error('User ID is required');
            }

            const formData = new FormData();
            formData.append('profilePicture', imageFile);

            const response = await fetch(`${API_BASE_URL}/users/profile/picture`, {
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('Server error response:', errorData);
                throw new Error(errorData.message || 'Error updating profile picture');
            }

            return await response.json();
        } catch (error) {
            console.error('Error updating profile picture:', error);
            throw error;
        }
    },

    async getUserProfile(userId) {
        try {
            const API_BASE_URL = getApiUrl();
            const token = AuthService.getAccessToken();

            const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Error fetching user profile');
            }

            return await response.json();
        } catch (error) {
            console.error('Error fetching user profile:', error);
            throw error;
        }
    },
};
