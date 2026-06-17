import { createExploreStoresViewModel } from '../../viewModels/ExploreStoresViewModel.js';

export const ExploreStoresView = {
    render: () => `<div id="explore-stores-container" class="view-container"></div>`,
    afterRender: () => {
        const container = document.getElementById('explore-stores-container');
        if (container) {
            createExploreStoresViewModel(container);
        } else {
            console.error('ERROR: Contenedor #explore-stores-container no encontrado!');
        }
    },
    cleanup: () => {},
};
