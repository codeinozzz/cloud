import { createChatViewModel } from '../../viewModels/ChatViewModel.js';
import { getUserId } from '../../services/AuthService.js';

let viewModel = null;
let unsubscribe = null;
let currentState = null;
let eventListenersAttached = false;

const renderConversationsList = (conversations, currentConversationId, currentUserId) => {
    if (!conversations || conversations.length === 0) {
        return '<div class="empty-state">No conversations yet</div>';
    }

    return conversations
        .map((conv) => {
            const isActive = conv.id === currentConversationId;

            const otherParticipant = conv.participants?.find((p) => {
                const participantId = typeof p === 'string' ? p : p.id;
                return participantId !== currentUserId;
            });

            const otherUser =
                typeof otherParticipant === 'object' && otherParticipant !== null
                    ? otherParticipant
                    : null;
            const otherUserId =
                otherUser?.id || (typeof otherParticipant === 'string' ? otherParticipant : null);

            const unreadCount = conv.unreadCount || 0;

            let userName = 'Unknown User';
            if (otherUser) {
                const firstName = otherUser.name || '';
                const lastName = otherUser.lastName || '';
                if (firstName || lastName) {
                    userName = `${firstName} ${lastName}`.trim();
                } else if (otherUser.email) {
                    userName = otherUser.email;
                } else if (otherUserId) {
                    userName = `User ${otherUserId.substring(0, 8)}`;
                }
            } else if (otherUserId) {
                userName = `User ${otherUserId.substring(0, 8)}`;
            }

            const profilePhoto = otherUser?.profilePicUrl;
            const avatarContent = profilePhoto
                ? `<img src="${profilePhoto}" alt="${userName}" class="conversation-avatar-img" />`
                : `<i class="fas fa-user"></i>`;

            return `
            <div class="conversation-item ${isActive ? 'active' : ''}" 
                 data-conversation-id="${conv.id}"
                 data-participant-id="${otherUserId || ''}">
                <div class="conversation-avatar">
                    ${avatarContent}
                </div>
                <div class="conversation-info">
                    <div class="conversation-header">
                        <span class="conversation-name">${userName}</span>
                        ${unreadCount > 0 ? `<span class="unread-badge">${unreadCount}</span>` : ''}
                    </div>
                    <div class="conversation-preview">
                        ${conv.lastMessage?.content || 'No messages'}
                    </div>
                    <div class="conversation-time">
                        ${
                            conv.lastMessageAt
                                ? new Date(conv.lastMessageAt).toLocaleString('en-US', {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                      day: '2-digit',
                                      month: '2-digit',
                                  })
                                : ''
                        }
                    </div>
                </div>
            </div>
        `;
        })
        .join('');
};

const renderMessages = (messages, currentUserId) => {
    if (!messages || messages.length === 0) {
        return '<div class="empty-messages">No messages in this conversation</div>';
    }

    return messages
        .map((msg) => {
            const senderId = msg.sender?.id || msg.sender || msg.senderId;
            const isMine = senderId === currentUserId;
            const isPending = msg.pending === true;

            return `
            <div class="message ${isMine ? 'message-mine' : 'message-theirs'} ${isPending ? 'pending' : ''}" 
                 data-message-id="${msg.id || msg._id}">
                <div class="message-content">
                    ${msg.content}
                </div>
                <div class="message-time">
                    ${new Date(msg.createdAt).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                    })}
                </div>
            </div>
        `;
        })
        .join('');
};

const renderChatView = (state) => {
    const {
        conversations,
        currentConversation,
        messages,
        loading,
        error,
        currentUserId,
        otherUser,
    } = state;
    const conversationOpen = currentConversation ? 'conversation-open' : '';

    let otherUserName = 'Conversation';
    if (otherUser) {
        const firstName = otherUser.name || '';
        const lastName = otherUser.lastName || '';
        if (firstName || lastName) {
            otherUserName = `${firstName} ${lastName}`.trim();
        } else if (otherUser.email) {
            otherUserName = otherUser.email;
        } else if (otherUser.id) {
            otherUserName = `User ${otherUser.id.substring(0, 8)}`;
        }
    }

    return `
        <div class="chat-container ${conversationOpen}">
            <div class="chat-sidebar">
                <div class="chat-sidebar-header">
                    <h2>Messages</h2>
                </div>
                <div class="conversations-list">
                    ${
                        loading && !conversations.length
                            ? '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Loading...</div>'
                            : renderConversationsList(
                                  conversations,
                                  currentConversation?.id,
                                  currentUserId
                              )
                    }
                </div>
            </div>
            
            <div class="chat-main">
                ${
                    currentConversation
                        ? `
                    <div class="chat-header">
                        <button class="btn-back" id="back-to-conversations" aria-label="Back to conversations">
                            ←
                        </button>
                        <h3>${otherUserName}</h3>
                    </div>
                    <div class="chat-messages" id="chat-messages">
                        ${renderMessages(messages, currentUserId)}
                    </div>
                    <div class="chat-input-container">
                        <input 
                            type="text" 
                            id="message-input" 
                            class="chat-input" 
                            placeholder="Write a message..."
                        />
                        <button id="send-button" class="btn-send" aria-label="Send message">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M22 2L11 13" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                                <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                        </button>
                    </div>
                `
                        : `
                    <div class="empty-chat">
                        <i class="fas fa-comments"></i>
                        <p>Select a conversation to start</p>
                    </div>
                `
                }
            </div>

            ${error ? `<div class="error-notification">${error}</div>` : ''}
        </div>
    `;
};

const updateDOM = (newState) => {
    const container = document.getElementById('router-view');
    if (!container) return;

    const prevState = currentState;
    currentState = newState;

    if (!prevState) {
        container.innerHTML = renderChatView(newState);
        setupEventListeners();
        scrollToBottom();
        return;
    }

    if (prevState.conversations !== newState.conversations) {
        const conversationsList = container.querySelector('.conversations-list');
        if (conversationsList) {
            conversationsList.innerHTML = renderConversationsList(
                newState.conversations,
                newState.currentConversation?.id,
                newState.currentUserId
            );
        }
    }

    if (prevState.messages !== newState.messages && newState.currentConversation) {
        const messagesContainer = container.querySelector('#chat-messages');
        if (messagesContainer) {
            const wasAtBottom = isScrolledToBottom(messagesContainer);
            const scrollHeight = messagesContainer.scrollHeight;
            const scrollTop = messagesContainer.scrollTop;

            messagesContainer.innerHTML = renderMessages(newState.messages, newState.currentUserId);

            const hasNewMessages = newState.messages.length > prevState.messages.length;
            const lastMessage = newState.messages[newState.messages.length - 1];
            const lastMessageSenderId =
                lastMessage?.sender?.id || lastMessage?.sender || lastMessage?.senderId;
            const isOwnMessage = lastMessageSenderId === newState.currentUserId;

            if (wasAtBottom || (hasNewMessages && isOwnMessage)) {
                scrollToBottom();
            } else if (prevState.messages.length < newState.messages.length) {
                const newScrollHeight = messagesContainer.scrollHeight;
                messagesContainer.scrollTop = scrollTop + (newScrollHeight - scrollHeight);
            }
        }
    }

    if (prevState.currentConversation !== newState.currentConversation) {
        container.innerHTML = renderChatView(newState);
        setupEventListeners();
        scrollToBottom();
    }

    const chatContainer = container.querySelector('.chat-container');
    if (chatContainer) {
        if (newState.currentConversation) {
            chatContainer.classList.add('conversation-open');
        } else {
            chatContainer.classList.remove('conversation-open');
        }
    }

    if (newState.error && !prevState.error) {
        setTimeout(() => {
            const errorNotif = container.querySelector('.error-notification');
            if (errorNotif) {
                errorNotif.style.animation = 'slideOutDown 0.3s ease-out';
                setTimeout(() => errorNotif.remove(), 300);
            }
        }, 5000);
    }
};

const isScrolledToBottom = (element) => {
    if (!element) return true;
    const threshold = 100;
    return element.scrollHeight - element.scrollTop - element.clientHeight < threshold;
};

const scrollToBottom = () => {
    const messagesContainer = document.querySelector('#chat-messages');
    if (messagesContainer) {
        requestAnimationFrame(() => {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        });
    }
};

let sendingMessage = false;

const setupEventListeners = () => {
    if (eventListenersAttached) return;

    const container = document.getElementById('router-view');
    if (!container) return;

    const handleClick = (e) => {
        const conversationItem = e.target.closest('.conversation-item');
        if (conversationItem && viewModel) {
            const participantId = conversationItem.dataset.participantId;
            if (participantId) {
                viewModel.openConversation(participantId);
            }
            return;
        }

        const backBtn = e.target.closest('#back-to-conversations');
        if (backBtn && viewModel) {
            viewModel.closeConversation();
            return;
        }

        const sendBtn = e.target.closest('#send-button');
        if (sendBtn) {
            sendMessageHandler();
            return;
        }
    };

    const sendMessageHandler = () => {
        if (sendingMessage) return;

        const messageInput = document.querySelector('#message-input');
        if (!messageInput || !viewModel) return;

        const content = messageInput.value.trim();
        if (!content) return;

        const state = viewModel.getState();
        if (!state.currentConversation) return;

        const otherParticipant = state.currentConversation.participants.find((p) => {
            const participantId = typeof p === 'string' ? p : p.id;
            return participantId !== state.currentUserId;
        });

        const receiverId =
            typeof otherParticipant === 'string' ? otherParticipant : otherParticipant?.id;

        if (!receiverId) return;

        sendingMessage = true;

        const messageToSend = content;
        messageInput.value = '';
        messageInput.focus();

        viewModel
            .sendMessage(receiverId, messageToSend)
            .then(() => {})
            .catch((error) => {
                console.error('Error sending message:', error);
                messageInput.value = messageToSend;
            })
            .finally(() => {
                sendingMessage = false;
            });
    };

    const handleKeyPress = (e) => {
        if (e.target.id === 'message-input' && e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessageHandler();
        }
    };

    container.addEventListener('click', handleClick);
    container.addEventListener('keypress', handleKeyPress);

    eventListenersAttached = true;
};

export const ChatView = {
    render: async () => {
        const userId = getUserId();
        if (!userId) {
            return '<div class="error-view">Please log in to access chat</div>';
        }

        viewModel = createChatViewModel();
        currentState = null;
        eventListenersAttached = false;

        unsubscribe = viewModel.subscribe((state) => {
            updateDOM(state);
        });

        viewModel.initialize(userId);

        return renderChatView(viewModel.getState());
    },

    afterRender: async (params) => {
        if (!viewModel) return;

        setupEventListeners();

        if (params?.userId) {
            viewModel.openConversation(params.userId);
        }
    },

    cleanup: () => {
        if (unsubscribe) {
            unsubscribe();
            unsubscribe = null;
        }
        if (viewModel) {
            viewModel.cleanup();
            viewModel = null;
        }
        currentState = null;
        eventListenersAttached = false;
        sendingMessage = false;
    },
};
