import { navigateTo } from '../../router/index.js';

const createFooterHTML = () => {
    const currentYear = new Date().getFullYear();

    return `
        <footer class="footer-container py-5 mt-auto">
            <div class="container">
                <div class="row">
                    <!-- Column 1: NeighborBuy Info -->
                    <div class="col-lg-3 col-md-6 mb-4 mb-lg-0">
                        <h5 class="footer-heading mb-3">NeighborBuy</h5>
                        <p class="footer-text text-muted">
                            Connecting neighbors through commerce. Buy, sell, and build community in your local area.
                        </p>
                        <div class="d-flex gap-2 mt-3">
                            <a href="#" class="footer-social-icon" aria-label="Facebook"><i class="bi bi-facebook"></i></a>
                            <a href="#" class="footer-social-icon" aria-label="Twitter"><i class="bi bi-twitter"></i></a>
                            <a href="#" class="footer-social-icon" aria-label="Instagram"><i class="bi bi-instagram"></i></a>
                        </div>
                    </div>

                    <!-- Column 2: Quick Links -->
                    <div class="col-lg-2 col-md-3 col-6 mb-4 mb-lg-0">
                        <h6 class="footer-heading mb-3">Quick Links</h6>
                        <ul class="list-unstyled">
                            <li><a href="#/about" class="footer-link">About us</a></li>
                            <li><a href="#/categories" class="footer-link">Categories</a></li>
                            <li><a href="#/blog" class="footer-link">Community blog</a></li>
                        </ul>
                    </div>

                    <!-- Column 3: Support -->
                    <div class="col-lg-2 col-md-3 col-6 mb-4 mb-lg-0">
                        <h6 class="footer-heading mb-3">Support</h6>
                        <ul class="list-unstyled">
                            <li><a href="#/help" class="footer-link">Help Center</a></li>
                            <li><a href="#/terms" class="footer-link">Terms</a></li>
                            <li><a href="#/privacy" class="footer-link">Privacy</a></li>
                        </ul>
                    </div>

                    <!-- Column 4: Stay Connected -->
                    <div class="col-lg-5 col-md-12 mb-4 mb-lg-0">
                        <h6 class="footer-heading mb-3">Stay Connected</h6>
                        <p class="footer-text text-muted">Receive news and updates</p>
                        <form class="newsletter-form mb-3">
                            <div class="input-group">
                                <input type="email" class="form-control" placeholder="Your Email" aria-label="Your Email for newsletter" />
                                <button class="btn btn-dark" type="submit">Subscribe</button>
                            </div>
                        </form>
                    </div>
                </div>

                <div class="d-flex flex-column flex-md-row justify-content-between align-items-center footer-bottom-row">
                    <p class="text-muted small mb-2 mb-md-0">
                        © ${currentYear} NeighborBuy. Made with <i class="bi bi-heart-fill text-danger"></i> for our community.
                    </p>
                    <div class="d-flex align-items-center gap-3">
                        <a href="#/sitemap" class="footer-bottom-link">Site map</a>
                        <a href="#/accessibility" class="footer-bottom-link">Accessibility</a>
                        <a href="#/cookies" class="footer-bottom-link">Cookies</a>
                    </div>
                </div>
            </div>
        </footer>
    `;
};

export const Footer = {
    render: (containerSelector) => {
        const container = document.querySelector(containerSelector);
        if (!container) {
            console.error(`Footer render error: Container "${containerSelector}" not found.`);
            return;
        }
        container.innerHTML = createFooterHTML();
        Footer.attachEventListeners(container);
    },

    attachEventListeners: (container) => {
        container.addEventListener('click', (event) => {
            const link = event.target.closest('a.footer-link, a.footer-bottom-link');

            if (link && link.getAttribute('href')?.startsWith('#/')) {
                event.preventDefault();
                navigateTo(link.getAttribute('href'));
            }
        });

        const newsletterForm = container.querySelector('.newsletter-form');
        if (newsletterForm) {
            newsletterForm.addEventListener('submit', (event) => {
                event.preventDefault();
                const email = event.target.querySelector('input[type="email"]').value;
                if (email) {
                    alert(`Thank you for subscribing with: ${email}`);
                    event.target.reset();
                }
            });
        }
    },
};
