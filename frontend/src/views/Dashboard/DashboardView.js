import { createDashboardViewModel } from '../../viewModels/DashboardViewModel.js';
import '../../components/Card/Card.js';
import '../../components/Spinner/Spinner.js';
import '../../components/Button/Button.js';

let viewModel;

export const DashboardView = {
    render: () => `
            <div id="dashboard-content">
                <section class="hero-section bg-light py-5" id="hero-container">
                </section>

                <main class="products-section py-5">
                    <div class="container">
                        <div class="text-center mb-5">
                            <h2 class="display-5 fw-bold">Popular Products</h2>
                            <p class="text-muted">Discover the most loved items in our community</p>
                        </div>
                        
                        <!-- Products Grid -->
                        <div class="row" id="products-container">
                        </div>
                        
                        <!-- Pagination -->
                        <div id="pagination-container" class="mt-5">
                        </div>
                        
                        <!-- View All Products Button -->
                        <div class="text-center mt-4">
                            <a href="#/products" class="btn btn-outline-primary btn-lg">View All Products</a>
                        </div>
                    </div>
                </main>

                <section class="features-section bg-light py-5" id="features-container">
                </section>
            </div>
        `,

    afterRender: () => {
        viewModel = createDashboardViewModel();
        viewModel.init();
    },
    cleanup: () => {
        if (viewModel && typeof viewModel.cleanup === 'function') {
            viewModel.cleanup();
        }
    },
};
