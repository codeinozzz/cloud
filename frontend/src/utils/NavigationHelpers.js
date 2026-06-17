/**
 * Navigation Helpers - Utilities for navigating with query parameters
 */

export const NavigationHelpers = {
    /**
     * Navigate to products page with optional filters
     *
     * @param {Object} filters - Filter parameters
     * @param {string} [filters.categoryId] - Category ID to filter by
     * @param {string} [filters.subCategoryId] - Subcategory ID to filter by
     * @param {string} [filters.search] - Search term
     * @param {number} [filters.minPrice] - Minimum price
     * @param {number} [filters.maxPrice] - Maximum price
     * @param {number} [filters.page] - Page number
     * @param {number} [filters.limit] - Items per page
     * @param {string} [filters.sortBy] - Sort field
     * @param {string} [filters.order] - Sort order (asc/desc)
     */
    goToProducts: (filters = {}) => {
        const params = new URLSearchParams();

        if (filters.categoryId) params.set('categoryId', filters.categoryId);
        if (filters.subCategoryId) params.set('subCategoryId', filters.subCategoryId);
        if (filters.search) params.set('search', filters.search);
        if (filters.minPrice) params.set('minPrice', filters.minPrice);
        if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
        if (filters.page && filters.page > 1) params.set('page', filters.page);
        if (filters.limit && filters.limit !== 12) params.set('limit', filters.limit);
        if (filters.sortBy && filters.sortBy !== 'createdAt') params.set('sortBy', filters.sortBy);
        if (filters.order && filters.order !== 'desc') params.set('order', filters.order);

        const queryString = params.toString();
        const url = queryString ? `#/products?${queryString}` : '#/products';

        window.location.hash = url;
    },

    /**
     * Navigate to products filtered by category
     *
     * @param {string} categoryId - The category ID
     */
    goToProductsByCategory: (categoryId) => {
        NavigationHelpers.goToProducts({ categoryId });
    },

    /**
     * Navigate to products filtered by subcategory
     *
     * @param {string} categoryId - The parent category ID
     * @param {string} subCategoryId - The subcategory ID
     */
    goToProductsBySubcategory: (categoryId, subCategoryId) => {
        NavigationHelpers.goToProducts({ categoryId, subCategoryId });
    },

    /**
     * Navigate to products with search term
     *
     * @param {string} searchTerm - The search term
     */
    goToProductsSearch: (searchTerm) => {
        NavigationHelpers.goToProducts({ search: searchTerm });
    },

    /**
     * Navigate to products with price range
     *
     * @param {number} minPrice - Minimum price
     * @param {number} maxPrice - Maximum price
     */
    goToProductsByPriceRange: (minPrice, maxPrice) => {
        NavigationHelpers.goToProducts({ minPrice, maxPrice });
    },

    /**
     * Get current URL parameters
     *
     * @returns {URLSearchParams} Current URL search parameters
     */
    getCurrentParams: () => {
        const hash = window.location.hash;
        const queryStart = hash.indexOf('?');

        if (queryStart === -1) {
            return new URLSearchParams();
        }

        const queryString = hash.substring(queryStart + 1);
        return new URLSearchParams(queryString);
    },

    /**
     * Check if we're currently on products page
     *
     * @returns {boolean} True if on products page
     */
    isOnProductsPage: () => {
        const hash = window.location.hash;
        return hash.startsWith('#/products');
    },

    /**
     * Update a single query parameter without reloading
     *
     * @param {string} key - Parameter key
     * @param {string|number} value - Parameter value
     */
    updateQueryParam: (key, value) => {
        const params = NavigationHelpers.getCurrentParams();

        if (value) {
            params.set(key, value.toString());
        } else {
            params.delete(key);
        }

        const basePath = window.location.hash.split('?')[0];
        const queryString = params.toString();
        const newHash = queryString ? `${basePath}?${queryString}` : basePath;

        history.replaceState(null, '', newHash);
    },

    /**
     * Remove a query parameter
     *
     * @param {string} key - Parameter key to remove
     */
    removeQueryParam: (key) => {
        NavigationHelpers.updateQueryParam(key, null);
    },

    /**
     * Clear all query parameters
     */
    clearQueryParams: () => {
        const basePath = window.location.hash.split('?')[0];
        history.replaceState(null, '', basePath);
    },
};
