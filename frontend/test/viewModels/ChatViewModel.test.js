import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createChatViewModel } from '../../src/viewModels/ChatViewModel.js';
import * as ChatService from '../../src/services/ChatService.js';

vi.mock('../../src/services/ChatService.js', () => ({
    getUserConversations: vi.fn(),
    getConversationByUser: vi.fn(),
    getConversationMessages: vi.fn(),
    sendMessage: vi.fn(),
    markMessagesAsRead: vi.fn(),
    initializeAbly: vi.fn(),
    subscribeToConversation: vi.fn(),
    subscribeToUserConversations: vi.fn(),
}));

describe('ChatViewModel', () => {
    let viewModel;
    let mockConversations;
    let mockMessages;
    let mockConversation;

    beforeEach(() => {
        vi.clearAllMocks();

        mockConversations = [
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
            {
                id: 'conv2',
                participants: [
                    { id: 'user1', name: 'John', lastName: 'Doe' },
                    { id: 'user3', name: 'Bob', lastName: 'Johnson' },
                ],
                lastMessage: { content: 'Hi there!' },
                lastMessageAt: new Date().toISOString(),
                unreadCount: 0,
            },
        ];

        mockMessages = [
            {
                id: 'msg1',
                sender: { id: 'user2' },
                content: 'Hello!',
                createdAt: new Date('2024-01-01T10:00:00').toISOString(),
            },
            {
                id: 'msg2',
                sender: { id: 'user1' },
                content: 'Hi!',
                createdAt: new Date('2024-01-01T10:01:00').toISOString(),
            },
        ];

        mockConversation = {
            id: 'conv1',
            participants: [
                { id: 'user1', name: 'John', lastName: 'Doe' },
                { id: 'user2', name: 'Jane', lastName: 'Smith' },
            ],
        };

        ChatService.getUserConversations.mockResolvedValue({
            conversations: mockConversations,
        });

        ChatService.getConversationByUser.mockResolvedValue(mockConversation);

        ChatService.getConversationMessages.mockResolvedValue({
            messages: mockMessages,
            hasMore: false,
        });

        ChatService.sendMessage.mockResolvedValue({
            id: 'msg3',
            sender: { id: 'user1' },
            content: 'Test message',
            createdAt: new Date().toISOString(),
        });

        ChatService.markMessagesAsRead.mockResolvedValue({ success: true });

        ChatService.initializeAbly.mockResolvedValue({
            close: vi.fn(),
        });

        ChatService.subscribeToConversation.mockReturnValue(vi.fn());
        ChatService.subscribeToUserConversations.mockReturnValue(vi.fn());

        viewModel = createChatViewModel();
    });

    afterEach(() => {
        if (viewModel) {
            viewModel.cleanup();
        }
    });

    describe('Estado inicial', () => {
        it('debe tener el estado inicial correcto', () => {
            const state = viewModel.getState();

            expect(state).toEqual({
                conversations: [],
                currentConversation: null,
                messages: [],
                loading: false,
                error: null,
                ably: null,
                unsubscribers: [],
                currentUserId: null,
                otherUser: null,
            });
        });
    });

    describe('subscribe', () => {
        it('debe permitir suscribirse a cambios de estado', async () => {
            const listener = vi.fn();
            const unsubscribe = viewModel.subscribe(listener);

            await viewModel.initialize('user1');

            expect(listener).toHaveBeenCalled();
            expect(typeof unsubscribe).toBe('function');
        });

        it('debe permitir desuscribirse', async () => {
            const listener = vi.fn();
            const unsubscribe = viewModel.subscribe(listener);

            unsubscribe();
            listener.mockClear();

            await viewModel.initialize('user1');

            expect(listener).not.toHaveBeenCalled();
        });
    });

    describe('initialize', () => {
        it('debe inicializar correctamente con un userId', async () => {
            const listener = vi.fn();
            viewModel.subscribe(listener);

            await viewModel.initialize('user1');

            const state = viewModel.getState();

            expect(state.currentUserId).toBe('user1');
            expect(state.conversations).toEqual(mockConversations);
            expect(state.loading).toBe(false);
            expect(ChatService.getUserConversations).toHaveBeenCalled();
        });

        it('debe manejar errores durante la inicialización', async () => {
            const errorMessage = 'Error al cargar conversaciones';
            ChatService.getUserConversations.mockRejectedValueOnce(new Error(errorMessage));

            await viewModel.initialize('user1');

            const state = viewModel.getState();

            expect(state.error).toBe(errorMessage);
            expect(state.loading).toBe(false);
        });

        it('debe inicializar Ably y suscribirse a actualizaciones', async () => {
            await viewModel.initialize('user1');

            expect(ChatService.initializeAbly).toHaveBeenCalled();
            expect(ChatService.subscribeToUserConversations).toHaveBeenCalledWith(
                expect.anything(),
                'user1',
                expect.any(Function)
            );
        });

        it('no debe reinicializar si ya está inicializado con el mismo usuario', async () => {
            await viewModel.initialize('user1');

            ChatService.getUserConversations.mockClear();

            await viewModel.initialize('user1');

            expect(ChatService.getUserConversations).not.toHaveBeenCalled();
        });
    });

    describe('loadConversations', () => {
        it('debe cargar conversaciones con límite y offset', async () => {
            await viewModel.initialize('user1');
            await viewModel.loadConversations(10, 5);

            expect(ChatService.getUserConversations).toHaveBeenCalledWith(10, 5);
        });
    });

    describe('openConversation', () => {
        beforeEach(async () => {
            await viewModel.initialize('user1');
        });

        it('debe abrir una conversación correctamente', async () => {
            await viewModel.openConversation('user2');

            const state = viewModel.getState();

            expect(state.currentConversation).toEqual(mockConversation);
            expect(state.messages).toEqual(mockMessages);
            expect(state.otherUser).toEqual({
                id: 'user2',
                name: 'Jane',
                lastName: 'Smith',
            });
            expect(ChatService.getConversationByUser).toHaveBeenCalledWith('user2');
            expect(ChatService.getConversationMessages).toHaveBeenCalled();
            expect(ChatService.markMessagesAsRead).toHaveBeenCalled();
        });

        it('debe ordenar mensajes por fecha de creación', async () => {
            const unorderedMessages = [
                {
                    id: 'msg2',
                    sender: { id: 'user1' },
                    content: 'Second',
                    createdAt: new Date('2024-01-01T10:02:00').toISOString(),
                },
                {
                    id: 'msg1',
                    sender: { id: 'user2' },
                    content: 'First',
                    createdAt: new Date('2024-01-01T10:01:00').toISOString(),
                },
            ];

            ChatService.getConversationMessages.mockResolvedValueOnce({
                messages: unorderedMessages,
            });

            await viewModel.openConversation('user2');

            const state = viewModel.getState();

            expect(state.messages[0].content).toBe('First');
            expect(state.messages[1].content).toBe('Second');
        });

        it('debe suscribirse a la conversación para mensajes en tiempo real', async () => {
            await viewModel.openConversation('user2');

            expect(ChatService.subscribeToConversation).toHaveBeenCalledWith(
                expect.anything(),
                'conv1',
                expect.any(Function)
            );
        });

        it('debe manejar errores al abrir conversación', async () => {
            ChatService.getConversationByUser.mockRejectedValueOnce(
                new Error('Conversación no encontrada')
            );

            await viewModel.openConversation('user2');

            const state = viewModel.getState();

            expect(state.error).toBe('Conversación no encontrada');
        });
    });

    describe('closeConversation', () => {
        it('debe cerrar la conversación actual', async () => {
            await viewModel.initialize('user1');
            await viewModel.openConversation('user2');

            viewModel.closeConversation();

            const state = viewModel.getState();

            expect(state.currentConversation).toBeNull();
            expect(state.messages).toEqual([]);
            expect(state.otherUser).toBeNull();
        });

        it('debe desuscribirse de las suscripciones activas', async () => {
            const mockUnsubscribe = vi.fn();
            ChatService.subscribeToConversation.mockReturnValueOnce(mockUnsubscribe);

            await viewModel.initialize('user1');
            await viewModel.openConversation('user2');

            viewModel.closeConversation();

            expect(mockUnsubscribe).toHaveBeenCalled();
        });
    });

    describe('sendMessage', () => {
        beforeEach(async () => {
            await viewModel.initialize('user1');
            await viewModel.openConversation('user2');
        });

        it('debe enviar un mensaje correctamente', async () => {
            const listener = vi.fn();
            viewModel.subscribe(listener);

            await viewModel.sendMessage('user2', 'Test message');

            expect(ChatService.sendMessage).toHaveBeenCalledWith({
                receiverId: 'user2',
                content: 'Test message',
                type: 'text',
                metadata: {},
            });

            const state = viewModel.getState();
            const lastMessage = state.messages[state.messages.length - 1];

            expect(lastMessage.content).toBe('Test message');
        });

        it('debe agregar mensaje temporal mientras se envía', async () => {
            let stateBeforeSend;

            ChatService.sendMessage.mockImplementationOnce(() => {
                stateBeforeSend = viewModel.getState();
                return Promise.resolve({
                    id: 'msg3',
                    sender: { id: 'user1' },
                    content: 'Test message',
                    createdAt: new Date().toISOString(),
                });
            });

            await viewModel.sendMessage('user2', 'Test message');

            const tempMessage = stateBeforeSend.messages.find((m) => m.pending === true);
            expect(tempMessage).toBeDefined();
            expect(tempMessage.content).toBe('Test message');
        });

        it('debe reemplazar mensaje temporal con mensaje real después de enviar', async () => {
            await viewModel.sendMessage('user2', 'Test message');

            const state = viewModel.getState();
            const pendingMessages = state.messages.filter((m) => m.pending === true);

            expect(pendingMessages.length).toBe(0);
        });

        it('no debe enviar mensajes vacíos', async () => {
            await viewModel.sendMessage('user2', '   ');

            expect(ChatService.sendMessage).not.toHaveBeenCalled();
        });

        it('debe manejar errores al enviar mensaje', async () => {
            ChatService.sendMessage.mockRejectedValueOnce(new Error('Error de red'));

            await expect(viewModel.sendMessage('user2', 'Test message')).rejects.toThrow(
                'Error de red'
            );

            const state = viewModel.getState();
            expect(state.error).toBe('No se pudo enviar el mensaje');
        });

        it('debe eliminar mensaje temporal si falla el envío', async () => {
            ChatService.sendMessage.mockRejectedValueOnce(new Error('Error de red'));

            const initialMessagesCount = viewModel.getState().messages.length;

            try {
                await viewModel.sendMessage('user2', 'Test message');
            } catch {
                // Expected error
            }

            const state = viewModel.getState();
            expect(state.messages.length).toBe(initialMessagesCount);
        });
    });

    describe('loadMoreMessages', () => {
        beforeEach(async () => {
            await viewModel.initialize('user1');
            await viewModel.openConversation('user2');
        });

        it('debe cargar más mensajes correctamente', async () => {
            const olderMessages = [
                {
                    id: 'msg0',
                    sender: { id: 'user2' },
                    content: 'Older message',
                    createdAt: new Date('2024-01-01T09:00:00').toISOString(),
                },
            ];

            ChatService.getConversationMessages.mockResolvedValueOnce({
                messages: olderMessages,
                hasMore: true,
            });

            const initialMessagesCount = viewModel.getState().messages.length;

            const hasMore = await viewModel.loadMoreMessages();

            const state = viewModel.getState();

            expect(state.messages.length).toBe(initialMessagesCount + 1);
            expect(state.messages[0].content).toBe('Older message');
            expect(hasMore).toBe(true);
        });

        it('debe devolver false si no hay más mensajes', async () => {
            ChatService.getConversationMessages.mockResolvedValueOnce({
                messages: [],
                hasMore: false,
            });

            const hasMore = await viewModel.loadMoreMessages();

            expect(hasMore).toBe(false);
        });

        it('no debe cargar si no hay conversación abierta', async () => {
            viewModel.closeConversation();

            ChatService.getConversationMessages.mockClear();

            const result = await viewModel.loadMoreMessages();

            expect(result).toBe(false);
            expect(ChatService.getConversationMessages).not.toHaveBeenCalled();
        });

        it('no debe cargar si ya está cargando', async () => {
            ChatService.getConversationMessages.mockImplementationOnce(
                () => new Promise((resolve) => setTimeout(() => resolve({ messages: [] }), 100))
            );

            const promise1 = viewModel.loadMoreMessages();
            const promise2 = viewModel.loadMoreMessages();

            await Promise.all([promise1, promise2]);

            expect(ChatService.getConversationMessages).toHaveBeenCalledTimes(2);
        });
    });

    describe('cleanup', () => {
        it('debe limpiar todos los recursos', async () => {
            const mockUnsubscribe = vi.fn();
            const mockAblyClose = vi.fn();

            ChatService.subscribeToConversation.mockReturnValueOnce(mockUnsubscribe);
            ChatService.initializeAbly.mockResolvedValueOnce({
                close: mockAblyClose,
            });

            await viewModel.initialize('user1');
            await viewModel.openConversation('user2');

            viewModel.cleanup();

            expect(mockUnsubscribe).toHaveBeenCalled();
            expect(mockAblyClose).toHaveBeenCalled();

            const state = viewModel.getState();

            expect(state.conversations).toEqual([]);
            expect(state.currentConversation).toBeNull();
            expect(state.messages).toEqual([]);
            expect(state.ably).toBeNull();
            expect(state.unsubscribers).toEqual([]);
        });
    });

    describe('Recepción de mensajes en tiempo real', () => {
        it('debe agregar mensajes recibidos en tiempo real', async () => {
            let onMessageCallback;

            ChatService.subscribeToConversation.mockImplementationOnce((ably, convId, callback) => {
                onMessageCallback = callback;
                return vi.fn();
            });

            await viewModel.initialize('user1');
            await viewModel.openConversation('user2');

            const newMessage = {
                id: 'msg-new',
                sender: { id: 'user2' },
                content: 'New real-time message',
                createdAt: new Date().toISOString(),
            };

            onMessageCallback(newMessage);

            const state = viewModel.getState();
            const lastMessage = state.messages[state.messages.length - 1];

            expect(lastMessage.content).toBe('New real-time message');
        });

        it('no debe agregar mensajes duplicados', async () => {
            let onMessageCallback;

            ChatService.subscribeToConversation.mockImplementationOnce((ably, convId, callback) => {
                onMessageCallback = callback;
                return vi.fn();
            });

            await viewModel.initialize('user1');
            await viewModel.openConversation('user2');

            const initialMessagesCount = viewModel.getState().messages.length;

            onMessageCallback(mockMessages[0]);

            const state = viewModel.getState();

            expect(state.messages.length).toBe(initialMessagesCount);
        });

        it('no debe agregar mensajes propios recibidos por tiempo real', async () => {
            let onMessageCallback;

            ChatService.subscribeToConversation.mockImplementationOnce((ably, convId, callback) => {
                onMessageCallback = callback;
                return vi.fn();
            });

            await viewModel.initialize('user1');
            await viewModel.openConversation('user2');

            const initialMessagesCount = viewModel.getState().messages.length;

            const ownMessage = {
                id: 'msg-own',
                sender: { id: 'user1' },
                content: 'My own message',
                createdAt: new Date().toISOString(),
            };

            onMessageCallback(ownMessage);

            const state = viewModel.getState();

            expect(state.messages.length).toBe(initialMessagesCount);
        });
    });
});
