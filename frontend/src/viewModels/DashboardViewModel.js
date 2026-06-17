import { createHeroSectionHTML } from '../views/Dashboard/components/HeroSection.js';
import { createFeaturesSectionHTML } from '../views/Dashboard/components/FeaturesSection.js';
import { ProductService } from '../services/ProductService.js';

export function createDashboardViewModel() {
    const state = {
        products: [],
        isLoading: true,
        error: null,
        currentPage: 1,
        pageSize: 8,
        totalItems: 0,
        totalPages: 1,
    };

    let eventListeners = [];

    const formatPrice = (price) => {
        if (!price && price !== 0) return 'Price not available';
        return `$${parseFloat(price).toFixed(2)}`;
    };

    const truncateText = (text, maxLength = 100) => {
        if (!text) return '';
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength).trim() + '...';
    };

    const renderContent = () => {
        renderStaticSections();
        renderProductsGrid();
        renderPagination();
    };

    const renderStaticSections = () => {
        const heroContainer = document.getElementById('hero-container');
        if (heroContainer) heroContainer.innerHTML = createHeroSectionHTML();

        const featuresContainer = document.getElementById('features-container');
        if (featuresContainer) featuresContainer.innerHTML = createFeaturesSectionHTML();
    };

    const renderProductsGrid = () => {
        const container = document.getElementById('products-container');
        if (!container) return;

        if (state.isLoading) {
            container.innerHTML = `<div class="col-12"><custom-spinner text="Loading products..."></custom-spinner></div>`;
            return;
        }

        if (state.error) {
            container.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-danger">
                        <h5>Error loading products</h5>
                        <p>${state.error}</p>
                        <button class="btn btn-primary" id="retry-load-btn">Retry</button>
                    </div>
                </div>
            `;

            const retryBtn = container.querySelector('#retry-load-btn');
            if (retryBtn) {
                const listener = () => loadProductsForPage(state.currentPage);
                retryBtn.addEventListener('click', listener);
                eventListeners.push({ element: retryBtn, type: 'click', handler: listener });
            }
            return;
        }

        const products = state.products || [];

        if (products.length === 0) {
            container.innerHTML = `
                <div class="col-12 text-center">
                    <div class="alert alert-info">
                        No products found.
                    </div>
                </div>
            `;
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
                body: truncateText(product.description, 100),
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
    };

    const renderPagination = () => {
        const container = document.getElementById('pagination-container');
        if (!container) return;

        if (state.totalPages <= 1) {
            container.innerHTML = '';
            return;
        }

        container.innerHTML = `
            <nav aria-label="Products pagination">
                <ul class="pagination justify-content-center mb-0">
                    ${generatePaginationItems()}
                </ul>
            </nav>
            <div class="text-center text-muted mt-2 small">
                Page ${state.currentPage} of ${state.totalPages} (Total: ${state.totalItems} products)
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
    };

    const generatePaginationItems = () => {
        const items = [];
        const maxVisiblePages = 5;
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
        state.isLoading = true;
        state.error = null;
        renderProductsGrid();

        await loadProductsForPage(newPage);

        state.isLoading = false;
        renderProductsGrid();
        renderPagination();

        document.getElementById('products-container')?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
        });
    };

    const loadProductsForPage = async (page) => {
        try {
            state.isLoading = true;
            state.error = null;
            renderProductsGrid();

            const response = await ProductService.getAll({
                page,
                limit: state.pageSize,
                sortBy: 'createdAt',
                order: 'desc',
            });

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
        }
    };

    const init = async () => {
        renderContent();
        await loadProductsForPage(state.currentPage);
        renderContent();
    };

    const cleanup = () => {
        eventListeners.forEach(({ element, type, handler }) => {
            element.removeEventListener(type, handler);
        });
        eventListeners = [];
    };

    return { init, cleanup, goToPage: handlePageChange };
}
