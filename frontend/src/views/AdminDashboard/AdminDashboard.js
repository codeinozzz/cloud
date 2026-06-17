import { createAdminDashboardViewModel } from '../../viewModels/AdminDashboardViewModel.js';

let currentViewModel = null;

/**
 * Admin Dashboard component following the same pattern as other views
 */
export const AdminDashboard = {
    /**
     * Render method - returns HTML string like other views
     */
    render: () => `<div id="admin-dashboard-root"></div>`,

    /**
     * AfterRender - called after HTML is injected into DOM
     */
    afterRender: async () => {
        const container = document.getElementById('admin-dashboard-root');

        if (!container) {
            console.error('AdminDashboard: Container element not found');
            return;
        }

        if (currentViewModel) {
            currentViewModel.cleanup();
            currentViewModel = null;
        }

        currentViewModel = createAdminDashboardViewModel(container);
        await currentViewModel.render();
    },

    /**
     * Cleanup method
     */
    cleanup: () => {
        if (currentViewModel) {
            currentViewModel.cleanup();
            currentViewModel = null;
        }
    },
};
