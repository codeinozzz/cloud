import { createStoreDetailTemplate } from '../views/StoreDetail/StoreDetailTemplate.js';
import { StoreService } from '../services/StoreService.js';
import { ProductService } from '../services/ProductService.js';

export function createStoreDetailViewModel(containerElement, storeId) {
    let state = {
        store: null,
        products: [],
        isLoading: true,
        error: null,
    };

    const render = () => {
        containerElement.innerHTML = createStoreDetailTemplate(state);
        attachEventListeners();
    };

    const setState = (newState) => {
        state = { ...state, ...newState };
        render();
    };

    const init = async () => {
        render();
        try {
            const [storeData, productsData] = await Promise.all([
                StoreService.getById(storeId),
                ProductService.getAllByStoreId(storeId),
            ]);

            if (!storeData) {
                throw new Error('Store not found.');
            }
            setState({ store: storeData, products: productsData, isLoading: false });
        } catch (error) {
            setState({ error: error.message, isLoading: false });
        }
    };

    const attachEventListeners = () => {};

    init();

    return {};
}
