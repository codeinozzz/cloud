import { navigateTo } from '../../router/index.js';
import { AuthService } from '../../services/AuthService.js';
import { getApiUrl } from '../../utils/helpers.js';
import { NavigationHelpers } from '../../utils/NavigationHelpers.js';

const API_BASE_URL = getApiUrl();

const createLogo = (logo) => {
    if (!logo || !logo.src) return '';
    return `
        <a class="navbar-brand d-flex align-items-center" href="#/">
            <img src="${logo.src}" alt="${logo.alt || 'Logo'}" height="40" class="me-2 me-md-3">
            <span class="fw-bold fs-5 fs-md-4 d-none d-sm-inline">NeighborBuy</span>
        </a>
    `;
};

const createNavLinks = (links, categories = []) => {
    if (!links || links.length === 0) return '';

    return links
        .map((link) => {
            if (link.text === 'Categories' && categories.length > 0) {
                return `
                    <li class="nav-item dropdown">
                        <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                            Categories
                        </a>
                        <ul class="dropdown-menu">
                            ${categories
                                .map(
                                    (category) => `
                                <li>
                                    <a class="dropdown-item" href="#" data-category-id="${category.id}">
                                        ${category.name}
                                        ${
                                            category.subCategories &&
                                            category.subCategories.length > 0
                                                ? `<ul class="dropdown-menu dropdown-submenu">
                                                ${category.subCategories
                                                    .map(
                                                        (subCat) => `
                                                    <li><a class="dropdown-item" href="#" data-category-id="${category.id}" data-subcategory-id="${subCat.id}">${subCat.name}</a></li>
                                                `
                                                    )
                                                    .join('')}
                                            </ul>`
                                                : ''
                                        }
                                    </a>
                                </li>
                            `
                                )
                                .join('')}
                        </ul>
                    </li>
                `;
            } else {
                return `<li class="nav-item"><a class="nav-link" href="${link.href}">${link.text}</a></li>`;
            }
        })
        .join('');
};

const createActionButtons = (buttons, isAuthenticated) => {
    if (!buttons || buttons.length === 0) return '';

    const chatButton = isAuthenticated
        ? `
        <a href="#/chat" class="btn btn-outline-primary ms-2 chat-button" title="Chat">
            <i class="bi bi-chat-dots"></i>
            <span class="d-none d-lg-inline ms-1">Chat</span>
        </a>
    `
        : '';

    const regularButtons = buttons
        .map(
            (btn) => `
            <a href="${btn.href}" class="btn ${btn.class} ms-2 ${btn.responsive || ''}">
                ${btn.icon || ''}<span class="${btn.textClass || ''}">${btn.text}</span>
            </a>
        `
        )
        .join('');

    return chatButton + regularButtons;
};

export const Header = {
    render: async (containerSelector) => {
        const container = document.querySelector(containerSelector);
        if (!container) return;

        const isAuthenticated = AuthService.isAuthenticated();
        const config = await Header.getConfig(isAuthenticated);
        const logoHtml = createLogo(config.logo);
        const navLinksHtml = createNavLinks(config.navLinks, config.categories);
        const actionButtonsHtml = createActionButtons(config.actionButtons, isAuthenticated);

        const navCollapseId = `navbar-content-${Date.now()}`;

        const fullHtml = `
            <header class="shadow-sm">
                <nav class="navbar navbar-expand-lg bg-light py-2 py-md-3">
                    <div class="container-fluid px-2 px-md-3">
                        ${logoHtml}
                        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#${navCollapseId}">
                            <span class="navbar-toggler-icon"></span>
                        </button>
                        <div class="collapse navbar-collapse" id="${navCollapseId}">
                            <ul class="navbar-nav mb-2 mb-lg-0">
                                ${navLinksHtml}
                            </ul>

                            <div class="d-flex flex-column flex-lg-row align-items-stretch align-items-lg-center ms-auto mt-2 mt-lg-0 gap-2">
                                <div class="input-group search-input-group">
                                    <input type="text" class="form-control" placeholder="Search products...">
                                    <button class="btn btn-outline-secondary" type="button"><i class="bi bi-search"></i></button>
                                </div>
                                <div class="navbar-actions d-flex flex-wrap justify-content-center justify-content-lg-start">
                                    ${actionButtonsHtml}
                                </div>
                            </div>
                        </div>
                    </div>
                </nav>
            </header>
        `;

        container.innerHTML = fullHtml;
        Header.attachEventListeners(container);
        Header.attachDropdownEventListeners(container);
    },

    attachEventListeners: (container) => {
        container.addEventListener('click', async (event) => {
            const link = event.target.closest('a');
            if (!link) return;

            // Check if it's a category link
            const categoryId = link.getAttribute('data-category-id');
            const subcategoryId = link.getAttribute('data-subcategory-id');

            if (categoryId) {
                event.preventDefault();

                if (subcategoryId) {
                    // Navigate to products with category and subcategory filter
                    NavigationHelpers.goToProductsBySubcategory(categoryId, subcategoryId);
                } else {
                    // Navigate to products with category filter
                    NavigationHelpers.goToProductsByCategory(categoryId);
                }
                return;
            }

            const href = link.getAttribute('href');
            if (href && href.startsWith('#/')) {
                event.preventDefault();

                if (href === '#/logout') {
                    try {
                        await AuthService.logout();
                        Header.render('#main-header');
                        navigateTo('#/login');
                    } catch (error) {
                        console.error('Logout error:', error);
                        Header.render('#main-header');
                        navigateTo('#/login');
                    }
                } else {
                    navigateTo(href);
                }
            }
        });
    },

    attachDropdownEventListeners: (container) => {
        const dropdownItems = container.querySelectorAll('.dropdown-item');
        dropdownItems.forEach((item) => {
            const submenu = item.querySelector('.dropdown-submenu');
            if (submenu) {
                item.addEventListener('mouseenter', () => {
                    submenu.style.display = 'block';
                });
                item.addEventListener('mouseleave', () => {
                    submenu.style.display = 'none';
                });
            }
        });
    },

    getConfig: async (isAuthenticated) => {
        const navLinks = [
            { text: 'Home', href: '#/' },
            { text: 'Categories', href: '#/categories' },
            { text: 'Stores', href: '#/stores' },
            { text: 'About', href: '#/about' },
            { text: 'Contact', href: '#/contact' },
        ];

        let actionButtons;
        let categories = [];

        try {
            categories = await Header.fetchCategories();
        } catch (error) {
            console.error('Error fetching categories:', error);
        }

        if (isAuthenticated) {
            const user = AuthService.getCurrentUser();
            const role = AuthService.getUserRole();

            let displayLabel = 'User';

            if (user?.name && user?.lastName) {
                displayLabel = user.name;
            } else if (user?.email) {
                displayLabel = user.email.split('@')[0];
            }

            if (role === 'admin') {
                navLinks.push({ text: 'Admin', href: '#/admin-dashboard' });
            } else if (role === 'seller') {
                navLinks.push({ text: 'My Products', href: '#/seller/products' });
            }

            actionButtons = [
                {
                    text: displayLabel,
                    href: '#/profile',
                    class: 'btn-outline-secondary user-button',
                    icon: '<i class="bi bi-person-circle"></i> ',
                    textClass: 'd-inline',
                },
                {
                    text: 'Logout',
                    href: '#/logout',
                    class: 'btn-outline-danger logout-button',
                    icon: '<i class="bi bi-box-arrow-right"></i>',
                    textClass: 'd-none d-xl-inline ms-1',
                },
            ];
        } else {
            actionButtons = [
                {
                    text: 'Login',
                    href: '#/login',
                    class: 'btn-outline-primary',
                    textClass: '',
                },
                {
                    text: 'Sign Up',
                    href: '#/register',
                    class: 'btn-primary',
                    textClass: '',
                },
            ];
        }

        return {
            logo: { src: '/images/neighborBuyLogo.png', alt: 'NeighborBuy Logo' },
            navLinks: navLinks,
            actionButtons: actionButtons,
            categories: categories,
        };
    },

    fetchCategories: async () => {
        try {
            const token = AuthService.getAccessToken();
            if (!token) {
                console.warn('No authentication token available');
                return [];
            }

            const response = await fetch(`${API_BASE_URL}/categories`, {
                method: 'GET',
                headers: {
                    accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const categories = await response.json();

            // Get only main categories (level 0)
            const mainCategories = categories.filter((cat) => cat.level === 0 && cat.isActive);

            // Build category structure with subcategories
            const categoriesWithSubs = mainCategories.map((mainCat) => {
                const subcategories = categories
                    .filter((cat) => cat.parent === mainCat.id && cat.isActive)
                    .map((subCat) => ({
                        id: subCat.id,
                        name: subCat.name,
                    }));

                return {
                    id: mainCat.id,
                    name: mainCat.name,
                    subCategories: subcategories,
                };
            });

            return categoriesWithSubs;
        } catch (error) {
            console.error('Error fetching categories:', error);
            return [];
        }
    },

    /**
     * Update header when auth state changes
     * Call this after login/logout
     */
    update: () => {
        Header.render('#main-header');
    },
};
