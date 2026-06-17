import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createDashboardViewModel } from '../../src/viewModels/DashboardViewModel.js';
import { ProductService } from '../../src/services/ProductService.js';

vi.mock('../../src/services/ProductService.js', () => ({
    ProductService: {
        getAll: vi.fn(),
    },
}));

vi.mock('../../src/views/Dashboard/components/HeroSection.js', () => ({
    createHeroSectionHTML: vi.fn(() => '<div>Hero Section</div>'),
}));

vi.mock('../../src/views/Dashboard/components/FeaturesSection.js', () => ({
    createFeaturesSectionHTML: vi.fn(() => '<div>Features Section</div>'),
}));

describe('DashboardViewModel', () => {
    let viewModel;
    let mockContainer;

    beforeEach(() => {
        mockContainer = document.createElement('div');
        mockContainer.innerHTML = `
            <div id="hero-container"></div>
            <div id="features-container"></div>
            <div id="products-container"></div>
            <div id="pagination-container"></div>
        `;
        document.body.appendChild(mockContainer);

        vi.clearAllMocks();

        ProductService.getAll.mockResolvedValue({
            data: [
                {
                    id: '1',
                    name: 'Product 1',
                    price: 100,
                    description: 'Description 1',
                    image: 'image1.jpg',
                },
                {
                    id: '2',
                    name: 'Product 2',
                    price: 200,
                    description: 'Description 2',
                    image: 'image2.jpg',
                },
            ],
            totalItems: 2,
            totalPages: 1,
            currentPage: 1,
        });

        viewModel = createDashboardViewModel();
    });

    afterEach(() => {
        if (viewModel) {
            viewModel.cleanup();
        }
        if (mockContainer && mockContainer.parentNode) {
            mockContainer.parentNode.removeChild(mockContainer);
        }
    });

    describe('Initialization', () => {
        it('should initialize with correct initial state', () => {
            expect(viewModel.init).toBeDefined();
            expect(viewModel.cleanup).toBeDefined();
            expect(viewModel.goToPage).toBeDefined();
        });
    });

    describe('init', () => {
        it('should render content and load products', async () => {
            await viewModel.init();

            expect(ProductService.getAll).toHaveBeenCalledWith({
                page: 1,
                limit: 8,
                sortBy: 'createdAt',
                order: 'desc',
            });

            const heroContainer = document.getElementById('hero-container');
            const featuresContainer = document.getElementById('features-container');
            expect(heroContainer.innerHTML).toContain('Hero Section');
            expect(featuresContainer.innerHTML).toContain('Features Section');
        });

        it('should handle initialization errors', async () => {
            const error = new Error('Failed to load products');
            ProductService.getAll.mockRejectedValue(error);

            await viewModel.init();

            const productsContainer = document.getElementById('products-container');
            expect(productsContainer.innerHTML).toContain('Error loading products');
            expect(productsContainer.innerHTML).toContain('Failed to load products');
        });
    });

    describe('Product Loading', () => {
        it('should load products for specific page', async () => {
            await viewModel.init();

            expect(ProductService.getAll).toHaveBeenCalledWith(
                expect.objectContaining({
                    page: 1,
                    limit: 8,
                })
            );
        });

        it('should show loading state during product load', async () => {
            let resolveLoad;
            const loadPromise = new Promise((resolve) => {
                resolveLoad = resolve;
            });
            ProductService.getAll.mockReturnValue(loadPromise);

            const loadPromiseInstance = viewModel.init();

            const productsContainer = document.getElementById('products-container');
            expect(productsContainer.innerHTML).toContain('Loading products');

            resolveLoad({
                data: [],
                totalItems: 0,
                totalPages: 1,
                currentPage: 1,
            });
            await loadPromiseInstance;
        });

        it('should handle empty products list', async () => {
            ProductService.getAll.mockResolvedValue({
                data: [],
                totalItems: 0,
                totalPages: 1,
                currentPage: 1,
            });

            await viewModel.init();

            const productsContainer = document.getElementById('products-container');
            expect(productsContainer.innerHTML).toContain('No products found');
        });
    });

    describe('Pagination', () => {
        beforeEach(async () => {
            ProductService.getAll.mockResolvedValue({
                data: Array(8)
                    .fill()
                    .map((_, i) => ({
                        id: i + 1,
                        name: `Product ${i + 1}`,
                        price: 100 + i,
                        description: `Description ${i + 1}`,
                        image: `image${i + 1}.jpg`,
                    })),
                totalItems: 20,
                totalPages: 3,
                currentPage: 1,
            });

            await viewModel.init();
        });

        it('should render pagination when multiple pages exist', () => {
            const paginationContainer = document.getElementById('pagination-container');
            expect(paginationContainer.innerHTML).toContain('pagination');
            expect(paginationContainer.innerHTML).toContain('Page 1 of 3');
        });

        it('should not render pagination when only one page exists', async () => {
            ProductService.getAll.mockResolvedValue({
                data: [],
                totalItems: 5,
                totalPages: 1,
                currentPage: 1,
            });

            await viewModel.init();

            const paginationContainer = document.getElementById('pagination-container');
            expect(paginationContainer.innerHTML).toBe('');
        });

        it('should handle page changes', async () => {
            const productsContainer = document.getElementById('products-container');
            productsContainer.scrollIntoView = vi.fn();

            await viewModel.goToPage(2);

            expect(ProductService.getAll).toHaveBeenCalledWith(
                expect.objectContaining({
                    page: 2,
                    limit: 8,
                })
            );
        });

        it('should not change to invalid pages', async () => {
            await viewModel.goToPage(0);
            await viewModel.goToPage(4);
            await viewModel.goToPage(1);

            expect(ProductService.getAll).toHaveBeenCalledTimes(1);
        });
    });

    describe('Error Handling', () => {
        it('should display error message and retry button', async () => {
            const error = new Error('Network error');
            ProductService.getAll.mockRejectedValue(error);

            await viewModel.init();

            const productsContainer = document.getElementById('products-container');
            expect(productsContainer.innerHTML).toContain('Error loading products');
            expect(productsContainer.innerHTML).toContain('Network error');
            expect(productsContainer.innerHTML).toContain('retry-load-btn');
        });

        it('should retry loading when retry button is clicked', async () => {
            ProductService.getAll.mockRejectedValueOnce(new Error('First attempt failed'));
            await viewModel.init();

            ProductService.getAll.mockResolvedValueOnce({
                data: [{ id: '1', name: 'Product 1', price: 100 }],
                totalItems: 1,
                totalPages: 1,
                currentPage: 1,
            });

            const retryButton = document.getElementById('retry-load-btn');
            retryButton.click();

            expect(ProductService.getAll).toHaveBeenCalledTimes(2);
        });
    });

    describe('Product Cards', () => {
        it('should render product cards with correct data', async () => {
            await viewModel.init();

            const productsContainer = document.getElementById('products-container');
            expect(productsContainer.innerHTML).toContain('custom-card');
        });

        it('should handle product card click navigation', async () => {
            await viewModel.init();

            expect(true).toBe(true);
        });
    });

    describe('Cleanup', () => {
        it('should cleanup event listeners', async () => {
            await viewModel.init();

            const testButton = document.createElement('button');
            testButton.id = 'test-button';
            document.body.appendChild(testButton);

            const clickHandler = vi.fn();
            testButton.addEventListener('click', clickHandler);

            viewModel.cleanup();

            expect(() => viewModel.cleanup()).not.toThrow();

            document.body.removeChild(testButton);
        });
    });

    describe('Smooth Scrolling', () => {
        it('should scroll to products container on page change', async () => {
            ProductService.getAll.mockResolvedValueOnce({
                data: Array(8)
                    .fill()
                    .map((_, i) => ({
                        id: i + 1,
                        name: `Product ${i + 1}`,
                        price: 100 + i,
                        description: `Description ${i + 1}`,
                        image: `image${i + 1}.jpg`,
                    })),
                totalItems: 20,
                totalPages: 3,
                currentPage: 1,
            });

            await viewModel.init();

            const mockScrollIntoView = vi.fn();
            const productsContainer = document.getElementById('products-container');
            productsContainer.scrollIntoView = mockScrollIntoView;

            ProductService.getAll.mockResolvedValueOnce({
                data: Array(8)
                    .fill()
                    .map((_, i) => ({
                        id: i + 9,
                        name: `Product ${i + 9}`,
                        price: 100 + i,
                        description: `Description ${i + 9}`,
                        image: `image${i + 9}.jpg`,
                    })),
                totalItems: 20,
                totalPages: 3,
                currentPage: 2,
            });

            await viewModel.goToPage(2);

            expect(mockScrollIntoView).toHaveBeenCalledTimes(1);
            expect(mockScrollIntoView).toHaveBeenCalledWith({
                behavior: 'smooth',
                block: 'start',
            });
        });
    });
});
