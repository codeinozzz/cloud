import { createProductsViewModel } from '../../viewModels/ProductsViewModel.js';
import '../../components/Card/Card.js';
import '../../components/Spinner/Spinner.js';
import '../../components/Button/Button.js';

let viewModel;

export const ProductsView = {
    render: () => `
        <div id="products-page-content">
            <!-- Header Section -->
            <section class="products-header bg-light py-4">
                <div class="container">
                    <div class="row align-items-center">
                        <div class="col-lg-8">
                            <h1 class="display-5 fw-bold mb-2">All Products</h1>
                            <p class="text-muted mb-0" id="category-breadcrumb">Browse our complete collection</p>
                        </div>
                        <div class="col-lg-4">
                            <div class="d-flex gap-2 mt-3 mt-lg-0">
                                <select class="form-select" id="sort-select">
                                    <option value="createdAt-desc">Newest First</option>
                                    <option value="createdAt-asc">Oldest First</option>
                                    <option value="name-asc">Name (A-Z)</option>
                                    <option value="name-desc">Name (Z-A)</option>
                                    <option value="price-asc">Price (Low to High)</option>
                                    <option value="price-desc">Price (High to Low)</option>
                                </select>
                                <select class="form-select" id="limit-select" style="max-width: 120px;">
                                    <option value="8">8 per page</option>
                                    <option value="12" selected>12 per page</option>
                                    <option value="24">24 per page</option>
                                    <option value="48">48 per page</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Filters Section -->
            <section class="products-filters py-3 bg-white border-bottom">
                <div class="container">
                    <!-- Search and Main Controls -->
                    <div class="row align-items-center mb-3">
                        <div class="col-md-6">
                            <div class="input-group">
                                <input 
                                    type="text" 
                                    class="form-control" 
                                    id="search-input" 
                                    placeholder="Search products..."
                                >
                                <button class="btn btn-primary" type="button" id="search-btn">
                                    <i class="bi bi-search"></i> Search
                                </button>
                            </div>
                        </div>
                        <div class="col-md-6 mt-2 mt-md-0">
                            <div class="d-flex justify-content-md-end align-items-center gap-2">
                                <span class="text-muted small" id="products-count">Loading...</span>
                                <button class="btn btn-outline-secondary btn-sm" id="clear-filters-btn">
                                    <i class="bi bi-x-circle"></i> Clear Filters
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Advanced Filters -->
                    <div class="row g-2">
                        <div class="col-md-3 col-sm-6">
                            <label class="form-label small mb-1">Category</label>
                            <select class="form-select form-select-sm" id="category-select">
                                <option value="">All Categories</option>
                            </select>
                        </div>
                        <div class="col-md-3 col-sm-6">
                            <label class="form-label small mb-1">Subcategory</label>
                            <select class="form-select form-select-sm" id="subcategory-select" disabled>
                                <option value="">Select category first</option>
                            </select>
                        </div>
                        <div class="col-md-3 col-sm-6">
                            <label class="form-label small mb-1">Min Price</label>
                            <input 
                                type="number" 
                                class="form-control form-control-sm" 
                                id="min-price-input" 
                                placeholder="$0"
                                min="0"
                                step="0.01"
                            >
                        </div>
                        <div class="col-md-3 col-sm-6">
                            <label class="form-label small mb-1">Max Price</label>
                            <input 
                                type="number" 
                                class="form-control form-control-sm" 
                                id="max-price-input" 
                                placeholder="Any"
                                min="0"
                                step="0.01"
                            >
                        </div>
                    </div>

                    <!-- Active Filters Display -->
                    <div id="active-filters-container" class="mt-3"></div>
                </div>
            </section>

            <!-- Products Grid Section -->
            <main class="products-grid-section py-5">
                <div class="container">
                    <div class="row" id="products-grid-container">
                        <!-- Products will be rendered here -->
                    </div>
                    
                    <!-- Pagination -->
                    <div id="products-pagination-container" class="mt-5">
                        <!-- Pagination will be rendered here -->
                    </div>
                </div>
            </main>
        </div>
    `,

    afterRender: () => {
        viewModel = createProductsViewModel();
        viewModel.init();
    },

    cleanup: () => {
        if (viewModel && typeof viewModel.cleanup === 'function') {
            viewModel.cleanup();
        }
    },
};
