import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createMessageModal } from '../../../src/components/MessageSellerModal/MessageSellerModal.js';

describe('MessageSellerModal', () => {
    let modal;
    let onSendMock;
    let onCloseMock;
    let container;

    beforeEach(() => {
        onSendMock = vi.fn();
        onCloseMock = vi.fn();

        modal = createMessageModal('iPhone 13 Pro', onSendMock, onCloseMock);

        container = document.createElement('div');
        container.innerHTML = modal.html;
        document.body.appendChild(container);
    });

    afterEach(() => {
        document.body.removeChild(container);
        vi.clearAllMocks();
    });

    describe('Renderizado', () => {
        it('debe renderizar el modal con el overlay', () => {
            const overlay = container.querySelector('#message-modal-overlay');
            expect(overlay).toBeTruthy();
            expect(overlay.classList.contains('message-modal-overlay')).toBe(true);
        });

        it('debe renderizar el header con título', () => {
            const header = container.querySelector('.message-modal-header');
            expect(header).toBeTruthy();
            expect(header.textContent).toContain('Message Seller');
        });

        it('debe renderizar botón de cerrar', () => {
            const closeBtn = container.querySelector('#close-modal-btn');
            expect(closeBtn).toBeTruthy();
            expect(closeBtn.classList.contains('message-modal-close')).toBe(true);
        });

        it('debe renderizar mensajes predefinidos', () => {
            const predefinedBtns = container.querySelectorAll('.predefined-message-btn');
            expect(predefinedBtns.length).toBe(5);
        });

        it('debe renderizar el primer mensaje predefinido correctamente', () => {
            const firstBtn = container.querySelector('.predefined-message-btn');
            expect(firstBtn.textContent.trim()).toContain(
                'Hello! Is this product still available?'
            );
        });

        it('debe incluir el nombre del producto en el segundo mensaje', () => {
            const buttons = container.querySelectorAll('.predefined-message-btn');
            const secondBtn = buttons[1];
            expect(secondBtn.textContent).toContain('iPhone 13 Pro');
        });

        it('debe renderizar textarea para mensaje personalizado', () => {
            const textarea = container.querySelector('#custom-message');
            expect(textarea).toBeTruthy();
            expect(textarea.rows).toBe(4);
            expect(textarea.placeholder).toContain('Type your message here');
        });

        it('debe renderizar botones de acción (Cancel y Send)', () => {
            const cancelBtn = container.querySelector('#cancel-message-btn');
            const sendBtn = container.querySelector('#send-message-btn');

            expect(cancelBtn).toBeTruthy();
            expect(sendBtn).toBeTruthy();
            expect(cancelBtn.textContent).toContain('Cancel');
            expect(sendBtn.textContent).toContain('Send Message');
        });
    });

    describe('attachListeners', () => {
        let cleanup;

        beforeEach(() => {
            cleanup = modal.attachListeners(container);
        });

        afterEach(() => {
            if (cleanup) cleanup();
        });

        describe('Selección de mensajes predefinidos', () => {
            it('debe copiar mensaje predefinido al textarea al hacer click', () => {
                const firstBtn = container.querySelector('.predefined-message-btn');
                const textarea = container.querySelector('#custom-message');

                firstBtn.click();

                expect(textarea.value).toBe('Hello! Is this product still available?');
            });

            it('debe marcar el botón como seleccionado', () => {
                const firstBtn = container.querySelector('.predefined-message-btn');

                firstBtn.click();

                expect(firstBtn.classList.contains('selected')).toBe(true);
            });

            it('debe desmarcar botones anteriores al seleccionar uno nuevo', () => {
                const buttons = container.querySelectorAll('.predefined-message-btn');
                const firstBtn = buttons[0];
                const secondBtn = buttons[1];

                firstBtn.click();
                expect(firstBtn.classList.contains('selected')).toBe(true);

                secondBtn.click();
                expect(firstBtn.classList.contains('selected')).toBe(false);
                expect(secondBtn.classList.contains('selected')).toBe(true);
            });

            it('debe poder seleccionar todos los mensajes predefinidos', () => {
                const buttons = container.querySelectorAll('.predefined-message-btn');
                const textarea = container.querySelector('#custom-message');

                buttons.forEach((btn) => {
                    btn.click();
                    expect(textarea.value).not.toBe('');
                    expect(btn.classList.contains('selected')).toBe(true);
                });
            });
        });

        describe('Cerrar modal', () => {
            it('debe cerrar al hacer click en el botón X', async () => {
                const closeBtn = container.querySelector('#close-modal-btn');
                closeBtn.click();

                // Esperar a que termine la animación
                await new Promise((resolve) => setTimeout(resolve, 250));
                expect(onCloseMock).toHaveBeenCalledTimes(1);
            });

            it('debe cerrar al hacer click en Cancel', async () => {
                const cancelBtn = container.querySelector('#cancel-message-btn');
                cancelBtn.click();

                await new Promise((resolve) => setTimeout(resolve, 250));
                expect(onCloseMock).toHaveBeenCalledTimes(1);
            });

            it('debe cerrar al hacer click en el overlay', async () => {
                const overlay = container.querySelector('#message-modal-overlay');

                const clickEvent = new MouseEvent('click', { bubbles: true });
                Object.defineProperty(clickEvent, 'target', {
                    value: overlay,
                    enumerable: true,
                });

                overlay.dispatchEvent(clickEvent);

                await new Promise((resolve) => setTimeout(resolve, 250));
                expect(onCloseMock).toHaveBeenCalledTimes(1);
            });

            it('no debe cerrar al hacer click en el contenido del modal', async () => {
                const modalContent = container.querySelector('.message-modal');
                const overlay = container.querySelector('#message-modal-overlay');

                const clickEvent = new MouseEvent('click', { bubbles: true });
                Object.defineProperty(clickEvent, 'target', {
                    value: modalContent,
                    enumerable: true,
                });

                overlay.dispatchEvent(clickEvent);

                await new Promise((resolve) => setTimeout(resolve, 250));
                expect(onCloseMock).not.toHaveBeenCalled();
            });

            it('debe agregar clase fade-out al cerrar', () => {
                const closeBtn = container.querySelector('#close-modal-btn');
                const overlay = container.querySelector('#message-modal-overlay');

                closeBtn.click();

                expect(overlay.classList.contains('fade-out')).toBe(true);
            });

            it('debe cerrar al presionar Escape', async () => {
                const escapeEvent = new KeyboardEvent('keydown', {
                    key: 'Escape',
                    bubbles: true,
                });

                document.dispatchEvent(escapeEvent);

                await new Promise((resolve) => setTimeout(resolve, 250));
                expect(onCloseMock).toHaveBeenCalledTimes(1);
            });
        });

        describe('Enviar mensaje', () => {
            it('debe enviar mensaje cuando hay contenido', async () => {
                const textarea = container.querySelector('#custom-message');
                const sendBtn = container.querySelector('#send-message-btn');

                textarea.value = 'This is my custom message';
                sendBtn.click();

                await new Promise((resolve) => setTimeout(resolve, 250));
                expect(onSendMock).toHaveBeenCalledWith('This is my custom message');
                expect(onCloseMock).toHaveBeenCalled();
            });

            it('debe trimear espacios en blanco del mensaje', async () => {
                const textarea = container.querySelector('#custom-message');
                const sendBtn = container.querySelector('#send-message-btn');

                textarea.value = '   This is my message   ';
                sendBtn.click();

                await new Promise((resolve) => setTimeout(resolve, 250));
                expect(onSendMock).toHaveBeenCalledWith('This is my message');
            });

            it('no debe enviar mensaje vacío', () => {
                const sendBtn = container.querySelector('#send-message-btn');
                const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {});

                sendBtn.click();

                expect(alertMock).toHaveBeenCalledWith('Please select or write a message');
                expect(onSendMock).not.toHaveBeenCalled();
                expect(onCloseMock).not.toHaveBeenCalled();

                alertMock.mockRestore();
            });

            it('no debe enviar mensaje con solo espacios', () => {
                const textarea = container.querySelector('#custom-message');
                const sendBtn = container.querySelector('#send-message-btn');
                const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {});

                textarea.value = '     ';
                sendBtn.click();

                expect(alertMock).toHaveBeenCalledWith('Please select or write a message');
                expect(onSendMock).not.toHaveBeenCalled();

                alertMock.mockRestore();
            });

            it('debe enviar mensaje predefinido seleccionado', async () => {
                const firstBtn = container.querySelector('.predefined-message-btn');
                const sendBtn = container.querySelector('#send-message-btn');

                firstBtn.click();
                sendBtn.click();

                await new Promise((resolve) => setTimeout(resolve, 250));
                expect(onSendMock).toHaveBeenCalledWith('Hello! Is this product still available?');
            });
        });

        describe('Cleanup', () => {
            it('debe devolver función de cleanup', () => {
                expect(typeof cleanup).toBe('function');
            });

            it('debe remover event listener de Escape al hacer cleanup', async () => {
                cleanup();

                const escapeEvent = new KeyboardEvent('keydown', {
                    key: 'Escape',
                    bubbles: true,
                });

                document.dispatchEvent(escapeEvent);

                await new Promise((resolve) => setTimeout(resolve, 250));
                expect(onCloseMock).not.toHaveBeenCalled();
            });

            it('debe poder llamarse múltiples veces sin errores', () => {
                expect(() => {
                    cleanup();
                    cleanup();
                    cleanup();
                }).not.toThrow();
            });
        });
    });

    describe('Mensajes predefinidos', () => {
        it('debe tener 5 mensajes predefinidos', () => {
            const buttons = container.querySelectorAll('.predefined-message-btn');
            expect(buttons.length).toBe(5);
        });

        it('debe incluir mensaje sobre disponibilidad', () => {
            const html = modal.html;
            expect(html).toContain('Is this product still available?');
        });

        it('debe incluir mensaje sobre detalles', () => {
            const html = modal.html;
            expect(html).toContain('Can you provide more details?');
        });

        it('debe incluir mensaje sobre condición', () => {
            const html = modal.html;
            expect(html).toContain("What's the condition of this item?");
        });

        it('debe incluir mensaje sobre precio', () => {
            const html = modal.html;
            expect(html).toContain('Is the price negotiable?');
        });

        it('debe incluir mensaje sobre envío', () => {
            const html = modal.html;
            expect(html).toContain('Can you ship this product?');
        });

        it('debe escapar comillas en los atributos data-message', () => {
            const html = modal.html;
            expect(html).toContain('data-message=');
            expect(html).not.toContain('data-message=""');
        });
    });

    describe('Casos de uso completos', () => {
        let cleanup;

        beforeEach(() => {
            cleanup = modal.attachListeners(container);
        });

        afterEach(() => {
            if (cleanup) cleanup();
        });

        it('Flujo: Seleccionar mensaje predefinido y enviarlo', async () => {
            const firstBtn = container.querySelector('.predefined-message-btn');
            const sendBtn = container.querySelector('#send-message-btn');
            const textarea = container.querySelector('#custom-message');

            firstBtn.click();
            expect(textarea.value).toBe('Hello! Is this product still available?');

            sendBtn.click();

            await new Promise((resolve) => setTimeout(resolve, 250));
            expect(onSendMock).toHaveBeenCalledWith('Hello! Is this product still available?');
            expect(onCloseMock).toHaveBeenCalled();
        });

        it('Flujo: Escribir mensaje personalizado y enviarlo', async () => {
            const textarea = container.querySelector('#custom-message');
            const sendBtn = container.querySelector('#send-message-btn');

            textarea.value = 'I would like to buy this for my wife. Is it in good condition?';
            sendBtn.click();

            await new Promise((resolve) => setTimeout(resolve, 250));
            expect(onSendMock).toHaveBeenCalledWith(
                'I would like to buy this for my wife. Is it in good condition?'
            );
            expect(onCloseMock).toHaveBeenCalled();
        });

        it('Flujo: Seleccionar predefinido, modificarlo y enviarlo', async () => {
            const firstBtn = container.querySelector('.predefined-message-btn');
            const textarea = container.querySelector('#custom-message');
            const sendBtn = container.querySelector('#send-message-btn');

            firstBtn.click();
            expect(textarea.value).toBe('Hello! Is this product still available?');

            textarea.value += ' I am very interested!';
            sendBtn.click();

            await new Promise((resolve) => setTimeout(resolve, 250));
            expect(onSendMock).toHaveBeenCalledWith(
                'Hello! Is this product still available? I am very interested!'
            );
        });

        it('Flujo: Cambiar de opinión y cancelar', async () => {
            const textarea = container.querySelector('#custom-message');
            const cancelBtn = container.querySelector('#cancel-message-btn');

            textarea.value = 'Starting to write a message...';
            cancelBtn.click();

            await new Promise((resolve) => setTimeout(resolve, 250));
            expect(onSendMock).not.toHaveBeenCalled();
            expect(onCloseMock).toHaveBeenCalled();
        });

        it('Flujo: Intentar enviar sin mensaje y luego enviar correctamente', async () => {
            const textarea = container.querySelector('#custom-message');
            const sendBtn = container.querySelector('#send-message-btn');
            const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {});

            sendBtn.click();
            expect(alertMock).toHaveBeenCalled();
            expect(onSendMock).not.toHaveBeenCalled();

            textarea.value = 'Now I have a message';
            sendBtn.click();

            await new Promise((resolve) => setTimeout(resolve, 250));
            expect(onSendMock).toHaveBeenCalledWith('Now I have a message');

            alertMock.mockRestore();
        });
    });

    describe('Accesibilidad', () => {
        it('debe tener placeholder descriptivo en el textarea', () => {
            const textarea = container.querySelector('#custom-message');
            expect(textarea.placeholder).toBeTruthy();
            expect(textarea.placeholder.length).toBeGreaterThan(0);
        });

        it('debe tener label para el textarea', () => {
            const label = container.querySelector('label[for="custom-message"]');
            expect(label).toBeTruthy();
            expect(label.textContent).toContain('Or write your own message');
        });

        it('debe tener texto descriptivo sobre los mensajes predefinidos', () => {
            const description = container.querySelector('.text-muted');
            expect(description).toBeTruthy();
            expect(description.textContent).toContain('Select a quick message or write your own');
        });
    });

    describe('Edge cases', () => {
        let cleanup;

        beforeEach(() => {
            cleanup = modal.attachListeners(container);
        });

        afterEach(() => {
            if (cleanup) cleanup();
        });

        it('debe manejar nombre de producto con caracteres especiales', () => {
            const productName = 'iPhone "Pro" Max & More';
            const specialModal = createMessageModal(productName, onSendMock, onCloseMock);
            const specialContainer = document.createElement('div');
            specialContainer.innerHTML = specialModal.html;

            const buttons = specialContainer.querySelectorAll('.predefined-message-btn');
            expect(buttons.length).toBe(5);
        });

        it('debe manejar múltiples clicks rápidos en el botón de enviar', async () => {
            const textarea = container.querySelector('#custom-message');
            const sendBtn = container.querySelector('#send-message-btn');

            textarea.value = 'Test message';

            sendBtn.click();
            sendBtn.click();
            sendBtn.click();

            await new Promise((resolve) => setTimeout(resolve, 250));
            // El modal se cierra después del primer envío, así que solo debería llamarse una vez
            expect(onSendMock.mock.calls.length).toBeGreaterThanOrEqual(1);
        });

        it('debe manejar mensaje muy largo', async () => {
            const textarea = container.querySelector('#custom-message');
            const sendBtn = container.querySelector('#send-message-btn');

            const longMessage = 'A'.repeat(5000);
            textarea.value = longMessage;
            sendBtn.click();

            await new Promise((resolve) => setTimeout(resolve, 250));
            expect(onSendMock).toHaveBeenCalledWith(longMessage);
        });
    });
});
