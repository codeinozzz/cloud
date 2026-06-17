import { createProductDetailViewModel } from '../../viewModels/ProductDetailViewModel.js';

let viewModel;

export const ProductDetailView = {
    render: () => `<div id="product-detail-container" class="view-container"></div>`,

    afterRender: (params) => {
        const container = document.getElementById('product-detail-container');
        if (!container) {
            console.error('ProductDetailView container not found');
            return;
        }

        const { id } = params;
        viewModel = createProductDetailViewModel(container, id);
        viewModel.init();
    },

    cleanup: () => {
        if (viewModel && typeof viewModel.cleanup === 'function') {
            viewModel.cleanup();
        }
    },
};
