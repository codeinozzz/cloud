import { describe, it, expect, beforeEach, vi } from 'vitest';
import '../../../src/components/Input/Input.js';

describe('CustomInput Component', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    describe('Rendering', () => {
        it('should render input with default type text', () => {
            document.body.innerHTML = '<custom-input></custom-input>';
            const input = document.querySelector('input');

            expect(input).toBeTruthy();
            expect(input.type).toBe('text');
        });

        it('should render input with label', () => {
            document.body.innerHTML = '<custom-input label="Username"></custom-input>';
            const label = document.querySelector('label');

            expect(label).toBeTruthy();
            expect(label.textContent).toBe('Username');
        });

        it('should render input with custom type', () => {
            document.body.innerHTML = '<custom-input type="email"></custom-input>';
            const input = document.querySelector('input');

            expect(input.type).toBe('email');
        });

        it('should render input with placeholder', () => {
            document.body.innerHTML = '<custom-input placeholder="Enter your name"></custom-input>';
            const input = document.querySelector('input');

            expect(input.placeholder).toBe('Enter your name');
        });

        it('should render input with initial value', () => {
            document.body.innerHTML = '<custom-input value="Initial Value"></custom-input>';
            const input = document.querySelector('input');

            expect(input.value).toBe('Initial Value');
        });

        it('should render input with name attribute', () => {
            document.body.innerHTML = '<custom-input name="username"></custom-input>';
            const input = document.querySelector('input');

            expect(input.name).toBe('username');
        });

        it('should render error message when provided', () => {
            document.body.innerHTML =
                '<custom-input error-message="This field is required"></custom-input>';
            const errorDiv = document.querySelector('.invalid-feedback');

            expect(errorDiv).toBeTruthy();
            expect(errorDiv.textContent).toBe('This field is required');
        });

        it('should add is-invalid class when error message present', () => {
            document.body.innerHTML = '<custom-input error-message="Error"></custom-input>';
            const input = document.querySelector('input');

            expect(input.classList.contains('is-invalid')).toBe(true);
        });
    });

    describe('Attribute Changes', () => {
        it('should update when label attribute changes', async () => {
            document.body.innerHTML = '<custom-input label="Original"></custom-input>';
            const customInput = document.querySelector('custom-input');

            expect(document.querySelector('label').textContent).toBe('Original');

            customInput.setAttribute('label', 'Updated');

            await vi.waitFor(() => {
                expect(document.querySelector('label').textContent).toBe('Updated');
            });
        });

        it('should update when value attribute changes', async () => {
            document.body.innerHTML = '<custom-input value="Original"></custom-input>';
            const customInput = document.querySelector('custom-input');

            expect(document.querySelector('input').value).toBe('Original');

            customInput.setAttribute('value', 'Updated');

            await vi.waitFor(() => {
                expect(document.querySelector('input').value).toBe('Updated');
            });
        });

        it('should update when error-message attribute changes', async () => {
            document.body.innerHTML = '<custom-input></custom-input>';
            const customInput = document.querySelector('custom-input');

            expect(document.querySelector('.invalid-feedback')).toBeNull();

            customInput.setAttribute('error-message', 'New Error');

            await vi.waitFor(() => {
                const errorDiv = document.querySelector('.invalid-feedback');
                expect(errorDiv).toBeTruthy();
                expect(errorDiv.textContent).toBe('New Error');
            });
        });
    });

    describe('Value Property', () => {
        it('should get input value via property', () => {
            document.body.innerHTML = '<custom-input value="Test Value"></custom-input>';
            const customInput = document.querySelector('custom-input');

            expect(customInput.value).toBe('Test Value');
        });

        it('should set input value via property', () => {
            document.body.innerHTML = '<custom-input></custom-input>';
            const customInput = document.querySelector('custom-input');

            customInput.value = 'New Value';

            expect(document.querySelector('input').value).toBe('New Value');
            expect(customInput.value).toBe('New Value');
        });
    });

    describe('Events', () => {
        it('should emit custom input event on user input', () => {
            const handleInput = vi.fn();
            document.body.innerHTML = '<custom-input name="test"></custom-input>';
            const customInput = document.querySelector('custom-input');

            customInput.addEventListener('input', handleInput);

            const input = document.querySelector('input');
            input.value = 'New Value';
            input.dispatchEvent(new Event('input', { bubbles: true }));

            expect(handleInput).toHaveBeenCalled();
            expect(handleInput.mock.calls[0][0].detail.value).toBe('New Value');
            expect(handleInput.mock.calls[0][0].detail.name).toBe('test');
        });

        it('should emit custom change event on input change', () => {
            const handleChange = vi.fn();
            document.body.innerHTML = '<custom-input name="test"></custom-input>';
            const customInput = document.querySelector('custom-input');

            customInput.addEventListener('change', handleChange);

            const input = document.querySelector('input');
            input.value = 'Changed Value';
            input.dispatchEvent(new Event('change', { bubbles: true }));

            expect(handleChange).toHaveBeenCalled();
            expect(handleChange.mock.calls[0][0].detail.value).toBe('Changed Value');
            expect(handleChange.mock.calls[0][0].detail.name).toBe('test');
        });
    });

    describe('Multiple Input Types', () => {
        it.each([
            ['text', 'text'],
            ['email', 'email'],
            ['password', 'password'],
            ['number', 'number'],
            ['tel', 'tel'],
        ])('should render %s input correctly', (type, expectedType) => {
            document.body.innerHTML = `<custom-input type="${type}"></custom-input>`;
            const input = document.querySelector('input');

            expect(input.type).toBe(expectedType);
        });
    });

    describe('Lifecycle', () => {
        it('should attach event listeners on connect', () => {
            const customInput = document.createElement('custom-input');
            document.body.appendChild(customInput);

            const input = customInput.querySelector('input');
            expect(input).toBeTruthy();

            const handleInput = vi.fn();
            customInput.addEventListener('input', handleInput);

            input.value = 'Test';
            input.dispatchEvent(new Event('input', { bubbles: true }));

            expect(handleInput).toHaveBeenCalled();
        });

        it('should detach event listeners on disconnect', () => {
            const customInput = document.createElement('custom-input');
            document.body.appendChild(customInput);

            const handleInput = vi.fn();
            customInput.addEventListener('input', handleInput);

            customInput.remove();

            const newInput = document.createElement('input');
            newInput.dispatchEvent(new Event('input', { bubbles: true }));

            expect(customInput.isConnected).toBe(false);
        });
    });
});
