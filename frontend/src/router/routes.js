import { AuthService } from '../services/AuthService.js';
import { DashboardView } from '../views/Dashboard/DashboardView.js';
import { LoginView } from '../views/Login/LoginView.js';
import { RegisterView } from '../views/Register/RegisterView.js';
import { ProfileView } from '../views/Profile/ProfileView.js';
import { AdminDashboard } from '../views/AdminDashboard/AdminDashboard.js';
import { ProductDetailView } from '../views/ProductDetails/ProductDetailView.js';
import { ChatView } from '../views/Chat/ChatView.js';
import { ProductsView } from '../views/Products/ProductsView.js';
import { ExploreStoresView } from '../views/ExploreStores/ExploreStoresView.js';
import { StoreDetailView } from '../views/StoreDetail/StoreDetailView.js';

export const RouteGuards = {
    requireAuth: () => {
        if (!AuthService.isAuthenticated()) {
            console.warn('Access denied: Authentication required');
            const currentPath = window.location.hash || '#/';
            localStorage.setItem('redirectAfterLogin', currentPath);
            return '#/login';
        }
        return null;
    },

    requireGuest: () => {
        if (AuthService.isAuthenticated()) {
            const redirectPath = localStorage.getItem('redirectAfterLogin');
            if (redirectPath) {
                localStorage.removeItem('redirectAfterLogin');
                return redirectPath;
            }

            const role = AuthService.getUserRole();
            const defaultPath =
                role?.toLowerCase() === 'admin' ? '#/admin-dashboard' : '#/dashboard';
            return defaultPath;
        }
        return null;
    },

    requireAdmin: () => {
        if (!AuthService.isAuthenticated()) {
            console.warn('Access denied: Authentication required');
            const currentPath = window.location.hash || '#/';
            localStorage.setItem('redirectAfterLogin', currentPath);
            return '#/login';
        }
        if (!AuthService.isAdmin()) {
            console.warn('Access denied: Admin role required');
            return '#/dashboard';
        }
        return null;
    },

    requireSeller: () => {
        if (!AuthService.isAuthenticated()) {
            console.warn('Access denied: Authentication required');
            const currentPath = window.location.hash || '#/';
            localStorage.setItem('redirectAfterLogin', currentPath);
            return '#/login';
        }
        if (!AuthService.isSeller() && !AuthService.isAdmin()) {
            console.warn('Access denied: Seller role required');
            return '#/dashboard';
        }
        return null;
    },

    requireBuyer: () => {
        if (!AuthService.isAuthenticated()) {
            console.warn('Access denied: Authentication required');
            const currentPath = window.location.hash || '#/';
            localStorage.setItem('redirectAfterLogin', currentPath);
            return '#/login';
        }
        if (!AuthService.isBuyer() && !AuthService.isAdmin()) {
            console.warn('Access denied: Buyer role required');
            return '#/dashboard';
        }
        return null;
    },
};

export const ROUTES = {
    '/': {
        component: DashboardView,
        title: 'Home - NeighborBuy',
    },
    '/login': {
        component: LoginView,
        title: 'Login - NeighborBuy',
        guard: RouteGuards.requireGuest,
    },
    '/register': {
        component: RegisterView,
        title: 'Register - NeighborBuy',
        guard: RouteGuards.requireGuest,
    },
    '/dashboard': {
        component: DashboardView,
        title: 'Dashboard - NeighborBuy',
    },
    '/products': {
        component: ProductsView,
        title: 'Products - NeighborBuy',
    },
    '/admin-dashboard': {
        component: AdminDashboard,
        title: 'Admin Dashboard - NeighborBuy',
        guard: RouteGuards.requireAdmin,
    },
    '/seller/products': {
        view: '/src/views/SellerProducts/index.html',
        script: '/src/views/SellerProducts/main.js',
        rootId: 'seller-products-root',
        title: 'My Products - NeighborBuy',
        guard: RouteGuards.requireSeller,
    },
    '/profile': {
        component: ProfileView,
        title: 'My Profile - NeighborBuy',
        guard: RouteGuards.requireAuth,
    },
    '/chat': {
        component: ChatView,
        title: 'Messages - NeighborBuy',
        guard: RouteGuards.requireAuth,
    },
    '/chat/:userId': {
        component: ChatView,
        title: 'Messages - NeighborBuy',
        guard: RouteGuards.requireAuth,
    },
    '/components': {
        view: '/src/views/Components/index.html',
        script: '/src/views/Components/main.js',
        rootId: 'components-container',
        title: 'Components - NeighborBuy',
    },
    '/products/:id': {
        component: ProductDetailView,
        title: 'Product Details - NeighborBuy',
    },
    '/stores': {
        component: ExploreStoresView,
        title: 'Explore Stores - NeighborBuy',
    },
    '/stores/:id': {
        component: StoreDetailView,
        title: 'Store Details - NeighborBuy',
    },
};
