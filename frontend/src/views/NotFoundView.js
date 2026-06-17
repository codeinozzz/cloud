import { navigateTo } from '../router/index.js';

export const NotFoundView = {
    render: () => `
        <style>
            .custom-bg {
                background: linear-gradient(to right, #e2e8f0, #e5e7eb);
            }

            .custom-btn {
                background-color: #f8f9fa;
                color: #212529;            }

            .custom-btn:hover {
                background-color: #f3e8ff !important;
                transition: background-color 0.3s ease-in-out;
            }

            .btn-light {
                border: 1px solid #dee2e6;
                cursor: pointer;
            }

            .not-found-view-container {
                min-height: 100vh;
                width: 100%;
                display: flex;
                align-items: center;
                justify-content: center;
            }
        </style>

        <div class="custom-bg text-dark not-found-view-container">
            <div class="d-flex align-items-center justify-content-center px-2">
                <div class="text-center">
                    <h1 class="display-1 fw-bold">404</h1>
                    <p class="fs-2 fw-medium mt-4">Oops! Page not found</p>
                    <p class="mt-4 mb-5">The page you're looking for doesn't exist or has been moved.</p>
                    <button id="go-home-btn" class="btn btn-light fw-semibold rounded-pill px-4 py-2 custom-btn">
                        Go Home
                    </button>
                </div>
            </div>
        </div>
    `,
    afterRender: () => {
        const goHomeButton = document.getElementById('go-home-btn');
        if (goHomeButton) {
            goHomeButton.addEventListener('click', (event) => {
                event.preventDefault();
                navigateTo('/');
            });
        }
    },
    cleanup: () => {
        const goHomeButton = document.getElementById('go-home-btn');
        if (goHomeButton) {
            goHomeButton.removeEventListener('click', (event) => {
                event.preventDefault();
                navigateTo('/');
            });
        }
    },
};
