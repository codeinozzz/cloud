import { adminDashboardView } from '../views/AdminDashboard/AdminDashboardView.js';
import { AuthService } from '../services/AuthService.js';
import { getApiUrl } from '../utils/helpers.js';
import Chart from 'chart.js/auto';

const API_BASE_URL = getApiUrl();

/**
 * Creates initial state for admin dashboard
 */
const createInitialState = () => ({
    user: null,
    stats: {
        totalUsers: 0,
        sellers: 0,
        buyers: 0,
        totalProducts: 0,
    },
    recentUsers: [],
    sellerRequests: [],
    activityLog: [],
    isLoading: true,
});

/**
 * Creates empty charts object
 */
const createChartsState = () => ({
    userGrowth: null,
    userDistribution: null,
    sales: null,
});

/**
 * Fetches admin statistics from API
 */
const fetchStats = async () => {
    try {
        const token = AuthService.getAccessToken();
        const response = await fetch(`${API_BASE_URL}/admin/stats`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) throw new Error('Failed to fetch stats');
        return await response.json();
    } catch (error) {
        console.error('Error fetching stats:', error);
        return { totalUsers: 0, sellers: 0, buyers: 0, totalProducts: 0 };
    }
};

/**
 * Fetches recent users from API
 */
const fetchRecentUsers = async () => {
    try {
        const token = AuthService.getAccessToken();
        const response = await fetch(`${API_BASE_URL}/users`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) throw new Error('Failed to fetch users');
        const data = await response.json();
        const users = Array.isArray(data) ? data : data.users || [];

        return users
            .map((user) => ({ ...user, id: user.id || user._id }))
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
            .slice(0, 10);
    } catch (error) {
        console.error('Error fetching users:', error);
        return [];
    }
};

/**
 * Fetches seller requests from API
 */
const fetchSellerRequests = async () => {
    try {
        const token = AuthService.getAccessToken();
        const response = await fetch(`${API_BASE_URL}/seller-requests`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        let requests = Array.isArray(data)
            ? data
            : data.data || data.sellerRequests || data.requests || [];

        requests = requests.filter((request) => request.status?.toLowerCase() === 'pending');

        return requests.map((request) => ({
            id: request.id || request._id,
            name: request.user?.name || request.name || 'N/A',
            email: request.user?.email || request.email || 'Email not available',
            message: request.message || 'No message',
            requestedAt:
                request.createdAt ||
                request.requested_at ||
                request.created_at ||
                new Date().toISOString(),
            status: request.status || 'pending',
        }));
    } catch (error) {
        console.error('Error fetching seller requests:', error);
        return [];
    }
};

/**
 * Generates mock activity log
 */
const generateActivityLog = () => {
    const now = Date.now();
    return [
        {
            type: 'user',
            message: 'New user registered: john@example.com',
            timestamp: new Date(now - 5 * 60000),
        },
        {
            type: 'seller',
            message: 'Seller request approved for: sarah@seller.com',
            timestamp: new Date(now - 15 * 60000),
        },
        {
            type: 'product',
            message: 'New product listed: iPhone 13 Pro',
            timestamp: new Date(now - 30 * 60000),
        },
        {
            type: 'order',
            message: 'Order #1234 completed successfully',
            timestamp: new Date(now - 45 * 60000),
        },
        {
            type: 'system',
            message: 'System backup completed',
            timestamp: new Date(now - 60 * 60000),
        },
    ];
};

/**
 * Creates user growth chart
 */
const createUserGrowthChart = (ctx) =>
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [
                {
                    label: 'New Users',
                    data: [12, 19, 15, 25, 22, 30, 28],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.4,
                    fill: true,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(0, 0, 0, 0.05)' } },
                x: { grid: { display: false } },
            },
        },
    });

/**
 * Creates user distribution chart
 */
const createUserDistributionChart = (ctx, stats) =>
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Buyers', 'Sellers', 'Admin'],
            datasets: [
                {
                    data: [stats.buyers, stats.sellers, 5],
                    backgroundColor: ['#48bb78', '#f56565', '#667eea'],
                    borderWidth: 0,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom' } },
        },
    });

/**
 * Creates sales chart
 */
const createSalesChart = (ctx) =>
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [
                {
                    label: 'Revenue ($)',
                    data: [12000, 19000, 15000, 25000, 22000, 30000],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.4,
                    yAxisID: 'y',
                },
                {
                    label: 'Orders',
                    data: [65, 89, 70, 110, 95, 125],
                    borderColor: '#48bb78',
                    backgroundColor: 'rgba(72, 187, 120, 0.1)',
                    tension: 0.4,
                    yAxisID: 'y1',
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    type: 'linear',
                    position: 'left',
                    beginAtZero: true,
                    grid: { color: 'rgba(0, 0, 0, 0.05)' },
                },
                y1: {
                    type: 'linear',
                    position: 'right',
                    beginAtZero: true,
                    grid: { drawOnChartArea: false },
                },
                x: { grid: { display: false } },
            },
        },
    });

/**
 * Deletes a user
 */
const deleteUser = async (userId) => {
    const token = AuthService.getAccessToken();
    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete user');
    }
    return true;
};

/**
 * Creates the admin dashboard view model
 */
export const createAdminDashboardViewModel = (containerElement) => {
    if (!containerElement) {
        throw new Error('Container element is required');
    }

    let state = createInitialState();
    let eventListeners = [];
    let charts = createChartsState();

    /**
     * Updates state and UI
     */
    const setState = (newState) => {
        state = { ...state, ...newState };
        updateUI();
    };

    /**
     * Loads all dashboard data
     */
    const loadDashboardData = async () => {
        setState({ isLoading: true });
        try {
            const [stats, users, requests] = await Promise.all([
                fetchStats(),
                fetchRecentUsers(),
                fetchSellerRequests(),
            ]);
            setState({
                stats,
                recentUsers: users,
                sellerRequests: requests,
                activityLog: generateActivityLog(),
                isLoading: false,
            });
            setTimeout(initializeCharts, 100);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            setState({ isLoading: false });
        }
    };

    /**
     * Initializes all charts
     */
    const initializeCharts = () => {
        Object.values(charts).forEach((chart) => chart?.destroy());

        const userGrowthCtx = document.getElementById('userGrowthChart');
        const userDistCtx = document.getElementById('userDistributionChart');
        const salesCtx = document.getElementById('salesChart');

        if (userGrowthCtx) {
            charts.userGrowth = createUserGrowthChart(userGrowthCtx);
        }

        if (userDistCtx) {
            charts.userDistribution = createUserDistributionChart(userDistCtx, state.stats);
        }

        if (salesCtx) {
            charts.sales = createSalesChart(salesCtx);
        }
    };

    /**
     * Handles logout action
     */
    const handleLogout = async () => {
        try {
            cleanup();
            await AuthService.logout();
            if (window.navigateTo) {
                window.navigateTo('/login');
            } else {
                window.location.hash = '#/login';
            }
            window.location.reload();
        } catch (error) {
            console.error('Logout error:', error);
            cleanup();
            window.location.hash = '#/login';
            window.location.reload();
        }
    };

    /**
     * Handles refresh action
     */
    const handleRefresh = async () => {
        await loadDashboardData();
    };

    /**
     * Handles user actions (edit/delete)
     */
    const handleUserAction = async (userId, action) => {
        if (action === 'edit') {
            alert(`Edit user ${userId} - Feature coming soon!`);
            return;
        }

        if (action === 'delete') {
            const userToDelete = state.recentUsers.find((u) => u.id === userId);
            const confirmMessage = userToDelete
                ? `Are you sure you want to delete user "${userToDelete.email}"?`
                : 'Are you sure you want to delete this user?';

            if (confirm(confirmMessage)) {
                try {
                    await deleteUser(userId);
                    alert('User deleted successfully');
                    await loadDashboardData();
                } catch (error) {
                    alert(`Failed to delete user: ${error.message}`);
                }
            }
        }
    };

    /**
     * Handles seller request actions (approve/reject)
     */
    const handleSellerRequestAction = async (requestId, action) => {
        if (!requestId || !action) {
            console.error('Missing requestId or action');
            return;
        }

        const request = state.sellerRequests.find((r) => r.id === requestId);
        if (!request) {
            console.error('Request not found');
            return;
        }

        const confirmMessage = `Are you sure you want to ${action} the seller request from ${request.email}?`;
        if (!confirm(confirmMessage)) {
            return;
        }

        try {
            const token = AuthService.getAccessToken();
            const response = await fetch(`${API_BASE_URL}/seller-requests/${requestId}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    status: action,
                    reason:
                        action === 'rejected' ? 'Request processed by admin' : 'Request approved',
                }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }

            alert(`Seller request ${action} successfully!`);
            await loadDashboardData(); // Reload the data to update the list
        } catch (error) {
            console.error(`Failed to ${action} seller request:`, error);
            alert(`Failed to ${action} seller request: ${error.message}`);
        }
    };

    /**
     * Handles quick action buttons
     */
    const handleQuickAction = (action) => {
        const messages = {
            'manage-users': 'Manage Users - Full page coming soon!',
            'manage-products': 'Manage Products - Feature coming soon!',
            'view-reports': 'View Reports - Analytics dashboard coming soon!',
            settings: 'Settings - Configuration page coming soon!',
        };
        alert(messages[action] || 'Action not recognized');
    };

    /**
     * Adds event listener and tracks it
     */
    const addEventListener = (element, event, handler) => {
        if (element) {
            element.addEventListener(event, handler);
            eventListeners.push({ element, event, handler });
        }
    };

    /**
     * Attaches all event listeners
     */
    const attachEventListeners = () => {
        const logoutBtn = containerElement.querySelector('#logout-btn');
        const refreshBtn = containerElement.querySelector('#refresh-btn');
        const viewAllUsersBtn = containerElement.querySelector('#view-all-users-btn');
        const viewAllActivityBtn = containerElement.querySelector('#view-all-activity-btn');

        addEventListener(logoutBtn, 'click', handleLogout);
        addEventListener(refreshBtn, 'click', handleRefresh);

        const chartButtons = containerElement.querySelectorAll('.btn-chart');
        chartButtons.forEach((btn) => {
            addEventListener(btn, 'click', (e) => {
                chartButtons.forEach((b) => b.classList.remove('active'));
                e.target.classList.add('active');
            });
        });

        containerElement.querySelectorAll('.action-item').forEach((btn) => {
            addEventListener(btn, 'click', () => handleQuickAction(btn.id.replace('-btn', '')));
        });

        addEventListener(viewAllUsersBtn, 'click', () => {
            alert('View All Users - Full list page coming soon!');
        });

        addEventListener(viewAllActivityBtn, 'click', () => {
            alert('View All Activity - Full activity log coming soon!');
        });

        containerElement.querySelectorAll('.btn-icon').forEach((btn) => {
            addEventListener(btn, 'click', () => {
                const userId = btn.dataset.userId;
                const requestId = btn.dataset.requestId;
                const action = btn.dataset.action;

                if (userId && action) {
                    handleUserAction(userId, action);
                } else if (requestId && action) {
                    // Action is 'approve' or 'reject' for seller requests
                    handleSellerRequestAction(
                        requestId,
                        action === 'approve' ? 'approved' : 'rejected'
                    );
                }
            });
        });
    };

    /**
     * Updates the UI with current state
     */
    const updateUI = () => {
        containerElement.innerHTML = adminDashboardView(state);
        attachEventListeners();
    };

    /**
     * Renders the dashboard
     */
    const render = async () => {
        setState({ user: AuthService.getCurrentUser() });
        updateUI();
        await loadDashboardData();
    };

    /**
     * Cleans up resources
     */
    const cleanup = () => {
        Object.values(charts).forEach((chart) => chart?.destroy());
        charts = createChartsState();
        eventListeners.forEach(({ element, event, handler }) =>
            element.removeEventListener(event, handler)
        );
        eventListeners = [];
    };

    return { render, cleanup };
};
