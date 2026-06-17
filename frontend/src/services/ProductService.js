import { getApiUrl } from '../utils/helpers.js';
import { StoreService } from './StoreService.js';

const API_BASE_URL = getApiUrl();

export const ProductService = {
    /**
     * Fetches reviews for a specific product
     *
     * @param {string | number} productId - The ID of the product
     * @returns {Promise<Array>} A promise that resolves with an array of reviews
     * @throws {Error} If the API request fails
     */
    getReviewsByProduct: async (productId) => {
        try {
            const url = `${API_BASE_URL}/products/${productId}/reviews`;
            const response = await fetch(url);

            if (response.status === 404) {
                return [];
            }

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const reviews = await response.json();

            return reviews.map(ProductService._adaptReviewData);
        } catch (error) {
            console.error(
                `ProductService: Error fetching reviews for product with ID ${productId}:`,
                error
            );
            throw new Error(`Failed to load reviews: ${error.message}`);
        }
    },

    /**
     * Posts a new review for a product
     *
     * @param {string | number} productId - The ID of the product
     * @param {Object} reviewData - The review data to submit
     * @param {number} reviewData.rating - The rating (1-5)
     * @param {string} reviewData.comment - The review comment
     * @returns {Promise<Object>} A promise that resolves with the created review
     * @throws {Error} If the API request fails
     */
    addReviewToProduct: async (productId, reviewData) => {
        try {
            const url = `${API_BASE_URL}/products/${productId}/reviews`;
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(reviewData),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }

            const review = await response.json();

            return ProductService._adaptReviewData(review);
        } catch (error) {
            console.error(
                `ProductService: Error adding review to product with ID ${productId}:`,
                error
            );
            throw new Error(`Failed to add review: ${error.message}`);
        }
    },

    /**
     * Fetches all products with optional pagination, sorting, and filtering
     *
     * @param {Object} options - Query options
     * @param {number} [options.page=1] - Page number for pagination
     * @param {number} [options.limit=10] - Number of items per page
     * @param {string} [options.storeId] - Filter products by store ID
     * @param {string} [options.categoryId] - Filter products by main category ID
     * @param {string} [options.subCategoryId] - Filter products by sub-category ID
     * @param {number} [options.minPrice] - Minimum price filter
     * @param {number} [options.maxPrice] - Maximum price filter
     * @param {string} [options.search] - Search term for product name, description, or category names
     * @param {string} [options.sortBy='createdAt'] - Field to sort by (name, price, stock, createdAt, updatedAt)
     * @param {string} [options.order='desc'] - Sort order (asc, desc)
     * @param {string} [options.status] - Filter by product status (Active, Inactive, OutOfStock, Deleted)
     * @returns {Promise<Object>} A promise that resolves with paginated product data
     * @throws {Error} If the API request fails
     */
    getAll: async (options = {}) => {
        const {
            page = 1,
            limit = 10,
            sortBy = 'createdAt',
            order = 'desc',
            storeId,
            categoryId,
            subCategoryId,
            minPrice,
            maxPrice,
            search,
            status,
        } = options;

        try {
            const queryParams = new URLSearchParams({
                page: page.toString(),
                limit: limit.toString(),
                sortBy,
                order,
            });

            if (storeId) queryParams.append('storeId', storeId);
            if (categoryId) queryParams.append('categoryId', categoryId);
            if (subCategoryId) queryParams.append('subCategoryId', subCategoryId);
            if (minPrice !== undefined && minPrice !== null && minPrice !== '') {
                queryParams.append('minPrice', minPrice.toString());
            }
            if (maxPrice !== undefined && maxPrice !== null && maxPrice !== '') {
                queryParams.append('maxPrice', maxPrice.toString());
            }
            if (search) queryParams.append('search', search);
            if (status) queryParams.append('status', status);

            const url = `${API_BASE_URL}/products?${queryParams}`;
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            const adaptedProducts = (data.products || []).map(ProductService._adaptProductData);

            return {
                data: adaptedProducts,
                totalItems: data.pagination?.totalItems || 0,
                totalPages: data.pagination?.totalPages || 1,
                currentPage: data.pagination?.currentPage || page,
            };
        } catch (error) {
            console.error('ProductService: Error fetching products:', error);
            throw new Error(`Failed to fetch products: ${error.message}`);
        }
    },

    /**
     * Searches for a product by its ID
     *
     * @param {string | number} id - The ID of the product to search for
     * @returns {Promise<Object>} A promise that resolves with the product data
     * @throws {Error} If the product is not found or the API request fails
     */
    getById: async (id) => {
        try {
            const url = `${API_BASE_URL}/products/${id}`;
            const response = await fetch(url);

            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error(`Product with ID ${id} not found`);
                }

                let errorMessage = `HTTP error! Status: ${response.status}`;
                try {
                    const errorData = await response.json();
                    if (errorData && errorData.message) {
                        errorMessage = errorData.message;
                    }
                } catch {
                    console.warn('Could not parse error response as JSON.');
                }
                throw new Error(errorMessage);
            }
            const baseProduct = await response.json();

            const storeData = await StoreService.getById(baseProduct.storeId);

            const enrichedProduct = {
                ...baseProduct,
                store: storeData,
            };

            return ProductService._adaptProductData(enrichedProduct);
        } catch (error) {
            console.error(`Error during product enrichment for ID ${id}:`, error);
            throw error;
        }
    },

    /**
     * Fetches all products belonging to a specific store.
     *
     * @param {string} storeId - The ID of the store.
     * @returns {Promise<Array>} A promise that resolves with an array of products.
     */
    getAllByStoreId: async (storeId) => {
        if (!storeId) return [];
        try {
            const url = `${API_BASE_URL}/products/store/${storeId}`;
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            const products = data.data || data.products || [];
            return products.map(ProductService._adaptProductData);
        } catch (error) {
            console.error(
                `ProductService: Error fetching products for store ID ${storeId}:`,
                error
            );
            throw error;
        }
    },

    /**
     * Adapts backend product structure to frontend expectations
     *
     * @private
     *
     * Backend structure (from ProductResponseDTO):
     * {
     *   id: string,
     *   name: string,
     *   description: string,
     *   price: number,
     *   stock: number,
     *   categoryId: string,
     *   categoryName: string,
     *   subCategoryId: string,
     *   subCategoryName: string,
     *   sellerId: string,
     *   storeId: string,
     *   mainImageUrl: string,
     *   imageUrls: string[],
     *   status: string,
     *   createdAt: string,
     *   updatedAt: string
     * }
     *
     * @param {Object} backendProduct - Product data from backend
     * @returns {Object} Adapted product data for frontend
     */
    _adaptProductData: (backendProduct) => {
        if (!backendProduct) return null;

        const mainImage = backendProduct.mainImageUrl || 'https://via.placeholder.com/300';

        const store = backendProduct.store
            ? {
                  id: backendProduct.store.id,
                  name: backendProduct.store.storeName || 'Unknown Store',
              }
            : { name: 'Store Info Missing' };

        const seller = {
            rating: { score: 0, reviews: 0 },
        };

        return {
            id: backendProduct.id,
            name: backendProduct.name,
            price: backendProduct.price,
            description: backendProduct.description || 'No description available',
            stock: backendProduct.stock || 0,
            category: backendProduct.categoryName || 'Uncategorized',
            store: store,
            seller: seller,
            categoryId: backendProduct.categoryId,
            categoryName: backendProduct.categoryName,
            subCategoryId: backendProduct.subCategoryId,
            subCategoryName: backendProduct.subCategoryName,
            sellerId: backendProduct.sellerId,
            storeId: backendProduct.storeId,
            image: mainImage,
            images: backendProduct.imageUrls
                ? [mainImage, ...backendProduct.imageUrls]
                : [mainImage],
            rating: backendProduct.rating || { score: 0, reviews: 0 },
            characteristics: backendProduct.characteristics || [],
        };
    },

    /**
     * Adapts backend review structure to frontend expectations
     *
     * @private
     *
     * Backend structure (expected):
     * {
     *   id: string,
     *   productId: string,
     *   userId: string,
     *   userName: string,
     *   rating: number,
     *   comment: string,
     *   createdAt: string,
     * }
     *
     * @param {Object} backendReview - Review data from backend
     * @returns {Object} Adapted review data for frontend
     */
    _adaptReviewData: (backendReview) => {
        if (!backendReview) return null;

        return {
            id: backendReview.id,
            productId: backendReview.productId,
            userId: backendReview.userId,
            userName: backendReview.userName || 'Anonymous',
            rating: backendReview.rating || 0,
            comment: backendReview.comment || '',
            createdAt: backendReview.createdAt || new Date().toISOString(),
        };
    },
};
