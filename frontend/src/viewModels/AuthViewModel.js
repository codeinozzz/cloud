import { authView } from '../views/Login/AuthView.js';
import { AuthService } from '../services/AuthService.js';
import { navigateTo } from '../router/index.js';
import { Header } from '../components/Header/Header.js';

export function createAuthViewModel(containerElement) {
    let state = {
        email: '',
        password: '',
        errorMessage: '',
        isLoading: false,
    };

    const render = () => {
        containerElement.innerHTML = authView(state);
        attachEventListeners();
    };

    const setState = (newState) => {
        state = { ...state, ...newState };
        render();
    };

    const handleInput = (event) => {
        const customInput = event.target;
        const name = customInput.getAttribute('name');
        const value = customInput.value;

        if (name) {
            state[name] = value;
            if (state.errorMessage) {
                setState({ errorMessage: '' });
            }
        }
    };

    const handleCloseModal = () => {
        localStorage.removeItem('redirectAfterLogin');
        navigateTo('#/dashboard');
    };

    const handleLogin = async (event) => {
        event.preventDefault();
        if (state.isLoading) return;

        if (!state.email || !state.password) {
            setState({ errorMessage: 'Please enter both email and password.' });
            return;
        }

        setState({ isLoading: true, errorMessage: '' });

        try {
            const { user } = await AuthService.login(state.email, state.password);
            Header.update();

            containerElement.innerHTML = successModalTemplate(user.email);

            setTimeout(() => {
                const redirectPath = localStorage.getItem('redirectAfterLogin');

                if (redirectPath) {
                    localStorage.removeItem('redirectAfterLogin');
                    navigateTo(redirectPath);
                } else {
                    const role = AuthService.getUserRole();
                    const defaultPath =
                        role?.toLowerCase() === 'admin' ? '#/admin-dashboard' : '#/dashboard';
                    navigateTo(defaultPath);
                }
            }, 1500);
        } catch (error) {
            setState({
                errorMessage: error.message || 'Login failed. Please try again.',
                isLoading: false,
            });
        }
    };

    const attachEventListeners = () => {
        const form = containerElement.querySelector('#login-form-container');
        if (!form) return;

        // Close button handler
        const closeBtn = form.querySelector('#close-auth-modal');
        if (closeBtn) {
            closeBtn.addEventListener('click', handleCloseModal);
        }

        // Navigation links handler
        form.addEventListener('click', (event) => {
            const navLink = event.target.closest('a[href^="#/"]');
            if (navLink) {
                event.preventDefault();
                const path = navLink.getAttribute('href');
                navigateTo(path);
            }
        });

        form.addEventListener('submit', handleLogin);

        const emailInput = form.querySelector('custom-input[name="email"]');
        const passwordInput = form.querySelector('custom-input[name="password"]');

        emailInput?.addEventListener('input', handleInput);
        passwordInput?.addEventListener('input', handleInput);
    };

    const successModalTemplate = (email) => `
        <div class="modal-overlay">
            <div class="modal-content text-center">
                <div style="font-size: 3rem; color: #198754;">✓</div>
                <h2>Welcome back!</h2>
                <p>Logged in as <strong>${email}</strong>.<br>Redirecting...</p>
            </div>
        </div>
    `;

    render();
}
