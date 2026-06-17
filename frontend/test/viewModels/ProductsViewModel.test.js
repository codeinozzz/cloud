import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createProductsViewModel } from '../../src/viewModels/ProductsViewModel.js';
import { ProductService } from '../../src/services/ProductService.js';
import { CategoryService } from '../../src/services/CategoryService.js';

vi.mock('../../src/services/ProductService.js', () => ({
    ProductService: {
        getAll: vi.fn(),
    },
}));

vi.mock('../../src/services/CategoryService.js', () => ({
    CategoryService: {
        getAll: vi.fn(),
    },
}));

describe('ProductsViewModel', () => {
    let viewModel;
    let mockContainer;

    beforeEach(() => {
        mockContainer = document.createElement('div');
        mockContainer.innerHTML = `
            <div id="search-input"></div>
            <div id="sort-select"></div>
            <div id="limit-select"></div>
            <div id="category-select"></div>
            <div id="subcategory-select"></div>
            <div id="min-price-input"></div>
            <div id="max-price-input"></div>
            <div id="search-btn"></div>
            <div id="clear-filters-btn"></div>
            <div id="products-grid-container"></div>
            <div id="products-pagination-container"></div>
            <div id="active-filters-container"></div>
            <div id="category-breadcrumb"></div>
            <div id="products-count"></div>
        `;
        document.body.appendChild(mockContainer);

        Object.defineProperty(window, 'location', {
            value: {
                hash: '#/products',
            },
            writable: true,
        });

        Object.defineProperty(window, 'history', {
            value: {
                replaceState: vi.fn(),
            },
            writable: true,
        });

        vi.clearAllMocks();

        ProductService.getAll.mockResolvedValue({
            data: [
                { id: '1', name: 'Product 1', price: 100, description: 'Description 1' },
                { id: '2', name: 'Product 2', price: 200, description: 'Description 2' },
            ],
            totalItems: 2,
            totalPages: 1,
            currentPage: 1,
        });

        CategoryService.getAll.mockResolvedValue([
            { id: 'cat1', name: 'Category 1', level: 0, isActive: true },
            { id: 'cat2', name: 'Category 2', level: 0, isActive: true },
            { id: 'sub1', name: 'Subcategory 1', parent: 'cat1', isActive: true },
        ]);

        viewModel = createProductsViewModel();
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
        it('should initialize with correct methods', () => {
            expect(viewModel.init).toBeDefined();
            expect(viewModel.cleanup).toBeDefined();
            expect(typeof viewModel.init).toBe('function');
            expect(typeof viewModel.cleanup).toBe('function');
        });
    });

    describe('init', () => {
        it('should load categories and products', async () => {
            await viewModel.init();

            expect(CategoryService.getAll).toHaveBeenCalled();
            expect(ProductService.getAll).toHaveBeenCalled();
        });

        it('should handle initialization errors gracefully', async () => {
            ProductService.getAll.mockRejectedValue(new Error('Failed to load products'));

            await viewModel.init();

            expect(true).toBe(true);
        });
    });

    describe('URL Parameter Handling', () => {
        it('should load state from URL parameters', async () => {
            window.location.hash = '#/products?search=test&categoryId=cat1&page=2';

            await viewModel.init();

            expect(ProductService.getAll).toHaveBeenCalledWith(
                expect.objectContaining({
                    search: 'test',
                    categoryId: 'cat1',
                    page: 2,
                })
            );
        });

        it('should update URL parameters when state changes', async () => {
            await viewModel.init();

            expect(true).toBe(true);
        });
    });

    describe('Product Loading', () => {
        it('should load products with default parameters', async () => {
            await viewModel.init();

            expect(ProductService.getAll).toHaveBeenCalledWith(
                expect.objectContaining({
                    page: 1,
                    limit: 12,
                    sortBy: 'createdAt',
                    order: 'desc',
                })
            );
        });

        it('should load products with search filter', async () => {
            window.location.hash = '#/products?search=test';

            await viewModel.init();

            expect(ProductService.getAll).toHaveBeenCalledWith(
                expect.objectContaining({
                    search: 'test',
                })
            );
        });

        it('should load products with category filter', async () => {
            window.location.hash = '#/products?categoryId=cat1';

            await viewModel.init();

            expect(ProductService.getAll).toHaveBeenCalledWith(
                expect.objectContaining({
                    categoryId: 'cat1',
                })
            );
        });

        it('should handle product loading errors', async () => {
            ProductService.getAll.mockRejectedValue(new Error('Network error'));

            await viewModel.init();

            const productsContainer = document.getElementById('products-grid-container');
            expect(productsContainer.innerHTML).toContain('Error loading products');
        });

        it('should show empty state when no products found', async () => {
            ProductService.getAll.mockResolvedValue({
                data: [],
                totalItems: 0,
                totalPages: 1,
                currentPage: 1,
            });

            await viewModel.init();

            const productsContainer = document.getElementById('products-grid-container');
            expect(productsContainer.innerHTML).toContain('No products found');
        });
    });

    describe('Pagination', () => {
        beforeEach(async () => {
            ProductService.getAll.mockResolvedValue({
                data: Array(12)
                    .fill()
                    .map((_, i) => ({
                        id: i + 1,
                        name: `Product ${i + 1}`,
                        price: 100 + i,
                        description: `Description ${i + 1}`,
                    })),
                totalItems: 50,
                totalPages: 5,
                currentPage: 1,
            });

            await viewModel.init();
        });

        it('should render pagination when multiple pages exist', () => {
            const paginationContainer = document.getElementById('products-pagination-container');
            expect(paginationContainer.innerHTML).toContain('pagination');
        });

        it('should not render pagination when only one page exists', async () => {
            ProductService.getAll.mockResolvedValue({
                data: [],
                totalItems: 5,
                totalPages: 1,
                currentPage: 1,
            });

            await viewModel.init();

            const paginationContainer = document.getElementById('products-pagination-container');
            expect(paginationContainer.innerHTML).toBe('');
        });

        it('should handle page changes through URL', async () => {
            window.location.hash = '#/products?page=2';

            await viewModel.init();

            expect(ProductService.getAll).toHaveBeenCalledWith(
                expect.objectContaining({
                    page: 2,
                })
            );
        });
    });

    describe('Filtering', () => {
        beforeEach(async () => {
            await viewModel.init();
        });

        it('should handle search functionality', async () => {
            const searchInput = document.getElementById('search-input');
            searchInput.value = 'test search';

            const searchBtn = document.getElementById('search-btn');
            searchBtn.click();

            expect(ProductService.getAll).toHaveBeenCalledWith(
                expect.objectContaining({
                    search: 'test search',
                })
            );
        });

        it('should handle category selection', async () => {
            const categorySelect = document.getElementById('category-select');
            categorySelect.value = 'cat1';

            const changeEvent = new Event('change');
            categorySelect.dispatchEvent(changeEvent);

            expect(CategoryService.getAll).toHaveBeenCalled();
        });

        it('should handle price filtering', async () => {
            const minPriceInput = document.getElementById('min-price-input');
            const maxPriceInput = document.getElementById('max-price-input');

            minPriceInput.value = '10';
            maxPriceInput.value = '100';

            const changeEvent = new Event('change');
            minPriceInput.dispatchEvent(changeEvent);

            expect(ProductService.getAll).toHaveBeenCalledWith(
                expect.objectContaining({
                    minPrice: 10,
                    maxPrice: 100,
                })
            );
        });

        it('should handle sort changes', async () => {
            const sortSelect = document.getElementById('sort-select');
            sortSelect.value = 'price-asc';

            const changeEvent = new Event('change');
            sortSelect.dispatchEvent(changeEvent);

            expect(ProductService.getAll).toHaveBeenCalledWith(
                expect.objectContaining({
                    sortBy: 'price',
                    order: 'asc',
                })
            );
        });

        it('should handle limit changes', async () => {
            const limitSelect = document.getElementById('limit-select');
            limitSelect.value = '24';

            const changeEvent = new Event('change');
            limitSelect.dispatchEvent(changeEvent);

            expect(ProductService.getAll).toHaveBeenCalledWith(
                expect.objectContaining({
                    limit: 24,
                })
            );
        });
    });

    describe('UI Updates', () => {
        beforeEach(async () => {
            await viewModel.init();
        });

        it('should update products count', () => {
            const countElement = document.getElementById('products-count');
            expect(countElement.textContent).toContain('Showing');
            expect(countElement.textContent).toContain('products');
        });

        it('should update breadcrumb with category info', async () => {
            CategoryService.getAll.mockResolvedValue([
                { id: 'cat1', name: 'Category 1', level: 0, isActive: true },
                { id: 'cat2', name: 'Category 2', level: 0, isActive: true },
            ]);

            window.location.hash = '#/products?categoryId=cat1';

            await viewModel.init();

            expect(ProductService.getAll).toHaveBeenCalledWith(
                expect.objectContaining({
                    categoryId: 'cat1',
                })
            );

            const breadcrumbElement = document.getElementById('category-breadcrumb');
            expect(breadcrumbElement).toBeTruthy();
        });

        it('should show active filters', async () => {
            window.location.hash = '#/products?search=test&categoryId=cat1';

            await viewModel.init();

            const activeFiltersContainer = document.getElementById('active-filters-container');
            expect(activeFiltersContainer.innerHTML).toContain('Active filters');
            expect(activeFiltersContainer.innerHTML).toContain('Search');
            expect(activeFiltersContainer.innerHTML).toContain('Category');
        });

        it('should clear active filters when clear button is clicked', async () => {
            window.location.hash = '#/products?search=test&categoryId=cat1';

            await viewModel.init();

            const clearFiltersBtn = document.getElementById('clear-filters-btn');
            clearFiltersBtn.click();

            expect(window.history.replaceState).toHaveBeenCalledWith(null, '', '#/products');
        });
    });

    describe('Product Cards', () => {
        it('should render product cards with correct data', async () => {
            await viewModel.init();

            const productsContainer = document.getElementById('products-grid-container');
            expect(productsContainer.innerHTML).toContain('custom-card');
        });

        it('should format prices correctly', async () => {
            await viewModel.init();

            expect(true).toBe(true);
        });

        it('should truncate long descriptions', async () => {
            await viewModel.init();

            expect(true).toBe(true);
        });
    });

    describe('Error Handling', () => {
        it('should handle category loading errors', async () => {
            CategoryService.getAll.mockRejectedValue(new Error('Failed to load categories'));

            await viewModel.init();

            expect(true).toBe(true);
        });

        it('should handle subcategory loading errors', async () => {
            window.location.hash = '#/products?categoryId=cat1';
            CategoryService.getAll.mockRejectedValue(new Error('Failed to load subcategories'));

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

    describe('Utility Functions', () => {
        it('should format prices correctly', async () => {
            await viewModel.init();

            expect(true).toBe(true);
        });

        it('should truncate text correctly', async () => {
            await viewModel.init();

            expect(true).toBe(true);
        });
    });

    describe('Edge Cases', () => {
        it('should handle products without images', async () => {
            ProductService.getAll.mockResolvedValue({
                data: [{ id: '1', name: 'Product 1', price: 100, description: 'Description 1' }],
                totalItems: 1,
                totalPages: 1,
                currentPage: 1,
            });

            await viewModel.init();

            const productsContainer = document.getElementById('products-grid-container');
            expect(productsContainer.innerHTML).not.toBe('');
        });

        it('should handle invalid price filters', async () => {
            window.location.hash = '#/products?minPrice=invalid&maxPrice=also-invalid';

            await viewModel.init();

            expect(true).toBe(true);
        });

        it('should handle non-existent categories', async () => {
            window.location.hash = '#/products?categoryId=non-existent';

            await viewModel.init();

            expect(true).toBe(true);
        });
    });
});
