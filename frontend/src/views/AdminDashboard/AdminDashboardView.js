/**
 * Admin Dashboard View
 * Pure view function that returns HTML string
 */
export const adminDashboardView = (state) => {
    const { user, stats, recentUsers, isLoading, activityLog } = state;

    if (isLoading) {
        return `
            <div class="admin-dashboard">
                <div class="loading-container">
                    <div class="spinner"></div>
                    <p>Loading dashboard...</p>
                </div>
            </div>
        `;
    }

    return `
        <div class="admin-dashboard">
            <header class="dashboard-header">
                <div class="header-content">
                    <div class="header-left">
                        <h1>Admin Dashboard</h1>
                        <p class="welcome-text">Welcome back, ${user?.email || 'Admin'}</p>
                    </div>
                    <div class="header-right">
                        <button class="btn-secondary" id="refresh-btn">
                            <i class="bi bi-arrow-clockwise"></i> Refresh
                        </button>
                        <button class="btn-danger" id="logout-btn">
                            <i class="bi bi-box-arrow-right"></i> Logout
                        </button>
                    </div>
                </div>
            </header>

            <!-- Stats Overview -->
            <section class="stats-section">
                <div class="stats-grid">
                    <div class="stat-card stat-card-primary">
                        <div class="stat-icon">
                            <i class="bi bi-people-fill"></i>
                        </div>
                        <div class="stat-content">
                            <h3>Total Users</h3>
                            <p class="stat-number">${stats?.totalUsers || 0}</p>
                            <span class="stat-label">
                                <i class="bi bi-graph-up-arrow"></i> +12% this month
                            </span>
                        </div>
                    </div>

                    <div class="stat-card stat-card-danger">
                        <div class="stat-icon">
                            <i class="bi bi-shop"></i>
                        </div>
                        <div class="stat-content">
                            <h3>Active Sellers</h3>
                            <p class="stat-number">${stats?.sellers || 0}</p>
                            <span class="stat-label">
                                <i class="bi bi-graph-up-arrow"></i> +8% this month
                            </span>
                        </div>
                    </div>

                    <div class="stat-card stat-card-success">
                        <div class="stat-icon">
                            <i class="bi bi-cart-fill"></i>
                        </div>
                        <div class="stat-content">
                            <h3>Active Buyers</h3>
                            <p class="stat-number">${stats?.buyers || 0}</p>
                            <span class="stat-label">
                                <i class="bi bi-graph-up-arrow"></i> +15% this month
                            </span>
                        </div>
                    </div>

                    <div class="stat-card stat-card-warning">
                        <div class="stat-icon">
                            <i class="bi bi-box-seam"></i>
                        </div>
                        <div class="stat-content">
                            <h3>Total Products</h3>
                            <p class="stat-number">${stats?.totalProducts || 0}</p>
                            <span class="stat-label">
                                <i class="bi bi-graph-up-arrow"></i> +23% this month
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Charts Section -->
            <section class="charts-section">
                <div class="charts-grid">
                    <div class="chart-card">
                        <div class="chart-header">
                            <h3>User Growth</h3>
                            <div class="chart-controls">
                                <button class="btn-chart active" data-period="week">Week</button>
                                <button class="btn-chart" data-period="month">Month</button>
                                <button class="btn-chart" data-period="year">Year</button>
                            </div>
                        </div>
                        <div class="chart-container">
                            <canvas id="userGrowthChart"></canvas>
                        </div>
                    </div>

                    <div class="chart-card">
                        <div class="chart-header">
                            <h3>User Distribution</h3>
                        </div>
                        <div class="chart-container">
                            <canvas id="userDistributionChart"></canvas>
                        </div>
                    </div>
                </div>

                <div class="chart-card chart-full">
                    <div class="chart-header">
                        <h3>Sales Overview</h3>
                        <div class="chart-legend">
                            <span class="legend-item">
                                <span class="legend-color" style="background: #667eea;"></span>
                                Revenue
                            </span>
                            <span class="legend-item">
                                <span class="legend-color" style="background: #48bb78;"></span>
                                Orders
                            </span>
                        </div>
                    </div>
                    <div class="chart-container">
                        <canvas id="salesChart"></canvas>
                    </div>
                </div>
            </section>

            <!-- Quick Actions & Activity -->
            <section class="main-content-section">
                <div class="content-grid">
                    <!-- Quick Actions -->
                    <div class="actions-card">
                        <h3>Quick Actions</h3>
                        <div class="actions-list">
                            <button class="action-item" id="manage-users-btn">
                                <div class="action-icon-wrapper">
                                    <i class="bi bi-people"></i>
                                </div>
                                <div class="action-text">
                                    <strong>Manage Users</strong>
                                    <span>View and manage all users</span>
                                </div>
                                <i class="bi bi-chevron-right"></i>
                            </button>
                            <button class="action-item" id="manage-products-btn">
                                <div class="action-icon-wrapper">
                                    <i class="bi bi-box-seam"></i>
                                </div>
                                <div class="action-text">
                                    <strong>Manage Products</strong>
                                    <span>View and manage products</span>
                                </div>
                                <i class="bi bi-chevron-right"></i>
                            </button>
                            <button class="action-item" id="view-reports-btn">
                                <div class="action-icon-wrapper">
                                    <i class="bi bi-graph-up"></i>
                                </div>
                                <div class="action-text">
                                    <strong>View Reports</strong>
                                    <span>Analytics and insights</span>
                                </div>
                                <i class="bi bi-chevron-right"></i>
                            </button>
                            <button class="action-item" id="settings-btn">
                                <div class="action-icon-wrapper">
                                    <i class="bi bi-gear"></i>
                                </div>
                                <div class="action-text">
                                    <strong>Settings</strong>
                                    <span>Configure system settings</span>
                                </div>
                                <i class="bi bi-chevron-right"></i>
                            </button>
                        </div>
                    </div>

                    <!-- Recent Activity -->
                    <div class="activity-card">
                        <div class="activity-header">
                            <h3>Recent Activity</h3>
                            <button class="btn-link" id="view-all-activity-btn">
                                View All <i class="bi bi-arrow-right"></i>
                            </button>
                        </div>
                        <div class="activity-list">
                            ${generateActivityLog(activityLog)}
                        </div>
                    </div>
                </div>
            </section>

            <!-- Pending Seller Requests -->
            <section class="table-section">
                <div class="section-header">
                    <h2>
                        <i class="bi bi-clock-history"></i> Pending Seller Requests
                    </h2>
                    <span class="badge badge-count">${state.sellerRequests?.length || 0}</span>
                </div>
                <div class="table-container">
                    ${generateSellerRequestsTable(state.sellerRequests)}
                </div>
            </section>

            <!-- Recent Users -->
            <section class="table-section">
                <div class="section-header">
                    <h2>
                        <i class="bi bi-people"></i> Recent Users
                    </h2>
                    <button class="btn-link" id="view-all-users-btn">
                        View All <i class="bi bi-arrow-right"></i>
                    </button>
                </div>
                <div class="table-container">
                    ${generateUsersTable(recentUsers)}
                </div>
            </section>
        </div>
    `;
};

function generateActivityLog(activityLog = []) {
    if (!activityLog || activityLog.length === 0) {
        return `
            <div class="activity-item activity-empty">
                <i class="bi bi-inbox"></i>
                <p>No recent activity</p>
            </div>
        `;
    }

    return activityLog
        .map(
            (activity) => `
        <div class="activity-item">
            <div class="activity-icon ${activity.type}">
                <i class="bi ${getActivityIcon(activity.type)}"></i>
            </div>
            <div class="activity-content">
                <p class="activity-text">${activity.message}</p>
                <span class="activity-time">${formatRelativeTime(activity.timestamp)}</span>
            </div>
        </div>
    `
        )
        .join('');
}

function getActivityIcon(type) {
    const icons = {
        user: 'bi-person-plus',
        product: 'bi-box',
        order: 'bi-cart-check',
        seller: 'bi-shop',
        system: 'bi-gear',
    };
    return icons[type] || 'bi-circle';
}

function generateSellerRequestsTable(requests = []) {
    if (!requests || requests.length === 0) {
        return `
            <div class="table-empty">
                <i class="bi bi-inbox"></i>
                <p>No pending seller requests</p>
            </div>
        `;
    }

    return `
        <table class="data-table">
            <thead>
                <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Request Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${requests
                    .map(
                        (request) => `
                    <tr>
                        <td>
                            <div class="user-cell">
                                <div class="user-avatar">${request.email?.charAt(0).toUpperCase()}</div>
                                <span>${request.name || 'N/A'}</span>
                            </div>
                        </td>
                        <td>${request.email}</td>
                        <td>${formatDate(request.requested_at)}</td>
                        <td>
                            <span class="status-badge status-pending">
                                <i class="bi bi-clock"></i> Pending
                            </span>
                        </td>
                        <td>
                            <div class="btn-group">
                                <button class="btn-icon btn-approve" data-request-id="${request.id || request._id}" title="Approve">
                                    <i class="bi bi-check-circle"></i>
                                </button>
                                <button class="btn-icon btn-reject" data-request-id="${request.id || request._id}" title="Reject">
                                    <i class="bi bi-x-circle"></i>
                                </button>
                            </div>
                        </td>
                    </tr>
                `
                    )
                    .join('')}
            </tbody>
        </table>
    `;
}

function generateUsersTable(users = []) {
    if (!users || users.length === 0) {
        return `
            <div class="table-empty">
                <i class="bi bi-inbox"></i>
                <p>No users found</p>
            </div>
        `;
    }

    return `
        <table class="data-table">
            <thead>
                <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${users
                    .map(
                        (user) => `
                    <tr>
                        <td>
                            <div class="user-cell">
                                <div class="user-avatar">${user.email?.charAt(0).toUpperCase()}</div>
                                <span>${user.name || user.email}</span>
                            </div>
                        </td>
                        <td>${user.email}</td>
                        <td>
                            <span class="badge badge-${user.role?.toLowerCase() || 'user'}">
                                ${user.role || 'User'}
                            </span>
                        </td>
                        <td>${formatDate(user.created_at)}</td>
                        <td>
                            <span class="status-badge ${user.email_confirmed_at ? 'status-active' : 'status-pending'}">
                                <i class="bi ${user.email_confirmed_at ? 'bi-check-circle' : 'bi-clock'}"></i>
                                ${user.email_confirmed_at ? 'Active' : 'Pending'}
                            </span>
                        </td>
                        <td>
                            <div class="btn-group">
                                <button class="btn-icon" data-user-id="${user.id || user._id}" data-action="edit" title="Edit">
                                    <i class="bi bi-pencil"></i>
                                </button>
                                <button class="btn-icon btn-danger" data-user-id="${user.id || user._id}" data-action="delete" title="Delete">
                                    <i class="bi bi-trash"></i>
                                </button>
                            </div>
                        </td>
                    </tr>
                `
                    )
                    .join('')}
            </tbody>
        </table>
    `;
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

function formatRelativeTime(timestamp) {
    if (!timestamp) return '';
    const now = new Date();
    const date = new Date(timestamp);
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
}
