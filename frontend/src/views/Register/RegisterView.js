import { createRegisterViewModel } from '../../viewModels/RegisterViewModel.js';

const MODAL_ID = 'register-modal-container';

export const RegisterView = {
    render: () => '',
    afterRender: () => {
        let container = document.getElementById(MODAL_ID);
        if (!container) {
            container = document.createElement('div');
            container.id = MODAL_ID;
            document.body.appendChild(container);
        }
        createRegisterViewModel(container);
    },
    cleanup: () => {
        document.getElementById(MODAL_ID)?.remove();
    },
};
