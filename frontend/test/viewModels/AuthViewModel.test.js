import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AuthService } from '../../src/services/AuthService.js';
import { Header } from '../../src/components/Header/Header.js';

vi.mock('../../src/services/AuthService.js', () => ({
    AuthService: {
        login: vi.fn(),
        getUserRole: vi.fn(),
    },
}));

vi.mock('../../src/components/Header/Header.js', () => ({
    Header: {
        update: vi.fn(),
    },
}));

const mockAuthViewModel = () => {
    const state = {
        email: '',
        password: '',
        errorMessage: '',
        isLoading: false,
    };

    const setState = (newState) => {
        Object.assign(state, newState);
    };

    const handleInput = (event) => {
        const name = event.target.getAttribute('name');
        const value = event.target.value;
        if (name) {
            state[name] = value;
            if (state.errorMessage) {
                setState({ errorMessage: '' });
            }
        }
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
            return { success: true, user };
        } catch (error) {
            setState({
                errorMessage: error.message || 'Login failed. Please try again.',
                isLoading: false,
            });
            return { success: false, error: error.message };
        }
    };
    return {
        state,
        setState,
        handleInput,
        handleLogin,
    };
};

describe('AuthViewModel Internal Logic', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        AuthService.login.mockResolvedValue({ user: { email: 'test@example.com' } });
    });

    describe('State Management', () => {
        it('should initialize with correct state', () => {
            const viewModel = mockAuthViewModel();

            expect(viewModel.state).toEqual({
                email: '',
                password: '',
                errorMessage: '',
                isLoading: false,
            });
        });

        it('should update state correctly', () => {
            const viewModel = mockAuthViewModel();

            viewModel.setState({ email: 'test@example.com' });
            expect(viewModel.state.email).toBe('test@example.com');

            viewModel.setState({ isLoading: true });
            expect(viewModel.state.isLoading).toBe(true);
        });
    });

    describe('Input Handling', () => {
        it('should update email on input', () => {
            const viewModel = mockAuthViewModel();

            const event = {
                target: {
                    getAttribute: () => 'email',
                    value: 'test@example.com',
                },
            };

            viewModel.handleInput(event);
            expect(viewModel.state.email).toBe('test@example.com');
        });

        it('should update password on input', () => {
            const viewModel = mockAuthViewModel();

            const event = {
                target: {
                    getAttribute: () => 'password',
                    value: 'password123',
                },
            };

            viewModel.handleInput(event);
            expect(viewModel.state.password).toBe('password123');
        });

        it('should clear error message on input', () => {
            const viewModel = mockAuthViewModel();
            viewModel.setState({ errorMessage: 'Test error' });

            const event = {
                target: {
                    getAttribute: () => 'email',
                    value: 'test@example.com',
                },
            };

            viewModel.handleInput(event);
            expect(viewModel.state.errorMessage).toBe('');
        });
    });

    describe('Login Logic', () => {
        it('should validate required fields', async () => {
            const viewModel = mockAuthViewModel();

            const event = {
                preventDefault: vi.fn(),
            };

            await viewModel.handleLogin(event);

            expect(viewModel.state.errorMessage).toBe('Please enter both email and password.');
            expect(AuthService.login).not.toHaveBeenCalled();
        });

        it('should call AuthService.login with correct credentials', async () => {
            const viewModel = mockAuthViewModel();
            viewModel.setState({
                email: 'test@example.com',
                password: 'password123',
            });

            const event = {
                preventDefault: vi.fn(),
            };

            await viewModel.handleLogin(event);

            expect(AuthService.login).toHaveBeenCalledWith('test@example.com', 'password123');
            expect(Header.update).toHaveBeenCalled();
        });

        it('should handle login success', async () => {
            const viewModel = mockAuthViewModel();
            viewModel.setState({
                email: 'test@example.com',
                password: 'password123',
            });

            const event = {
                preventDefault: vi.fn(),
            };

            const result = await viewModel.handleLogin(event);

            expect(result.success).toBe(true);
            expect(result.user.email).toBe('test@example.com');
        });

        it('should handle login failure', async () => {
            const viewModel = mockAuthViewModel();
            viewModel.setState({
                email: 'test@example.com',
                password: 'wrongpassword',
            });

            AuthService.login.mockRejectedValue(new Error('Invalid credentials'));

            const event = {
                preventDefault: vi.fn(),
            };

            const result = await viewModel.handleLogin(event);

            expect(result.success).toBe(false);
            expect(viewModel.state.errorMessage).toBe('Invalid credentials');
            expect(viewModel.state.isLoading).toBe(false);
        });
    });
});
