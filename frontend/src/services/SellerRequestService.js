import { AuthService } from './AuthService.js';
import { getApiUrl } from '../utils/helpers.js';

export const SellerRequestService = {
    async createSellerRequest(message) {
        try {
            const API_BASE_URL = getApiUrl();
            const token = AuthService.getAccessToken();

            const response = await fetch(`${API_BASE_URL}/seller-requests`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ message }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Error creating seller request');
            }

            return await response.json();
        } catch (error) {
            console.error('Error creating seller request:', error);
            throw error;
        }
    },

    async getSellerRequests() {
        try {
            const API_BASE_URL = getApiUrl();
            const token = AuthService.getAccessToken();

            const response = await fetch(`${API_BASE_URL}/seller-requests`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-User-Id': AuthService.getCurrentUserId(),
                    'X-User-Role': AuthService.getUserRole(),
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Error fetching seller requests');
            }

            return await response.json();
        } catch (error) {
            console.error('Error fetching seller requests:', error);
            throw error;
        }
    },
};
