import { createExploreStoresTemplate } from '../views/ExploreStores/ExploreStoresTemplate.js';
import { StoreService } from '../services/StoreService.js';

export function createExploreStoresViewModel(containerElement) {
    let state = {
        stores: [],
        isLoading: true,
        error: null,
    };

    const render = () => {
        containerElement.innerHTML = createExploreStoresTemplate(state);
        attachEventListeners();
    };

    const setState = (newState) => {
        state = { ...state, ...newState };
        render();
    };

    const init = async () => {
        render();
        try {
            const storesData = await StoreService.getAll();
            setState({ stores: storesData, isLoading: false });
        } catch (error) {
            setState({ error: error.message, isLoading: false });
        }
    };

    const attachEventListeners = () => {};

    init();

    return {};
}
