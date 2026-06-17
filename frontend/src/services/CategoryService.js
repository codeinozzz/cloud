import { getApiUrl } from '../utils/helpers.js';
import { AuthService } from './AuthService.js';

const API_BASE_URL = getApiUrl();

export const CategoryService = {
    /**
     * Fetches all categories from the API
     *
     * @returns {Promise<Array>} A promise that resolves with an array of categories
     * @throws {Error} If the API request fails
     */
    getAll: async () => {
        try {
            const token = AuthService.getAccessToken();

            const headers = {
                accept: 'application/json',
            };

            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const response = await fetch(`${API_BASE_URL}/categories`, {
                method: 'GET',
                headers: headers,
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const categories = await response.json();

            return categories.map(CategoryService._adaptCategoryData);
        } catch (error) {
            console.error('CategoryService: Error fetching categories:', error);
            throw new Error(`Failed to load categories: ${error.message}`);
        }
    },

    /**
     * Fetches a single category by ID
     *
     * @param {string} id - The ID of the category
     * @returns {Promise<Object>} A promise that resolves with the category data
     * @throws {Error} If the API request fails
     */
    getById: async (id) => {
        if (!id) return null;

        try {
            const token = AuthService.getAccessToken();

            const headers = {
                accept: 'application/json',
            };

            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
                method: 'GET',
                headers: headers,
            });

            if (response.status === 404) {
                throw new Error(`Category with ID ${id} not found`);
            }

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const category = await response.json();
            return CategoryService._adaptCategoryData(category);
        } catch (error) {
            console.error(`CategoryService: Error fetching category with ID ${id}:`, error);
            throw new Error(`Failed to load category: ${error.message}`);
        }
    },

    /**
     * Gets main categories (level 0 only)
     *
     * @returns {Promise<Array>} A promise that resolves with an array of main categories
     */
    getMainCategories: async () => {
        try {
            const allCategories = await CategoryService.getAll();
            return allCategories.filter((cat) => cat.level === 0 && cat.isActive);
        } catch (error) {
            console.error('CategoryService: Error fetching main categories:', error);
            throw error;
        }
    },

    /**
     * Gets subcategories for a specific parent category
     *
     * @param {string} parentId - The ID of the parent category
     * @returns {Promise<Array>} A promise that resolves with an array of subcategories
     */
    getSubcategories: async (parentId) => {
        try {
            const allCategories = await CategoryService.getAll();
            return allCategories.filter((cat) => cat.parent === parentId && cat.isActive);
        } catch (error) {
            console.error(
                `CategoryService: Error fetching subcategories for parent ${parentId}:`,
                error
            );
            throw error;
        }
    },

    /**
     * Gets the full category hierarchy (categories with their subcategories)
     *
     * @returns {Promise<Array>} A promise that resolves with hierarchical category data
     */
    getCategoryHierarchy: async () => {
        try {
            const allCategories = await CategoryService.getAll();
            const mainCategories = allCategories.filter((cat) => cat.level === 0 && cat.isActive);

            return mainCategories.map((mainCat) => ({
                ...mainCat,
                subCategories: allCategories
                    .filter((cat) => cat.parent === mainCat.id && cat.isActive)
                    .map((subCat) => subCat.name),
            }));
        } catch (error) {
            console.error('CategoryService: Error building category hierarchy:', error);
            throw error;
        }
    },

    /**
     * Adapts backend category structure to frontend expectations
     *
     * @private
     *
     * Backend structure (from CategoryResponseDTO):
     * {
     *   id: string,
     *   name: string,
     *   slug: string,
     *   description: string,
     *   parent: string | null,
     *   parentName: string | null,
     *   level: number,
     *   isActive: boolean,
     *   createdAt: string,
     *   updatedAt: string
     * }
     *
     * @param {Object} backendCategory - Category data from backend
     * @returns {Object} Adapted category data for frontend
     */
    _adaptCategoryData: (backendCategory) => {
        if (!backendCategory) return null;

        return {
            id: backendCategory.id,
            name: backendCategory.name,
            slug: backendCategory.slug,
            description: backendCategory.description || '',
            parent: backendCategory.parent,
            parentName: backendCategory.parentName,
            level: backendCategory.level,
            isActive: backendCategory.isActive,
            createdAt: backendCategory.createdAt,
            updatedAt: backendCategory.updatedAt,
            // Computed properties
            isMainCategory: backendCategory.level === 0,
            isSubcategory: backendCategory.level > 0,
        };
    },
};
