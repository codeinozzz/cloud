import { createAuthViewModel } from '../../viewModels/AuthViewModel.js';

let viewModelContainer;

export const LoginView = {
    render: () => `<div id="auth-modal-container" class="view-container"></div>`,

    afterRender: () => {
        viewModelContainer = document.getElementById('auth-modal-container');
        if (viewModelContainer) {
            createAuthViewModel(viewModelContainer);
        }
    },
    cleanup: () => {
        viewModelContainer = null;
    },
};
