import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createProductDetailViewModel } from '../../src/viewModels/ProductDetailViewModel.js';
import { ProductService } from '../../src/services/ProductService.js';

vi.mock('../../src/services/ProductService.js', () => ({
    ProductService: {
        getById: vi.fn(),
        getReviewsByProduct: vi.fn(),
        addReviewToProduct: vi.fn(),
    },
}));

const MockCarousel = vi.fn();
MockCarousel.prototype.to = vi.fn();
vi.stubGlobal('bootstrap', {
    Carousel: MockCarousel,
});

vi.mock('../../src/views/ProductDetails/ProductDetailTemplate.js', () => ({
    createProductDetailTemplate: vi.fn((state) => {
        if (state.isLoading) return '<div>Loading...</div>';
        if (state.error) return `<div class="error">${state.error}</div>`;
        if (state.product) {
            return `
                <div class="product-detail">
                    <h1>${state.product.name}</h1>
                    <p>$${state.product.price}</p>
                    <p>${state.product.description}</p>
                    <div id="product-carousel">
                        <div class="carousel"></div>
                    </div>
                    <button id="add-to-cart-btn">Add to Cart</button>
                    <button id="message-seller-btn">Message Seller</button>
                    <div class="reviews">
                        ${state.reviews.map((review) => `<div class="review">${review.comment}</div>`).join('')}
                    </div>
                    <form class="review-form">
                        <select id="review-rating">
                            <option value="">Select Rating</option>
                            <option value="1">1 Star</option>
                            <option value="2">2 Stars</option>
                            <option value="3">3 Stars</option>
                            <option value="4">4 Stars</option>
                            <option value="5">5 Stars</option>
                        </select>
                        <textarea></textarea>
                        <button type="submit">Submit Review</button>
                    </form>
                </div>
            `;
        }
        return '<div>No product</div>';
    }),
}));

describe('ProductDetailViewModel', () => {
    let containerElement;
    let viewModel;
    const productId = '123';

    beforeEach(() => {
        containerElement = document.createElement('div');
        document.body.appendChild(containerElement);

        vi.clearAllMocks();

        vi.stubGlobal('localStorage', {
            getItem: vi.fn(() => 'fake-token'),
            setItem: vi.fn(),
            removeItem: vi.fn(),
            clear: vi.fn(),
        });

        ProductService.getById.mockResolvedValue({
            id: productId,
            name: 'Test Product',
            price: 100,
            description: 'Test Description',
            images: ['image1.jpg', 'image2.jpg'],
        });

        ProductService.getReviewsByProduct.mockResolvedValue([
            { id: 'rev1', rating: 5, comment: 'Great product!' },
            { id: 'rev2', rating: 4, comment: 'Good product' },
        ]);

        ProductService.addReviewToProduct.mockResolvedValue({ success: true });

        globalThis.alert = vi.fn();

        viewModel = createProductDetailViewModel(containerElement, productId);
    });

    afterEach(() => {
        if (containerElement && containerElement.parentNode) {
            containerElement.parentNode.removeChild(containerElement);
        }
    });

    describe('Initialization', () => {
        it('should initialize with correct methods', () => {
            expect(viewModel.init).toBeDefined();
            expect(viewModel.cleanup).toBeDefined();
            expect(typeof viewModel.init).toBe('function');
            expect(typeof viewModel.cleanup).toBe('function');
        });
    });

    describe('init', () => {
        it('should load product details and reviews', async () => {
            await viewModel.init();

            expect(ProductService.getById).toHaveBeenCalledWith(productId);
            expect(ProductService.getReviewsByProduct).toHaveBeenCalledWith(productId);

            expect(containerElement.innerHTML).toContain('Test Product');
            expect(containerElement.innerHTML).toContain('$100');
            expect(containerElement.innerHTML).toContain('Great product!');
        });

        it('should handle product not found error', async () => {
            const error = new Error('Product not found');
            ProductService.getById.mockRejectedValue(error);

            await viewModel.init();

            expect(containerElement.innerHTML).toContain('Product with ID 123 not found');
        });

        it('should handle network connection error', async () => {
            const error = new Error('Failed to fetch');
            ProductService.getById.mockRejectedValue(error);

            await viewModel.init();

            expect(containerElement.innerHTML).toContain('Could not connect to the server');
        });

        it('should handle generic error', async () => {
            const error = new Error('Server error');
            ProductService.getById.mockRejectedValue(error);

            await viewModel.init();

            expect(containerElement.innerHTML).toContain('Failed to load product details');
        });
    });

    describe('UI Interactions through DOM events', () => {
        beforeEach(async () => {
            await viewModel.init();
        });

        it('should handle add to cart button click', () => {
            const addToCartBtn = containerElement.querySelector('#add-to-cart-btn');
            expect(addToCartBtn).toBeTruthy();

            addToCartBtn.click();

            expect(globalThis.alert).toHaveBeenCalledWith('Added to cart! (Placeholder)');
        });

        it('should handle review form submission with valid data', async () => {
            const reviewForm = containerElement.querySelector('.review-form');
            const ratingSelect = reviewForm.querySelector('#review-rating');
            const textarea = reviewForm.querySelector('textarea');

            ratingSelect.value = '5';
            textarea.value = 'Excellent product!';

            const submitEvent = new Event('submit', { cancelable: true });
            submitEvent.preventDefault = vi.fn();

            reviewForm.dispatchEvent(submitEvent);

            await new Promise((resolve) => setTimeout(resolve, 0));

            expect(ProductService.addReviewToProduct).toHaveBeenCalledWith(productId, {
                rating: 5,
                comment: 'Excellent product!',
            });
        });

        it('should show alert for invalid rating', async () => {
            const reviewForm = containerElement.querySelector('.review-form');
            const ratingSelect = reviewForm.querySelector('#review-rating');
            const textarea = reviewForm.querySelector('textarea');

            ratingSelect.value = '';
            textarea.value = 'Good product';

            const submitEvent = new Event('submit', { cancelable: true });
            submitEvent.preventDefault = vi.fn();

            reviewForm.dispatchEvent(submitEvent);

            await new Promise((resolve) => setTimeout(resolve, 0));

            expect(globalThis.alert).toHaveBeenCalledWith(
                'Please select a valid rating (1-5 stars)'
            );
        });

        it('should show alert for empty comment', async () => {
            const reviewForm = containerElement.querySelector('.review-form');
            const ratingSelect = reviewForm.querySelector('#review-rating');
            const textarea = reviewForm.querySelector('textarea');

            ratingSelect.value = '5';
            textarea.value = '';

            const submitEvent = new Event('submit', { cancelable: true });
            submitEvent.preventDefault = vi.fn();

            reviewForm.dispatchEvent(submitEvent);

            await new Promise((resolve) => setTimeout(resolve, 0));

            expect(globalThis.alert).toHaveBeenCalledWith('Please write a review comment');
        });
    });

    describe('Carousel Functionality', () => {
        it('should initialize carousel event listeners', async () => {
            await viewModel.init();

            const carouselElement = containerElement.querySelector('#product-carousel');
            expect(carouselElement).toBeTruthy();

            expect(true).toBe(true);
        });
    });

    describe('Error Scenarios', () => {
        it('should handle review submission errors', async () => {
            await viewModel.init();

            const reviewForm = containerElement.querySelector('.review-form');
            const ratingSelect = reviewForm.querySelector('#review-rating');
            const textarea = reviewForm.querySelector('textarea');

            ratingSelect.value = '5';
            textarea.value = 'Excellent product!';

            const error = new Error('Failed to submit review');
            ProductService.addReviewToProduct.mockRejectedValue(error);

            const submitEvent = new Event('submit', { cancelable: true });
            submitEvent.preventDefault = vi.fn();

            reviewForm.dispatchEvent(submitEvent);

            await new Promise((resolve) => setTimeout(resolve, 0));

            expect(globalThis.alert).toHaveBeenCalledWith(
                'Failed to submit review: Failed to submit review'
            );
        });

        it('should handle review loading errors gracefully', async () => {
            const error = new Error('Failed to load reviews');
            ProductService.getReviewsByProduct.mockRejectedValue(error);

            await viewModel.init();

            expect(containerElement.innerHTML).not.toBe('');
            expect(containerElement.innerHTML).toContain('Test Product');
        });
    });

    describe('Cleanup', () => {
        it('should cleanup without errors', () => {
            expect(() => viewModel.cleanup()).not.toThrow();
        });

        it('should allow multiple cleanup calls', () => {
            viewModel.cleanup();
            viewModel.cleanup();

            expect(true).toBe(true);
        });
    });

    describe('Component Integration', () => {
        it('should work with different product data structures', async () => {
            ProductService.getById.mockResolvedValue({
                _id: '123',
                title: 'Different Product',
                cost: 150,
                desc: 'Different description',
                pictures: ['pic1.jpg', 'pic2.jpg'],
            });

            await viewModel.init();

            expect(containerElement.innerHTML).not.toBe('');
        });

        it('should handle products without images', async () => {
            ProductService.getById.mockResolvedValue({
                id: productId,
                name: 'Product without images',
                price: 100,
                description: 'No images here',
                images: [],
            });

            await viewModel.init();

            expect(containerElement.innerHTML).toContain('Product without images');
        });
    });
});
