import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ChatView } from '../../../src/views/Chat/ChatView.js';
import { createChatViewModel } from '../../../src/viewModels/ChatViewModel.js';
import * as AuthService from '../../../src/services/AuthService.js';

vi.mock('../../../src/services/AuthService.js', () => ({
    getUserId: vi.fn(),
}));

vi.mock('../../../src/viewModels/ChatViewModel.js', () => ({
    createChatViewModel: vi.fn(),
}));

describe('ChatView', () => {
    let mockViewModel;
    let container;

    beforeEach(() => {
        container = document.createElement('div');
        container.id = 'router-view';
        document.body.appendChild(container);

        mockViewModel = {
            subscribe: vi.fn().mockImplementation(() => vi.fn()),
            getState: vi.fn().mockReturnValue({
                conversations: [],
                currentConversation: null,
                messages: [],
                loading: false,
                error: null,
                currentUserId: 'user1',
                otherUser: null,
            }),
            initialize: vi.fn().mockResolvedValue(undefined),
            openConversation: vi.fn().mockResolvedValue(undefined),
            closeConversation: vi.fn(),
            sendMessage: vi.fn().mockResolvedValue({
                id: 'msg1',
                content: 'Test message',
            }),
            cleanup: vi.fn(),
            loadMoreMessages: vi.fn().mockResolvedValue(false),
        };

        createChatViewModel.mockReturnValue(mockViewModel);
        AuthService.getUserId.mockReturnValue('user1');
    });

    afterEach(() => {
        ChatView.cleanup();
        if (document.body.contains(container)) {
            document.body.removeChild(container);
        }
        vi.clearAllMocks();
    });

    describe('render', () => {
        it('debe renderizar el mensaje de error si no hay usuario', async () => {
            AuthService.getUserId.mockReturnValueOnce(null);

            const html = await ChatView.render();

            expect(html).toContain('Please log in to access chat');
        });

        it('debe crear el viewModel y suscribirse', async () => {
            await ChatView.render();

            expect(createChatViewModel).toHaveBeenCalled();
            expect(mockViewModel.subscribe).toHaveBeenCalled();
            expect(mockViewModel.initialize).toHaveBeenCalledWith('user1');
        });

        it('debe renderizar la vista de chat vacía', async () => {
            const html = await ChatView.render();

            expect(html).toContain('chat-container');
            expect(html).toContain('Messages');
            expect(html).toContain('Select a conversation to start');
        });

        it('debe mostrar spinner cuando está cargando', async () => {
            mockViewModel.getState.mockReturnValue({
                conversations: [],
                currentConversation: null,
                messages: [],
                loading: true,
                error: null,
                currentUserId: 'user1',
                otherUser: null,
            });

            const html = await ChatView.render();

            expect(html).toContain('Loading...');
            expect(html).toContain('fa-spinner');
        });

        it('debe mostrar lista de conversaciones', async () => {
            mockViewModel.getState.mockReturnValue({
                conversations: [
                    {
                        id: 'conv1',
                        participants: [
                            { id: 'user1', name: 'John', lastName: 'Doe' },
                            { id: 'user2', name: 'Jane', lastName: 'Smith' },
                        ],
                        lastMessage: { content: 'Hello!' },
                        lastMessageAt: new Date().toISOString(),
                        unreadCount: 2,
                    },
                ],
                currentConversation: null,
                messages: [],
                loading: false,
                error: null,
                currentUserId: 'user1',
                otherUser: null,
            });

            const html = await ChatView.render();

            expect(html).toContain('Jane Smith');
            expect(html).toContain('Hello!');
            expect(html).toContain('unread-badge');
            expect(html).toContain('2');
        });

        it('debe mostrar estado vacío cuando no hay conversaciones', async () => {
            const html = await ChatView.render();

            expect(html).toContain('No conversations yet');
        });
    });

    describe('afterRender', () => {
        beforeEach(async () => {
            await ChatView.render();
            container.innerHTML = await ChatView.render();
        });

        it('debe configurar event listeners', async () => {
            await ChatView.afterRender();

            const clickEvent = new MouseEvent('click', { bubbles: true });
            container.dispatchEvent(clickEvent);

            expect(true).toBe(true);
        });

        it('debe abrir conversación si se proporciona userId en params', async () => {
            await ChatView.afterRender({ userId: 'user2' });

            expect(mockViewModel.openConversation).toHaveBeenCalledWith('user2');
        });

        it('no debe abrir conversación si no hay userId en params', async () => {
            await ChatView.afterRender({});

            expect(mockViewModel.openConversation).not.toHaveBeenCalled();
        });
    });

    describe('Interacciones del usuario', () => {
        beforeEach(async () => {
            mockViewModel.getState.mockReturnValue({
                conversations: [
                    {
                        id: 'conv1',
                        participants: [
                            { id: 'user1', name: 'John', lastName: 'Doe' },
                            { id: 'user2', name: 'Jane', lastName: 'Smith' },
                        ],
                        lastMessage: { content: 'Hello!' },
                        lastMessageAt: new Date().toISOString(),
                        unreadCount: 0,
                    },
                ],
                currentConversation: null,
                messages: [],
                loading: false,
                error: null,
                currentUserId: 'user1',
                otherUser: null,
            });

            const html = await ChatView.render();
            container.innerHTML = html;
            await ChatView.afterRender();
        });

        it('debe abrir conversación al hacer click en un item', async () => {
            const conversationItem = container.querySelector('.conversation-item');
            expect(conversationItem).toBeTruthy();

            conversationItem.click();

            expect(mockViewModel.openConversation).toHaveBeenCalledWith('user2');
        });
    });

    describe('Vista de conversación abierta', () => {
        beforeEach(async () => {
            mockViewModel.getState.mockReturnValue({
                conversations: [
                    {
                        id: 'conv1',
                        participants: [
                            { id: 'user1', name: 'John', lastName: 'Doe' },
                            { id: 'user2', name: 'Jane', lastName: 'Smith' },
                        ],
                        lastMessage: { content: 'Hello!' },
                        lastMessageAt: new Date().toISOString(),
                        unreadCount: 0,
                    },
                ],
                currentConversation: {
                    id: 'conv1',
                    participants: [
                        { id: 'user1', name: 'John', lastName: 'Doe' },
                        { id: 'user2', name: 'Jane', lastName: 'Smith' },
                    ],
                },
                messages: [
                    {
                        id: 'msg1',
                        sender: { id: 'user2' },
                        content: 'Hello!',
                        createdAt: new Date().toISOString(),
                    },
                    {
                        id: 'msg2',
                        sender: { id: 'user1' },
                        content: 'Hi there!',
                        createdAt: new Date().toISOString(),
                    },
                ],
                loading: false,
                error: null,
                currentUserId: 'user1',
                otherUser: { id: 'user2', name: 'Jane', lastName: 'Smith' },
            });

            const html = await ChatView.render();
            container.innerHTML = html;
            await ChatView.afterRender();
        });

        it('debe renderizar header de conversación con nombre del usuario', () => {
            expect(container.textContent).toContain('Jane Smith');
        });

        it('debe renderizar mensajes correctamente', () => {
            expect(container.textContent).toContain('Hello!');
            expect(container.textContent).toContain('Hi there!');
        });

        it('debe mostrar botón de regresar', () => {
            const backBtn = container.querySelector('#back-to-conversations');
            expect(backBtn).toBeTruthy();
        });

        it('debe mostrar input de mensaje', () => {
            const messageInput = container.querySelector('#message-input');
            expect(messageInput).toBeTruthy();
        });

        it('debe mostrar botón de enviar', () => {
            const sendBtn = container.querySelector('#send-button');
            expect(sendBtn).toBeTruthy();
        });

        it('debe aplicar clase conversation-open al container', () => {
            const chatContainer = container.querySelector('.chat-container');
            expect(chatContainer.classList.contains('conversation-open')).toBe(true);
        });

        it('debe distinguir mensajes propios de mensajes ajenos', () => {
            const myMessages = container.querySelectorAll('.message-mine');
            const theirMessages = container.querySelectorAll('.message-theirs');

            expect(myMessages.length).toBe(1);
            expect(theirMessages.length).toBe(1);
        });
    });

    describe('Envío de mensajes', () => {
        beforeEach(async () => {
            mockViewModel.getState.mockReturnValue({
                conversations: [],
                currentConversation: {
                    id: 'conv1',
                    participants: [
                        { id: 'user1', name: 'John', lastName: 'Doe' },
                        { id: 'user2', name: 'Jane', lastName: 'Smith' },
                    ],
                },
                messages: [],
                loading: false,
                error: null,
                currentUserId: 'user1',
                otherUser: { id: 'user2', name: 'Jane', lastName: 'Smith' },
            });

            const html = await ChatView.render();
            container.innerHTML = html;
            await ChatView.afterRender();
        });

        it('debe enviar mensaje al hacer click en el botón', async () => {
            const messageInput = container.querySelector('#message-input');
            const sendBtn = container.querySelector('#send-button');

            messageInput.value = 'Test message';
            sendBtn.click();

            await new Promise((resolve) => setTimeout(resolve, 0));

            expect(mockViewModel.sendMessage).toHaveBeenCalledWith('user2', 'Test message');
        });

        it('debe enviar mensaje al presionar Enter', async () => {
            const messageInput = container.querySelector('#message-input');

            messageInput.value = 'Test message';

            const enterEvent = new KeyboardEvent('keypress', {
                key: 'Enter',
                bubbles: true,
            });

            messageInput.dispatchEvent(enterEvent);

            await new Promise((resolve) => setTimeout(resolve, 0));

            expect(mockViewModel.sendMessage).toHaveBeenCalledWith('user2', 'Test message');
        });

        it('no debe enviar mensaje vacío', async () => {
            const messageInput = container.querySelector('#message-input');
            const sendBtn = container.querySelector('#send-button');

            messageInput.value = '   ';
            sendBtn.click();

            await new Promise((resolve) => setTimeout(resolve, 0));

            expect(mockViewModel.sendMessage).not.toHaveBeenCalled();
        });

        it('debe limpiar el input después de enviar', async () => {
            const messageInput = container.querySelector('#message-input');
            const sendBtn = container.querySelector('#send-button');

            messageInput.value = 'Test message';
            sendBtn.click();

            await new Promise((resolve) => setTimeout(resolve, 0));

            expect(messageInput.value).toBe('');
        });

        it('no debe enviar mensaje si ya hay uno enviándose', async () => {
            const messageInput = container.querySelector('#message-input');
            const sendBtn = container.querySelector('#send-button');

            mockViewModel.sendMessage.mockImplementationOnce(
                () => new Promise((resolve) => setTimeout(() => resolve({ id: 'msg1' }), 100))
            );

            messageInput.value = 'First message';
            sendBtn.click();

            messageInput.value = 'Second message';
            sendBtn.click();

            await new Promise((resolve) => setTimeout(resolve, 150));

            expect(mockViewModel.sendMessage).toHaveBeenCalledTimes(1);
        });

        it('debe restaurar el mensaje en el input si falla el envío', async () => {
            mockViewModel.sendMessage.mockRejectedValueOnce(new Error('Error de red'));

            const messageInput = container.querySelector('#message-input');
            const sendBtn = container.querySelector('#send-button');

            messageInput.value = 'Test message';
            sendBtn.click();

            await new Promise((resolve) => setTimeout(resolve, 50));

            expect(messageInput.value).toBe('Test message');
        });
    });

    describe('Navegación', () => {
        beforeEach(async () => {
            mockViewModel.getState.mockReturnValue({
                conversations: [],
                currentConversation: {
                    id: 'conv1',
                    participants: ['user1', 'user2'],
                },
                messages: [],
                loading: false,
                error: null,
                currentUserId: 'user1',
                otherUser: { id: 'user2', name: 'Jane', lastName: 'Smith' },
            });

            const html = await ChatView.render();
            container.innerHTML = html;
            await ChatView.afterRender();
        });

        it('debe cerrar conversación al hacer click en botón de regresar', () => {
            const backBtn = container.querySelector('#back-to-conversations');
            backBtn.click();

            expect(mockViewModel.closeConversation).toHaveBeenCalled();
        });
    });

    describe('Mensajes pendientes', () => {
        it('debe mostrar indicador de mensaje pendiente', async () => {
            mockViewModel.getState.mockReturnValue({
                conversations: [],
                currentConversation: {
                    id: 'conv1',
                    participants: ['user1', 'user2'],
                },
                messages: [
                    {
                        id: 'temp-123',
                        sender: { id: 'user1' },
                        content: 'Sending...',
                        createdAt: new Date().toISOString(),
                        pending: true,
                    },
                ],
                loading: false,
                error: null,
                currentUserId: 'user1',
                otherUser: { id: 'user2', name: 'Jane', lastName: 'Smith' },
            });

            const html = await ChatView.render();
            container.innerHTML = html;

            const pendingMessage = container.querySelector('.message.pending');
            expect(pendingMessage).toBeTruthy();
        });
    });

    describe('Manejo de errores', () => {
        it('debe mostrar notificación de error', async () => {
            mockViewModel.getState.mockReturnValue({
                conversations: [],
                currentConversation: null,
                messages: [],
                loading: false,
                error: 'Error al cargar conversaciones',
                currentUserId: 'user1',
                otherUser: null,
            });

            const html = await ChatView.render();

            expect(html).toContain('error-notification');
            expect(html).toContain('Error al cargar conversaciones');
        });
    });

    describe('cleanup', () => {
        it('debe limpiar recursos correctamente', async () => {
            await ChatView.render();
            ChatView.cleanup();

            expect(mockViewModel.cleanup).toHaveBeenCalled();
        });

        it('debe desuscribirse del viewModel', async () => {
            const mockUnsubscribe = vi.fn();
            mockViewModel.subscribe.mockReturnValueOnce(mockUnsubscribe);

            await ChatView.render();
            ChatView.cleanup();

            expect(mockUnsubscribe).toHaveBeenCalled();
        });

        it('debe poder llamarse múltiples veces sin errores', async () => {
            await ChatView.render();
            ChatView.cleanup();
            ChatView.cleanup();

            expect(true).toBe(true);
        });
    });

    describe('Formato de nombres de usuario', () => {
        it('debe mostrar nombre completo cuando está disponible', async () => {
            mockViewModel.getState.mockReturnValue({
                conversations: [
                    {
                        id: 'conv1',
                        participants: [
                            { id: 'user1' },
                            { id: 'user2', name: 'Jane', lastName: 'Smith' },
                        ],
                        lastMessage: { content: 'Hello!' },
                    },
                ],
                currentConversation: null,
                messages: [],
                loading: false,
                error: null,
                currentUserId: 'user1',
                otherUser: null,
            });

            const html = await ChatView.render();

            expect(html).toContain('Jane Smith');
        });

        it('debe mostrar email si no hay nombre', async () => {
            mockViewModel.getState.mockReturnValue({
                conversations: [
                    {
                        id: 'conv1',
                        participants: [{ id: 'user1' }, { id: 'user2', email: 'jane@example.com' }],
                        lastMessage: { content: 'Hello!' },
                    },
                ],
                currentConversation: null,
                messages: [],
                loading: false,
                error: null,
                currentUserId: 'user1',
                otherUser: null,
            });

            const html = await ChatView.render();

            expect(html).toContain('jane@example.com');
        });

        it('debe mostrar ID truncado si no hay nombre ni email', async () => {
            mockViewModel.getState.mockReturnValue({
                conversations: [
                    {
                        id: 'conv1',
                        participants: [{ id: 'user1' }, { id: 'user2-very-long-id-here' }],
                        lastMessage: { content: 'Hello!' },
                    },
                ],
                currentConversation: null,
                messages: [],
                loading: false,
                error: null,
                currentUserId: 'user1',
                otherUser: null,
            });

            const html = await ChatView.render();

            expect(html).toContain('User user2-ve');
        });
    });

    describe('Contadores de mensajes no leídos', () => {
        it('debe mostrar badge de mensajes no leídos', async () => {
            mockViewModel.getState.mockReturnValue({
                conversations: [
                    {
                        id: 'conv1',
                        participants: [{ id: 'user1' }, { id: 'user2', name: 'Jane' }],
                        lastMessage: { content: 'Hello!' },
                        unreadCount: 5,
                    },
                ],
                currentConversation: null,
                messages: [],
                loading: false,
                error: null,
                currentUserId: 'user1',
                otherUser: null,
            });

            const html = await ChatView.render();

            expect(html).toContain('unread-badge');
            expect(html).toContain('5');
        });

        it('no debe mostrar badge si no hay mensajes no leídos', async () => {
            mockViewModel.getState.mockReturnValue({
                conversations: [
                    {
                        id: 'conv1',
                        participants: [{ id: 'user1' }, { id: 'user2', name: 'Jane' }],
                        lastMessage: { content: 'Hello!' },
                        unreadCount: 0,
                    },
                ],
                currentConversation: null,
                messages: [],
                loading: false,
                error: null,
                currentUserId: 'user1',
                otherUser: null,
            });

            const html = await ChatView.render();

            expect(html).not.toContain('unread-badge');
        });
    });
});
