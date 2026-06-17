import { ProductService } from '../services/ProductService.js';
import { CategoryService } from '../services/CategoryService.js';

export function createProductsViewModel() {
    const state = {
        products: [],
        categories: [],
        subcategories: [],
        isLoading: true,
        error: null,
        currentPage: 1,
        pageSize: 12,
        totalItems: 0,
        totalPages: 1,
        sortBy: 'createdAt',
        order: 'desc',
        filters: {
            search: '',
            categoryId: '',
            subCategoryId: '',
            minPrice: '',
            maxPrice: '',
        },
        selectedCategory: null,
    };
    /* eslint-disable no-unused-vars */
    let eventListeners = [];

    const getUrlParams = () => {
        const hash = window.location.hash;
        const queryStart = hash.indexOf('?');
        if (queryStart === -1) return new URLSearchParams();

        const queryString = hash.substring(queryStart + 1);
        return new URLSearchParams(queryString);
    };

    const updateUrlParams = (updateState = true) => {
        const params = new URLSearchParams();

        if (state.filters.search) params.set('search', state.filters.search);
        if (state.filters.categoryId) params.set('categoryId', state.filters.categoryId);
        if (state.filters.subCategoryId) params.set('subCategoryId', state.filters.subCategoryId);
        if (state.filters.minPrice) params.set('minPrice', state.filters.minPrice);
        if (state.filters.maxPrice) params.set('maxPrice', state.filters.maxPrice);
        if (state.currentPage > 1) params.set('page', state.currentPage);
        if (state.pageSize !== 12) params.set('limit', state.pageSize);
        if (state.sortBy !== 'createdAt') params.set('sortBy', state.sortBy);
        if (state.order !== 'desc') params.set('order', state.order);

        const queryString = params.toString();
        const newHash = queryString ? `#/products?${queryString}` : '#/products';

        if (window.location.hash !== newHash) {
            history.replaceState(null, '', newHash);
        }
    };

    const loadStateFromUrl = async () => {
        const params = getUrlParams();

        state.filters.search = params.get('search') || '';
        state.filters.categoryId = params.get('categoryId') || '';
        state.filters.subCategoryId = params.get('subCategoryId') || '';
        state.filters.minPrice = params.get('minPrice') || '';
        state.filters.maxPrice = params.get('maxPrice') || '';

        state.currentPage = parseInt(params.get('page')) || 1;
        state.pageSize = parseInt(params.get('limit')) || 12;
        state.sortBy = params.get('sortBy') || 'createdAt';
        state.order = params.get('order') || 'desc';

        updateUIFromState();

        if (state.filters.categoryId) {
            await loadCategoryFromUrl(state.filters.categoryId);
        }

        if (state.filters.subCategoryId && state.filters.categoryId) {
            await loadSubcategories(state.filters.categoryId);
        }
    };

    const loadCategoryFromUrl = async (categoryId) => {
        try {
            await loadCategories();
            state.selectedCategory = state.categories.find((c) => c.id === categoryId);
        } catch (error) {
            console.error('Error loading category from URL:', error);
        }
    };

    const updateUIFromState = () => {
        const searchInput = document.getElementById('search-input');
        const sortSelect = document.getElementById('sort-select');
        const limitSelect = document.getElementById('limit-select');
        const categorySelect = document.getElementById('category-select');
        const subcategorySelect = document.getElementById('subcategory-select');
        const minPriceInput = document.getElementById('min-price-input');
        const maxPriceInput = document.getElementById('max-price-input');

        if (searchInput) searchInput.value = state.filters.search;
        if (sortSelect) sortSelect.value = `${state.sortBy}-${state.order}`;
        if (limitSelect) limitSelect.value = state.pageSize.toString();
        if (categorySelect) categorySelect.value = state.filters.categoryId;
        if (minPriceInput) minPriceInput.value = state.filters.minPrice;
        if (maxPriceInput) maxPriceInput.value = state.filters.maxPrice;

        if (subcategorySelect) {
            if (state.filters.categoryId) {
                subcategorySelect.disabled = false;
                subcategorySelect.value = state.filters.subCategoryId;
            } else {
                subcategorySelect.disabled = true;
            }
        }
    };

    const formatPrice = (price) => {
        if (!price && price !== 0) return 'Price not available';
        return `$${parseFloat(price).toFixed(2)}`;
    };

    const truncateText = (text, maxLength = 120) => {
        if (!text) return '';
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength).trim() + '...';
    };

    const updateBreadcrumb = () => {
        const breadcrumbElement = document.getElementById('category-breadcrumb');
        if (!breadcrumbElement) return;

        if (!state.selectedCategory) {
            breadcrumbElement.textContent = 'Browse our complete collection';
            return;
        }

        let text = 'Showing: ' + state.selectedCategory.name;

        if (state.filters.subCategoryId) {
            const subcat = state.subcategories.find((s) => s.id === state.filters.subCategoryId);
            if (subcat) {
                text += ' › ' + subcat.name;
            }
        }

        breadcrumbElement.textContent = text;
    };

    const renderActiveFilters = () => {
        const container = document.getElementById('active-filters-container');
        if (!container) return;

        const activeFilters = [];

        if (state.filters.search) {
            activeFilters.push({
                label: 'Search',
                value: state.filters.search,
                clear: () => {
                    state.filters.search = '';
                    document.getElementById('search-input').value = '';
                },
            });
        }

        if (state.filters.categoryId && state.selectedCategory) {
            activeFilters.push({
                label: 'Category',
                value: state.selectedCategory.name,
                clear: () => {
                    state.filters.categoryId = '';
                    state.filters.subCategoryId = '';
                    state.selectedCategory = null;
                    document.getElementById('category-select').value = '';
                    document.getElementById('subcategory-select').value = '';
                    document.getElementById('subcategory-select').disabled = true;
                    state.subcategories = [];
                },
            });
        }

        if (state.filters.subCategoryId) {
            const subcat = state.subcategories.find((s) => s.id === state.filters.subCategoryId);
            if (subcat) {
                activeFilters.push({
                    label: 'Subcategory',
                    value: subcat.name,
                    clear: () => {
                        state.filters.subCategoryId = '';
                        document.getElementById('subcategory-select').value = '';
                    },
                });
            }
        }

        if (state.filters.minPrice) {
            activeFilters.push({
                label: 'Min Price',
                value: formatPrice(state.filters.minPrice),
                clear: () => {
                    state.filters.minPrice = '';
                    document.getElementById('min-price-input').value = '';
                },
            });
        }

        if (state.filters.maxPrice) {
            activeFilters.push({
                label: 'Max Price',
                value: formatPrice(state.filters.maxPrice),
                clear: () => {
                    state.filters.maxPrice = '';
                    document.getElementById('max-price-input').value = '';
                },
            });
        }

        if (activeFilters.length === 0) {
            container.innerHTML = '';
            return;
        }

        container.innerHTML = `
            <div class="d-flex flex-wrap gap-2 align-items-center">
                <span class="small text-muted">Active filters:</span>
                ${activeFilters
                    .map(
                        (filter, index) => `
                    <span class="badge bg-primary d-inline-flex align-items-center gap-1">
                        <strong>${filter.label}:</strong> ${filter.value}
                        <button 
                            type="button" 
                            class="btn-close btn-close-white" 
                            style="font-size: 0.7rem; padding: 0.25rem;"
                            data-filter-index="${index}"
                            aria-label="Remove filter"
                        ></button>
                    </span>
                `
                    )
                    .join('')}
            </div>
        `;

        container.querySelectorAll('.btn-close').forEach((btn, index) => {
            const listener = async () => {
                activeFilters[index].clear();
                updateUrlParams();
                await loadProducts();
                updateBreadcrumb();
            };
            btn.addEventListener('click', listener);
            eventListeners.push({ element: btn, type: 'click', handler: listener });
        });
    };

    const updateProductsCount = () => {
        const countElement = document.getElementById('products-count');
        if (countElement) {
            if (state.isLoading) {
                countElement.textContent = 'Loading...';
            } else {
                const start =
                    state.totalItems === 0 ? 0 : (state.currentPage - 1) * state.pageSize + 1;
                const end = Math.min(state.currentPage * state.pageSize, state.totalItems);
                countElement.textContent = `Showing ${start}-${end} of ${state.totalItems} products`;
            }
        }
    };

    const loadCategories = async () => {
        try {
            const allCategories = await CategoryService.getAll();
            state.categories = allCategories.filter((cat) => cat.level === 0 && cat.isActive);

            const categorySelect = document.getElementById('category-select');
            if (categorySelect) {
                categorySelect.innerHTML = '<option value="">All Categories</option>';
                state.categories.forEach((cat) => {
                    const option = document.createElement('option');
                    option.value = cat.id;
                    option.textContent = cat.name;
                    categorySelect.appendChild(option);
                });

                if (state.filters.categoryId) {
                    categorySelect.value = state.filters.categoryId;
                }
            }
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    };

    const loadSubcategories = async (parentId) => {
        try {
            const allCategories = await CategoryService.getAll();
            state.subcategories = allCategories.filter(
                (cat) => cat.parent === parentId && cat.isActive
            );

            const subcategorySelect = document.getElementById('subcategory-select');
            if (subcategorySelect) {
                subcategorySelect.innerHTML = '<option value="">All Subcategories</option>';

                if (state.subcategories.length > 0) {
                    subcategorySelect.disabled = false;
                    state.subcategories.forEach((subcat) => {
                        const option = document.createElement('option');
                        option.value = subcat.id;
                        option.textContent = subcat.name;
                        subcategorySelect.appendChild(option);
                    });

                    if (state.filters.subCategoryId) {
                        subcategorySelect.value = state.filters.subCategoryId;
                    }
                } else {
                    subcategorySelect.disabled = true;
                    subcategorySelect.innerHTML = '<option value="">No subcategories</option>';
                }
            }
        } catch (error) {
            console.error('Error loading subcategories:', error);
        }
    };

    const renderProductsGrid = () => {
        const container = document.getElementById('products-grid-container');
        if (!container) return;

        if (state.isLoading) {
            container.innerHTML = `
                <div class="col-12 d-flex justify-content-center align-items-center" style="min-height: 400px;">
                    <custom-spinner text="Loading products..."></custom-spinner>
                </div>
            `;
            updateProductsCount();
            return;
        }

        if (state.error) {
            container.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-danger d-flex align-items-center" role="alert">
                        <i class="bi bi-exclamation-triangle-fill me-3 fs-3"></i>
                        <div>
                            <h5 class="mb-1">Error loading products</h5>
                            <p class="mb-2">${state.error}</p>
                            <button class="btn btn-primary" id="retry-load-btn">
                                <i class="bi bi-arrow-clockwise"></i> Retry
                            </button>
                        </div>
                    </div>
                </div>
            `;

            const retryBtn = container.querySelector('#retry-load-btn');
            if (retryBtn) {
                const listener = () => loadProducts();
                retryBtn.addEventListener('click', listener);
                eventListeners.push({ element: retryBtn, type: 'click', handler: listener });
            }
            updateProductsCount();
            return;
        }

        const products = state.products || [];

        if (products.length === 0) {
            container.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-info text-center" role="alert">
                        <i class="bi bi-info-circle fs-1 mb-3 d-block"></i>
                        <h4>No products found</h4>
                        <p class="mb-0">Try adjusting your search or filters</p>
                    </div>
                </div>
            `;
            updateProductsCount();
            return;
        }

        container.innerHTML = '';

        products.forEach((product) => {
            const cardElement = document.createElement('custom-card');

            const productImage =
                product.image ||
                product.mainImageUrl ||
                'https://via.placeholder.com/400x300?text=No+Image';

            cardElement.config = {
                image: {
                    src: productImage,
                    alt: product.name || 'Product image',
                },
                title: product.name || 'Untitled Product',
                subtitle: formatPrice(product.price),
                body: truncateText(product.description, 120),
                actions: [{ text: 'View Details', variant: 'primary' }],
            };

            const listener = () => {
                window.location.hash = `#/products/${product.id}`;
            };
            cardElement.addEventListener('actionClicked', listener);
            eventListeners.push({ element: cardElement, type: 'actionClicked', handler: listener });

            const col = document.createElement('div');
            col.className = 'col-12 col-sm-6 col-lg-4 col-xl-3 mb-4';
            col.appendChild(cardElement);
            container.appendChild(col);
        });

        updateProductsCount();
    };

    const renderPagination = () => {
        const container = document.getElementById('products-pagination-container');
        if (!container) return;

        if (state.totalPages <= 1) {
            container.innerHTML = '';
            return;
        }

        container.innerHTML = `
            <nav aria-label="Products pagination">
                <ul class="pagination justify-content-center mb-3">
                    ${generatePaginationItems()}
                </ul>
            </nav>
            <div class="text-center">
                <div class="btn-group" role="group" aria-label="Quick page navigation">
                    <button type="button" class="btn btn-outline-secondary btn-sm" id="first-page-btn" ${state.currentPage === 1 ? 'disabled' : ''}>
                        <i class="bi bi-chevron-double-left"></i> First
                    </button>
                    <button type="button" class="btn btn-outline-secondary btn-sm" id="last-page-btn" ${state.currentPage === state.totalPages ? 'disabled' : ''}>
                        Last <i class="bi bi-chevron-double-right"></i>
                    </button>
                </div>
            </div>
        `;

        const paginationLinks = container.querySelectorAll('.page-link');
        paginationLinks.forEach((link) => {
            const page = link.getAttribute('data-page');
            if (page) {
                const listener = (e) => {
                    e.preventDefault();
                    handlePageChange(parseInt(page));
                };
                link.addEventListener('click', listener);
                eventListeners.push({ element: link, type: 'click', handler: listener });
            }
        });

        const firstPageBtn = container.querySelector('#first-page-btn');
        const lastPageBtn = container.querySelector('#last-page-btn');

        if (firstPageBtn) {
            const listener = () => handlePageChange(1);
            firstPageBtn.addEventListener('click', listener);
            eventListeners.push({ element: firstPageBtn, type: 'click', handler: listener });
        }

        if (lastPageBtn) {
            const listener = () => handlePageChange(state.totalPages);
            lastPageBtn.addEventListener('click', listener);
            eventListeners.push({ element: lastPageBtn, type: 'click', handler: listener });
        }
    };

    const generatePaginationItems = () => {
        const items = [];
        const maxVisiblePages = 7;
        let startPage = Math.max(1, state.currentPage - Math.floor(maxVisiblePages / 2));
        const endPage = Math.min(state.totalPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        items.push(`
            <li class="page-item ${state.currentPage === 1 ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${state.currentPage - 1}" aria-label="Previous">
                    <span aria-hidden="true">&laquo;</span>
                </a>
            </li>
        `);

        if (startPage > 1) {
            items.push(`
                <li class="page-item">
                    <a class="page-link" href="#" data-page="1">1</a>
                </li>
                ${startPage > 2 ? '<li class="page-item disabled"><span class="page-link">...</span></li>' : ''}
            `);
        }

        for (let i = startPage; i <= endPage; i++) {
            items.push(`
                <li class="page-item ${i === state.currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" data-page="${i}">${i}</a>
                </li>
            `);
        }

        if (endPage < state.totalPages) {
            items.push(`
                ${endPage < state.totalPages - 1 ? '<li class="page-item disabled"><span class="page-link">...</span></li>' : ''}
                <li class="page-item">
                    <a class="page-link" href="#" data-page="${state.totalPages}">${state.totalPages}</a>
                </li>
            `);
        }

        items.push(`
            <li class="page-item ${state.currentPage === state.totalPages ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${state.currentPage + 1}" aria-label="Next">
                    <span aria-hidden="true">&raquo;</span>
                </a>
            </li>
        `);

        return items.join('');
    };

    const handlePageChange = async (newPage) => {
        if (newPage < 1 || newPage > state.totalPages || newPage === state.currentPage) {
            return;
        }

        state.currentPage = newPage;
        updateUrlParams();
        await loadProducts();

        const container = document.getElementById('products-grid-container');
        if (container) {
            container.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const handleSortChange = async () => {
        const sortSelect = document.getElementById('sort-select');
        if (!sortSelect) return;

        const [sortBy, order] = sortSelect.value.split('-');
        state.sortBy = sortBy;
        state.order = order;
        state.currentPage = 1;

        updateUrlParams();
        await loadProducts();
    };

    const handleLimitChange = async () => {
        const limitSelect = document.getElementById('limit-select');
        if (!limitSelect) return;

        state.pageSize = parseInt(limitSelect.value);
        state.currentPage = 1;

        updateUrlParams();
        await loadProducts();
    };

    const handleSearch = async () => {
        const searchInput = document.getElementById('search-input');
        if (!searchInput) return;

        state.filters.search = searchInput.value.trim();
        state.currentPage = 1;

        updateUrlParams();
        await loadProducts();
    };

    const handleCategoryChange = async () => {
        const categorySelect = document.getElementById('category-select');
        if (!categorySelect) return;

        const categoryId = categorySelect.value;
        state.filters.categoryId = categoryId;
        state.filters.subCategoryId = '';
        state.currentPage = 1;

        if (categoryId) {
            state.selectedCategory = state.categories.find((c) => c.id === categoryId);
            await loadSubcategories(categoryId);
        } else {
            state.selectedCategory = null;
            state.subcategories = [];
            const subcategorySelect = document.getElementById('subcategory-select');
            if (subcategorySelect) {
                subcategorySelect.disabled = true;
                subcategorySelect.innerHTML = '<option value="">Select category first</option>';
            }
        }

        updateUrlParams();
        await loadProducts();
        updateBreadcrumb();
    };

    const handleSubcategoryChange = async () => {
        const subcategorySelect = document.getElementById('subcategory-select');
        if (!subcategorySelect) return;

        state.filters.subCategoryId = subcategorySelect.value;
        state.currentPage = 1;

        updateUrlParams();
        await loadProducts();
        updateBreadcrumb();
    };

    const handlePriceFilters = async () => {
        const minPriceInput = document.getElementById('min-price-input');
        const maxPriceInput = document.getElementById('max-price-input');

        if (minPriceInput) {
            state.filters.minPrice = minPriceInput.value;
        }
        if (maxPriceInput) {
            state.filters.maxPrice = maxPriceInput.value;
        }

        state.currentPage = 1;

        updateUrlParams();
        await loadProducts();
    };

    const handleClearFilters = async () => {
        const searchInput = document.getElementById('search-input');
        const sortSelect = document.getElementById('sort-select');
        const limitSelect = document.getElementById('limit-select');
        const categorySelect = document.getElementById('category-select');
        const subcategorySelect = document.getElementById('subcategory-select');
        const minPriceInput = document.getElementById('min-price-input');
        const maxPriceInput = document.getElementById('max-price-input');

        if (searchInput) searchInput.value = '';
        if (sortSelect) sortSelect.value = 'createdAt-desc';
        if (limitSelect) limitSelect.value = '12';
        if (categorySelect) categorySelect.value = '';
        if (subcategorySelect) {
            subcategorySelect.value = '';
            subcategorySelect.disabled = true;
            subcategorySelect.innerHTML = '<option value="">Select category first</option>';
        }
        if (minPriceInput) minPriceInput.value = '';
        if (maxPriceInput) maxPriceInput.value = '';

        state.filters = {
            search: '',
            categoryId: '',
            subCategoryId: '',
            minPrice: '',
            maxPrice: '',
        };
        state.selectedCategory = null;
        state.subcategories = [];
        state.sortBy = 'createdAt';
        state.order = 'desc';
        state.pageSize = 12;
        state.currentPage = 1;

        history.replaceState(null, '', '#/products');

        await loadProducts();
        updateBreadcrumb();
    };

    const loadProducts = async () => {
        try {
            state.isLoading = true;
            state.error = null;
            renderProductsGrid();
            renderPagination();

            const params = {
                page: state.currentPage,
                limit: state.pageSize,
                sortBy: state.sortBy,
                order: state.order,
            };

            if (state.filters.search) params.search = state.filters.search;
            if (state.filters.categoryId) params.categoryId = state.filters.categoryId;
            if (state.filters.subCategoryId) params.subCategoryId = state.filters.subCategoryId;
            if (state.filters.minPrice) params.minPrice = parseFloat(state.filters.minPrice);
            if (state.filters.maxPrice) params.maxPrice = parseFloat(state.filters.maxPrice);

            const response = await ProductService.getAll(params);

            state.products = response.data;
            state.totalItems = response.totalItems;
            state.totalPages = response.totalPages;
            state.currentPage = response.currentPage;
        } catch (error) {
            console.error('Error loading products:', error);
            state.error = error.message;
            state.products = [];
        } finally {
            state.isLoading = false;
            renderProductsGrid();
            renderPagination();
            renderActiveFilters();
        }
    };

    const attachControlListeners = () => {
        const sortSelect = document.getElementById('sort-select');
        const limitSelect = document.getElementById('limit-select');
        const searchBtn = document.getElementById('search-btn');
        const searchInput = document.getElementById('search-input');
        const clearFiltersBtn = document.getElementById('clear-filters-btn');
        const categorySelect = document.getElementById('category-select');
        const subcategorySelect = document.getElementById('subcategory-select');
        const minPriceInput = document.getElementById('min-price-input');
        const maxPriceInput = document.getElementById('max-price-input');

        if (sortSelect) {
            const listener = handleSortChange;
            sortSelect.addEventListener('change', listener);
            eventListeners.push({ element: sortSelect, type: 'change', handler: listener });
        }

        if (limitSelect) {
            const listener = handleLimitChange;
            limitSelect.addEventListener('change', listener);
            eventListeners.push({ element: limitSelect, type: 'change', handler: listener });
        }

        if (searchBtn) {
            const listener = handleSearch;
            searchBtn.addEventListener('click', listener);
            eventListeners.push({ element: searchBtn, type: 'click', handler: listener });
        }

        if (searchInput) {
            const listener = (e) => {
                if (e.key === 'Enter') {
                    handleSearch();
                }
            };
            searchInput.addEventListener('keypress', listener);
            eventListeners.push({ element: searchInput, type: 'keypress', handler: listener });
        }

        if (clearFiltersBtn) {
            const listener = handleClearFilters;
            clearFiltersBtn.addEventListener('click', listener);
            eventListeners.push({ element: clearFiltersBtn, type: 'click', handler: listener });
        }

        if (categorySelect) {
            const listener = handleCategoryChange;
            categorySelect.addEventListener('change', listener);
            eventListeners.push({ element: categorySelect, type: 'change', handler: listener });
        }

        if (subcategorySelect) {
            const listener = handleSubcategoryChange;
            subcategorySelect.addEventListener('change', listener);
            eventListeners.push({ element: subcategorySelect, type: 'change', handler: listener });
        }

        if (minPriceInput || maxPriceInput) {
            const listener = handlePriceFilters;

            if (minPriceInput) {
                minPriceInput.addEventListener('change', listener);
                eventListeners.push({ element: minPriceInput, type: 'change', handler: listener });
            }

            if (maxPriceInput) {
                maxPriceInput.addEventListener('change', listener);
                eventListeners.push({ element: maxPriceInput, type: 'change', handler: listener });
            }
        }
    };

    const init = async () => {
        await loadCategories();
        await loadStateFromUrl();
        attachControlListeners();
        await loadProducts();
    };

    const cleanup = () => {
        eventListeners.forEach(({ element, type, handler }) => {
            element.removeEventListener(type, handler);
        });
        eventListeners = [];
    };

    return { init, cleanup };
}
