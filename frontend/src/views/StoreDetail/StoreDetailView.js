import { createStoreDetailViewModel } from '../../viewModels/StoreDetailViewModel.js';

export const StoreDetailView = {
    render: () => `<div id="store-detail-container" class="view-container"></div>`,
    afterRender: (params) => {
        const container = document.getElementById('store-detail-container');
        const { id } = params;
        if (container && id) {
            createStoreDetailViewModel(container, id);
        }
    },
    cleanup: () => {},
};
