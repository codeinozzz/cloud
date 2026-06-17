import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ProductService } from '../../src/services/ProductService.js';

vi.mock('../../src/utils/helpers.js', () => ({
    getApiUrl: vi.fn(() => 'http://localhost:3000/api'),
}));

describe('ProductService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        // eslint-disable-next-line no-undef
        global.fetch = vi.fn();
    });

    describe('getAll', () => {
        it('should fetch all products with pagination', async () => {
            const mockResponse = {
                products: [
                    {
                        id: '1',
                        name: 'Product 1',
                        price: 100,
                        stock: 10,
                        sellerId: 'seller1',
                    },
                ],
                pagination: {
                    totalItems: 1,
                    totalPages: 1,
                    currentPage: 1,
                },
            };
            // eslint-disable-next-line no-undef
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse,
            });

            const result = await ProductService.getAll({ page: 1, limit: 10 });

            expect(result.data).toHaveLength(1);
            expect(result.totalItems).toBe(1);
            expect(result.currentPage).toBe(1);
        });

        it('should handle API errors', async () => {
            // eslint-disable-next-line no-undef
            global.fetch.mockResolvedValueOnce({
                ok: false,
                status: 500,
            });

            await expect(ProductService.getAll()).rejects.toThrow('Failed to fetch products');
        });
    });

    describe('getById', () => {
        it('should fetch product by id', async () => {
            const mockProduct = {
                id: '1',
                name: 'Test Product',
                price: 100,
                sellerId: 'seller1',
            };
            // eslint-disable-next-line no-undef
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockProduct,
            });

            const result = await ProductService.getById('1');

            expect(result.id).toBe('1');
            expect(result.name).toBe('Test Product');
        });

        it('should throw error if product not found', async () => {
            // eslint-disable-next-line no-undef
            global.fetch.mockResolvedValueOnce({
                ok: false,
                status: 404,
            });

            await expect(ProductService.getById('999')).rejects.toThrow('not found');
        });
    });

    describe('getReviewsByProduct', () => {
        it('should fetch reviews for a product', async () => {
            const mockReviews = [
                {
                    id: 'review1',
                    productId: 'product1',
                    userId: 'user1',
                    rating: 5,
                    comment: 'Great!',
                },
            ];
            // eslint-disable-next-line no-undef
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockReviews,
            });

            const result = await ProductService.getReviewsByProduct('product1');

            expect(result).toHaveLength(1);
            expect(result[0].rating).toBe(5);
        });

        it('should return empty array for 404', async () => {
            // eslint-disable-next-line no-undef
            global.fetch.mockResolvedValueOnce({
                ok: false,
                status: 404,
            });

            const result = await ProductService.getReviewsByProduct('product1');

            expect(result).toEqual([]);
        });
    });

    describe('addReviewToProduct', () => {
        it('should add a review successfully', async () => {
            const reviewData = { rating: 5, comment: 'Excellent!' };
            const mockResponse = {
                id: 'review1',
                productId: 'product1',
                ...reviewData,
            };
            // eslint-disable-next-line no-undef
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse,
            });

            const result = await ProductService.addReviewToProduct('product1', reviewData);

            expect(result.rating).toBe(5);
            expect(result.comment).toBe('Excellent!');
        });

        it('should handle API errors when adding review', async () => {
            // eslint-disable-next-line no-undef
            global.fetch.mockResolvedValueOnce({
                ok: false,
                status: 400,
                json: async () => ({ message: 'Invalid data' }),
            });

            await expect(
                ProductService.addReviewToProduct('product1', { rating: 5 })
            ).rejects.toThrow();
        });
    });
});
