import {
    getUserConversations,
    getConversationByUser,
    getConversationMessages,
    sendMessage,
    markMessagesAsRead,
    initializeAbly,
    subscribeToConversation,
    subscribeToUserConversations,
} from '../services/ChatService.js';

export const createChatViewModel = () => {
    let state = {
        conversations: [],
        currentConversation: null,
        messages: [],
        loading: false,
        error: null,
        ably: null,
        unsubscribers: [],
        currentUserId: null,
        otherUser: null,
    };

    const listeners = new Set();
    let isLoadingConversations = false;
    let isOpeningConversation = false;
    let conversationsReloadTimer = null;
    const pendingMessagesMap = new Map();

    const notify = () => {
        listeners.forEach((listener) => listener(state));
    };

    const updateState = (updates) => {
        state = { ...state, ...updates };
        notify();
    };

    const scheduleConversationsReload = (delay = 1000) => {
        if (conversationsReloadTimer) {
            clearTimeout(conversationsReloadTimer);
        }

        conversationsReloadTimer = setTimeout(() => {
            if (!isLoadingConversations) {
                loadConversationsInternal().catch((err) =>
                    console.warn('Background conversation reload failed:', err)
                );
            }
        }, delay);
    };

    const loadConversationsInternal = async (limit = 20, skip = 0) => {
        if (isLoadingConversations) return;

        isLoadingConversations = true;

        try {
            const response = await getUserConversations(limit, skip);
            const conversationsData = response.conversations || [];

            updateState({
                conversations: conversationsData,
                loading: false,
            });
        } catch (error) {
            console.error('Error loading conversations:', error);
            updateState({
                error: error.message,
                loading: false,
            });
        } finally {
            isLoadingConversations = false;
        }
    };

    const getMessageId = (message) => message.id || message._id;

    const messageExists = (messages, messageId) =>
        messages.some((m) => getMessageId(m) === messageId);

    const getOtherParticipant = (conversation, currentUserId) => {
        if (!conversation || !conversation.participants) return null;

        const otherP = conversation.participants.find((p) => {
            const participantId = typeof p === 'string' ? p : p.id;
            return participantId !== currentUserId;
        });

        if (otherP && typeof otherP === 'object' && otherP.id) {
            return otherP;
        }

        return null;
    };

    return {
        subscribe: (listener) => {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },

        getState: () => state,

        initialize: async (userId) => {
            if (state.currentUserId === userId && state.conversations.length > 0) {
                return;
            }

            try {
                updateState({ loading: true, error: null, currentUserId: userId });

                await loadConversationsInternal();

                try {
                    const ably = await initializeAbly();
                    updateState({ ably });

                    const unsubscribeConversations = subscribeToUserConversations(
                        ably,
                        userId,
                        () => {
                            scheduleConversationsReload(1500);
                        }
                    );

                    updateState({
                        unsubscribers: [unsubscribeConversations],
                    });
                } catch (ablyError) {
                    console.warn('Could not initialize real-time updates:', ablyError);
                }

                updateState({ loading: false });
            } catch (error) {
                console.error('Error initializing chat:', error);
                updateState({ error: error.message, loading: false });
            }
        },

        loadConversations: async (limit = 20, skip = 0) => {
            await loadConversationsInternal(limit, skip);
        },

        openConversation: async (userId) => {
            if (isOpeningConversation) return;

            isOpeningConversation = true;

            try {
                if (conversationsReloadTimer) {
                    clearTimeout(conversationsReloadTimer);
                    conversationsReloadTimer = null;
                }

                state.unsubscribers.forEach((unsub) => {
                    if (typeof unsub === 'function') unsub();
                });

                updateState({
                    loading: true,
                    error: null,
                    unsubscribers: [],
                    messages: [],
                });

                pendingMessagesMap.clear();

                const conversation = await getConversationByUser(userId);
                const conversationId = conversation.id || conversation._id;

                let fullConversation = state.conversations.find((c) => c.id === conversationId);
                if (!fullConversation) {
                    fullConversation = conversation;
                }

                const otherParticipant = getOtherParticipant(fullConversation, state.currentUserId);

                const messagesResponse = await getConversationMessages(conversationId);

                let messagesList = messagesResponse.messages || [];
                messagesList = messagesList.sort(
                    (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
                );

                const newState = {
                    currentConversation: conversation,
                    messages: messagesList,
                    otherUser: typeof otherParticipant === 'object' ? otherParticipant : null,
                    loading: false,
                };

                if (state.ably) {
                    const unsubscribe = subscribeToConversation(
                        state.ably,
                        conversationId,
                        (newMessage) => {
                            const messageId = getMessageId(newMessage);

                            if (pendingMessagesMap.has(messageId)) {
                                return;
                            }

                            if (messageExists(state.messages, messageId)) {
                                return;
                            }

                            const senderId = newMessage.sender?.id || newMessage.senderId;
                            const isOwnMessage = senderId === state.currentUserId;

                            if (isOwnMessage) {
                                return;
                            }

                            updateState({
                                messages: [...state.messages, newMessage],
                            });
                        }
                    );
                    newState.unsubscribers = [unsubscribe];
                }

                updateState(newState);

                try {
                    await markMessagesAsRead(conversationId);
                    scheduleConversationsReload(2000);
                } catch (readError) {
                    console.warn('Could not mark messages as read:', readError);
                }
            } catch (error) {
                console.error('Error opening conversation:', error);
                updateState({ error: error.message, loading: false });
            } finally {
                isOpeningConversation = false;
            }
        },

        closeConversation: () => {
            if (conversationsReloadTimer) {
                clearTimeout(conversationsReloadTimer);
                conversationsReloadTimer = null;
            }

            state.unsubscribers.forEach((unsub) => {
                if (typeof unsub === 'function') unsub();
            });

            pendingMessagesMap.clear();

            updateState({
                currentConversation: null,
                messages: [],
                otherUser: null,
                unsubscribers: [],
            });
        },

        sendMessage: async (receiverId, content, type = 'text', metadata = {}) => {
            if (!content.trim()) return;

            const tempId = `temp-${Date.now()}-${Math.random()}`;

            const tempMessage = {
                id: tempId,
                sender: {
                    id: state.currentUserId,
                },
                receiver: {
                    id: receiverId,
                },
                content,
                type,
                createdAt: new Date().toISOString(),
                pending: true,
            };

            updateState({
                messages: [...state.messages, tempMessage],
            });

            try {
                const messageData = {
                    receiverId,
                    content,
                    type,
                    metadata,
                };

                const sentMessage = await sendMessage(messageData);
                const realMessageId = getMessageId(sentMessage);

                pendingMessagesMap.set(realMessageId, tempId);

                updateState({
                    messages: state.messages.map((m) => {
                        const msgId = getMessageId(m);
                        if (msgId === tempId) {
                            return { ...sentMessage };
                        }
                        return m;
                    }),
                });

                setTimeout(() => {
                    pendingMessagesMap.delete(realMessageId);
                }, 3000);

                scheduleConversationsReload(1500);

                return sentMessage;
            } catch (error) {
                console.error('Error sending message:', error);

                updateState({
                    messages: state.messages.filter((m) => getMessageId(m) !== tempId),
                    error: 'No se pudo enviar el mensaje',
                });

                throw error;
            }
        },

        loadMoreMessages: async () => {
            if (!state.currentConversation || state.loading) return false;

            try {
                const conversationId =
                    state.currentConversation.id || state.currentConversation._id;
                const skip = state.messages.length;

                updateState({ loading: true });

                const messagesResponse = await getConversationMessages(conversationId, 50, skip);
                let messagesList = messagesResponse.messages || [];

                if (messagesList.length > 0) {
                    messagesList = messagesList.sort(
                        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
                    );

                    updateState({
                        messages: [...messagesList, ...state.messages],
                        loading: false,
                    });
                } else {
                    updateState({ loading: false });
                }

                return messagesResponse.hasMore || false;
            } catch (error) {
                console.error('Error loading more messages:', error);
                updateState({ error: error.message, loading: false });
                return false;
            }
        },

        cleanup: () => {
            if (conversationsReloadTimer) {
                clearTimeout(conversationsReloadTimer);
                conversationsReloadTimer = null;
            }

            state.unsubscribers.forEach((unsub) => {
                if (typeof unsub === 'function') unsub();
            });

            if (state.ably) {
                state.ably.close();
            }

            pendingMessagesMap.clear();

            updateState({
                unsubscribers: [],
                ably: null,
                currentConversation: null,
                messages: [],
                conversations: [],
                otherUser: null,
            });

            isLoadingConversations = false;
            isOpeningConversation = false;
        },
    };
};
