import '../../components/Input/Input.js';
import '../../components/Button/Button.js';

/**
 * authView: Renders the Login form using Web Components.
 * (Renamed to camelCase following JavaScript conventions)
 *
 * @param {object} props
 * @param {string} [props.errorMessage='']
 * @param {boolean} [props.isLoading=false]
 * @returns {string} The HTML for the authentication modal.
 */
export function authView(state) {
    const { email = '', password = '', errorMessage = '', isLoading = false } = state;

    return `
        <div class="modal-overlay"> 
            <form class="modal-content" id="login-form-container" novalidate>
                
                <button type="button" class="btn-close" id="close-auth-modal" aria-label="Close"></button>
                
                <h2 class="text-center fw-bold">Welcome to NeighborBuy</h2>
                <p class="text-center text-muted mb-4">Join your local community to buy and sell</p>
                
                <div class="nav nav-pills auth-tabs mb-4">
                    <a class="nav-link flex-fill text-center active" href="#/login" aria-current="page">Login</a>
                    <a class="nav-link flex-fill text-center" href="#/register">Register</a>
                </div>
                
                <custom-input
                    label="Email Address"
                    type="email"
                    name="email"
                    value="${email}"
                    placeholder="name@example.com"
                ></custom-input>
                
                <custom-input
                    label="Password"
                    type="password"
                    name="password"
                    value="${password}"
                    placeholder="Enter your password"
                ></custom-input>
                
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <div class="form-check">
                        <input type="checkbox" class="form-check-input" id="rememberMe">
                        <label class="form-check-label" for="rememberMe">Remember me</label>
                    </div>
                    <a href="#/forgot-password" class="form-text text-decoration-none">Forgot password?</a>
                </div>
                
                ${errorMessage ? `<div class="alert alert-danger p-2 text-center small">${errorMessage}</div>` : ''}

                <custom-button
                    type="submit"
                    text="${isLoading ? 'Logging in...' : 'Login'}"
                    variant="primary" 
                    ${isLoading ? 'disabled' : ''}
                ></custom-button>

                <div class="divider-container">
                    <span class="divider-text small">OR CONTINUE WITH</span>
                </div>

                <div class="social-buttons">
                    <button type="button" class="btn btn-social">
                        <i class="bi bi-google me-2"></i> Continue with Google
                    </button>
                    <button type="button" class="btn btn-social btn-facebook">
                        <i class="bi bi-facebook me-2"></i> Continue with Facebook
                    </button>
                </div>
                
            </form>
        </div>
    `;
}
