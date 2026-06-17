import { createProfileViewModel } from '../../viewModels/ProfileViewModel.js';

export const ProfileView = {
    render: () => `<div id="profile-container" class="view-container"></div>`,
    afterRender: () => {
        const container = document.getElementById('profile-container');
        if (container) {
            createProfileViewModel(container);
        }
    },
    cleanup: () => {},
};
