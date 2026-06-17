import '../../components/Input/Input.js';
import '../../components/Button/Button.js';

export function createRegisterTemplate(state) {
    const {
        name = '',
        email = '',
        password = '',
        message = '',
        error = '',
        isLoading = false,
        passwordErrors = [],
        isEmailValid = false,
    } = state;

    return `
        <div class="modal-overlay">
            <form class="modal-content" id="register-form" novalidate>
                
                <button type="button" class="btn-close" id="close-register-modal" aria-label="Close"></button>
                
                <h2 class="text-center fw-bold">Create Your Account</h2>
                <p class="text-center text-muted mb-4">Join NeighborBuy today</p>
 
                <div class="nav nav-pills auth-tabs mb-4">
                    <a class="nav-link flex-fill text-center" href="#/login">Login</a>
                    <a class="nav-link flex-fill text-center active" href="#/register" aria-current="page">Register</a>
                </div>

                ${message ? `<div class="alert alert-success">${message}</div>` : ''}
                ${error ? `<div class="alert alert-danger">${error}</div>` : ''}

                <custom-input
                    label="Full Name"
                    type="text"
                    name="name"
                    value="${name}"
                    placeholder="Enter your full name"
                    required
                ></custom-input>

                <custom-input
                    label="Email Address"
                    type="email"
                    name="email"
                    value="${email}"
                    placeholder="name@example.com"
                    required
                ></custom-input>

                <custom-input
                    label="Password"
                    type="password"
                    name="password"
                    value="${password}"
                    placeholder="Create a password (min. 6 chars)"
                    required
                ></custom-input>

                <div class="alert alert-warning small mb-3" id="password-requirements">
                    <strong>Password Requirements:</strong>
                    <ul class="mb-0 mt-2">
                        <li class="${/^.{8,}$/.test(password) ? 'text-success' : 'text-danger'}">
                            <i class="fas fa-${/^.{8,}$/.test(password) ? 'check' : 'times'}"></i> At least 8 characters
                        </li>
                        <li class="${/[A-Z]/.test(password) ? 'text-success' : 'text-danger'}">
                            <i class="fas fa-${/[A-Z]/.test(password) ? 'check' : 'times'}"></i> At least one uppercase letter
                        </li>
                        <li class="${/[a-z]/.test(password) ? 'text-success' : 'text-danger'}">
                            <i class="fas fa-${/[a-z]/.test(password) ? 'check' : 'times'}"></i> At least one lowercase letter
                        </li>
                        <li class="${/[0-9]/.test(password) ? 'text-success' : 'text-danger'}">
                            <i class="fas fa-${/[0-9]/.test(password) ? 'check' : 'times'}"></i> At least one number
                        </li>
                    </ul>
                </div>
                
                <custom-button
                    type="submit"
                    text="${isLoading ? 'Creating Account...' : 'Create Account'}"
                    variant="primary"
                    ${isLoading || !isEmailValid || passwordErrors.length > 0 ? 'disabled' : ''}
                ></custom-button>

                <div class="text-center mt-3">
                    <p class="small text-muted">Already have an account? <a href="#/login">Sign In</a></p>
                </div>
            </form>
        </div>
    `;
}
