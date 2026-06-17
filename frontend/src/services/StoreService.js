import { getApiUrl } from '../utils/helpers.js';

const API_BASE_URL = getApiUrl();

export const StoreService = {
    getAll: async () => {
        try {
            const url = `${API_BASE_URL}/stores`;
            const response = await fetch(url);
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `HTTP error! Status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('StoreService: Failed to fetch all stores.', error);
            throw error;
        }
    },

    /**
     * Fetches a single store by its ID from the backend API.
     * This endpoint is expected to be public.
     *
     * @param {string} id - The ID of the store to fetch.
     * @returns {Promise<object|null>} The store data, or null if the fetch fails.
     */
    getById: async (id) => {
        if (!id) {
            console.warn('StoreService: getById called without an ID.');
            return null;
        }

        try {
            const url = `${API_BASE_URL}/stores/${id}`;
            const response = await fetch(url);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `HTTP error! Status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error(`StoreService: Failed to fetch store with ID ${id}.`, error);
            return null;
        }
    },
};
