import { navigateTo } from '../router/index.js';

export const WorkingOn = {
    render: () => `
        <style>
            .custom-bg {
                background: linear-gradient(to right, #e2e8f0, #e5e7eb);
            }

            .text-dark {
                color: #212529 !important;
            }

            .custom-btn {
                background-color: #f8f9fa !important; /* Fondo claro del botón */
                color: #212529 !important; /* Texto oscuro del botón */
                border: 1px solid #dee2e6;
                cursor: pointer;
            }

            .custom-btn:hover {
                background-color: #f3e8ff !important;
                transition: background-color 0.3s ease-in-out;
            }

            .under-construction-container {
                min-height: 100vh;
                width: 100%;
                display: flex;
                align-items: center;
                justify-content: center;
            }
        </style>

        <div class="custom-bg text-dark under-construction-container">
            <div class="d-flex align-items-center justify-content-center px-2">
                <div class="text-center">
                    <h1 class="display-3 fw-bold text-warning">
                        In construction 
                    </h1>
                    
                    <p class="fs-4 fw-medium mt-4">
                        We are working on this functionality, thanks for your patience.
                    </p>

                    <button id="go-home-btn-uc" class="btn btn-light fw-semibold rounded-pill px-4 py-2 custom-btn">
                        Go Home
                    </button>
                </div>
            </div>
        </div>
    `,
    afterRender: () => {
        const goHomeButton = document.getElementById('go-home-btn-uc');
        if (goHomeButton) {
            goHomeButton.addEventListener('click', (event) => {
                event.preventDefault();
                navigateTo('/');
            });
        }
    },
    cleanup: () => {
        const goHomeButton = document.getElementById('go-home-btn-uc');
        if (goHomeButton) {
            goHomeButton.removeEventListener('click', (event) => {
                event.preventDefault();
                navigateTo('/');
            });
        }
    },
};
