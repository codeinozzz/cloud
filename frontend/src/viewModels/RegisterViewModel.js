import { createRegisterTemplate } from '../views/Register/RegisterTemplate.js';
import { navigateTo } from '../router/index.js';
import { Header } from '../components/Header/Header.js';

export function createRegisterViewModel(containerElement) {
    let state = {
        name: '',
        email: '',
        password: '',
        message: '',
        error: '',
        isLoading: false,
        passwordErrors: [],
        isEmailValid: true,
    };

    const validatePassword = (password) => {
        const errors = [];

        if (password.length < 8) {
            errors.push('At least 8 characters');
        }

        if (!/[A-Z]/.test(password)) {
            errors.push('At least one uppercase letter');
        }

        if (!/[a-z]/.test(password)) {
            errors.push('At least one lowercase letter');
        }

        if (!/[0-9]/.test(password)) {
            errors.push('At least one number');
        }

        return errors;
    };

    const validateEmail = (email) => {
        if (!email) return false;
        return /^[^@]+@[^@]+\.[^@]+$/.test(email);
    };

    const render = () => {
        containerElement.innerHTML = createRegisterTemplate(state);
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

            if (name === 'password') {
                updatePasswordIndicators(value);
            } else if (name === 'email') {
                const isValid = validateEmail(value);
                state.isEmailValid = isValid;
                if (state.error) {
                    setState({ error: '' });
                }
            } else if (state.error) {
                setState({ error: '' });
            }
        }
    };

    const updatePasswordIndicators = (password) => {
        const requirements = containerElement.querySelector('#password-requirements');
        if (!requirements) return;

        const hasMinLength = /^.{8,}$/.test(password);
        const hasUppercase = /[A-Z]/.test(password);
        const hasLowercase = /[a-z]/.test(password);
        const hasNumber = /[0-9]/.test(password);

        const items = requirements.querySelectorAll('li');
        if (items.length >= 4) {
            items[0].className = hasMinLength ? 'text-success' : 'text-danger';
            items[0].querySelector('i').className = `fas fa-${hasMinLength ? 'check' : 'times'}`;

            items[1].className = hasUppercase ? 'text-success' : 'text-danger';
            items[1].querySelector('i').className = `fas fa-${hasUppercase ? 'check' : 'times'}`;

            items[2].className = hasLowercase ? 'text-success' : 'text-danger';
            items[2].querySelector('i').className = `fas fa-${hasLowercase ? 'check' : 'times'}`;

            items[3].className = hasNumber ? 'text-success' : 'text-danger';
            items[3].querySelector('i').className = `fas fa-${hasNumber ? 'check' : 'times'}`;
        }

        const passwordErrors = validatePassword(password);
        state.passwordErrors = passwordErrors;
    };

    const handleCloseModal = () => {
        navigateTo('#/dashboard');
    };

    const handleRegister = async (event) => {
        event.preventDefault();
        if (state.isLoading) return;

        if (!validateEmail(state.email)) {
            setState({ error: 'Invalid email' });
            return;
        }

        const passwordErrors = validatePassword(state.password);
        if (passwordErrors.length > 0) {
            setState({ error: 'Password are not valid' });
            return;
        }

        setState({ isLoading: true, error: '', message: '' });

        try {
            const { getApiUrl } = await import('../utils/helpers.js');
            const response = await fetch(`${getApiUrl()}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: state.name,
                    email: state.email,
                    password: state.password,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setState({
                    message: data.message || 'Registration successful! Redirecting to login...',
                    isLoading: false,
                });
                Header.update();

                setTimeout(() => navigateTo('#/login'), 2000);
            } else {
                throw new Error(data.message || 'Registration failed.');
            }
        } catch (err) {
            setState({ error: err.message, isLoading: false });
        }
    };

    const attachEventListeners = () => {
        const form = containerElement.querySelector('#register-form');
        if (!form) return;

        const closeBtn = form.querySelector('#close-register-modal');
        if (closeBtn) {
            closeBtn.addEventListener('click', handleCloseModal);
        }

        form.addEventListener('click', (event) => {
            const navLink = event.target.closest('a[href^="#/"]');
            if (navLink) {
                event.preventDefault();
                const path = navLink.getAttribute('href');
                navigateTo(path);
            }
        });

        form.addEventListener('submit', handleRegister);

        form.querySelectorAll('custom-input').forEach((input) => {
            input.addEventListener('input', handleInput);
        });
    };

    render();
}
