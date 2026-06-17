import { apiFetch } from '../utils/helpers.js';
import * as Ably from 'ably';
import { AuthService } from './AuthService.js';

const API_BASE = '/chat';

export const getChatToken = async () => {
    const token = AuthService.getAccessToken();

    const response = await apiFetch(`${API_BASE}/token`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error('Failed to get chat token');
    }

    const result = await response.json();
    return result.data;
};

export const getUserConversations = async (limit = 20, skip = 0) => {
    const token = AuthService.getAccessToken();
    const response = await apiFetch(`${API_BASE}/conversations?limit=${limit}&skip=${skip}`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to get conversations');
    }

    const result = await response.json();
    return result.data;
};

export const getConversationByUser = async (userId) => {
    const token = AuthService.getAccessToken();
    const response = await apiFetch(`${API_BASE}/conversations/user/${userId}`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to get conversation');
    }

    const result = await response.json();
    return result.data;
};

export const getConversationMessages = async (conversationId, limit = 50, skip = 0) => {
    const token = AuthService.getAccessToken();
    const response = await apiFetch(
        `${API_BASE}/conversations/${conversationId}/messages?limit=${limit}&skip=${skip}`,
        {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        }
    );

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to get messages');
    }

    const result = await response.json();
    return result.data;
};

export const sendMessage = async (messageData) => {
    const token = AuthService.getAccessToken();
    const response = await apiFetch(`${API_BASE}/messages`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(messageData),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to send message');
    }

    const result = await response.json();
    return result.data;
};

export const markMessagesAsRead = async (conversationId) => {
    const token = AuthService.getAccessToken();

    try {
        const response = await apiFetch(`${API_BASE}/conversations/${conversationId}/read`, {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            console.warn('Failed to mark messages as read:', response.status);
            return null;
        }

        const result = await response.json();
        return result.data;
    } catch (error) {
        console.warn('Error marking messages as read:', error);
        return null;
    }
};

let ablyInstance = null;

export const initializeAbly = async () => {
    if (ablyInstance && ablyInstance.connection.state === 'connected') {
        return ablyInstance;
    }

    if (typeof Ably === 'undefined') {
        throw new Error('Ably library not loaded');
    }

    ablyInstance = new Ably.Realtime({
        authCallback: async (tokenParams, callback) => {
            try {
                const tokenData = await getChatToken();
                callback(null, tokenData);
            } catch (error) {
                console.error('Ably auth error:', error);
                callback(error);
            }
        },
    });

    return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            reject(new Error('Ably connection timeout'));
        }, 10000);

        ablyInstance.connection.on('connected', () => {
            clearTimeout(timeout);
            resolve(ablyInstance);
        });

        ablyInstance.connection.on('failed', (error) => {
            clearTimeout(timeout);
            reject(error);
        });
    });
};

export const subscribeToConversation = (ably, conversationId, onMessage) => {
    const channelName = `chat:${conversationId}`;
    const channel = ably.channels.get(channelName);

    const messageHandler = (message) => {
        onMessage(message.data);
    };

    channel.subscribe('message', messageHandler);

    return () => {
        channel.unsubscribe('message', messageHandler);
    };
};

export const subscribeToUserConversations = (ably, userId, onUpdate) => {
    const channelName = `private:${userId}`;
    const channel = ably.channels.get(channelName);

    const updateHandler = (message) => {
        onUpdate(message.data);
    };

    channel.subscribe('update', updateHandler);

    return () => {
        channel.unsubscribe('update', updateHandler);
    };
};
