import { getApiUrl } from '../utils/helpers.js';

const API_BASE_URL = getApiUrl();

export const AuthService = {
    /**
     * Logs in a user by calling our own backend API.
     */
    login: async (email, password) => {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Incorrect email or password.');
            }

            if (data.token) {
                if (data.token.access_token) {
                    localStorage.setItem('jwt_token', data.token.access_token);
                }
                if (data.token.refresh_token) {
                    localStorage.setItem('refresh_token', data.token.refresh_token);
                }
                if (data.token.expires_at) {
                    localStorage.setItem('token_expires_at', data.token.expires_at.toString());
                }
                if (data.token.user) {
                    localStorage.setItem('user_data', JSON.stringify(data.token.user));

                    try {
                        const userProfileResponse = await fetch(
                            `${API_BASE_URL}/users/${data.token.user.id}`,
                            {
                                headers: {
                                    Authorization: `Bearer ${data.token.access_token}`,
                                },
                            }
                        );

                        if (userProfileResponse.ok) {
                            const updatedUser = await userProfileResponse.json();
                            localStorage.setItem('user_data', JSON.stringify(updatedUser));
                        }
                    } catch (error) {
                        console.warn(
                            'Could not fetch updated user profile, using login data:',
                            error
                        );
                    }
                }
            }

            return {
                message: data.message,
                user: AuthService.getCurrentUser(),
                accessToken: data.token.access_token,
                refreshToken: data.token.refresh_token,
                expiresAt: data.token.expires_at,
            };
        } catch (error) {
            console.error('Login error:', error);
            throw new Error(error.message || 'An error occurred during login. Please try again.');
        }
    },

    /**
     * Logs out the current user by clearing stored tokens and user data.
     */
    logout: async () => {
        const token = localStorage.getItem('jwt_token');

        if (token) {
            try {
                await fetch(`${API_BASE_URL}/auth/logout`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ token }),
                });
            } catch (error) {
                console.error('Error calling logout endpoint:', error);
            }
        }

        localStorage.removeItem('jwt_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('token_expires_at');
        localStorage.removeItem('user_data');
    },

    /**
     * Gets the current user data from localStorage.
     */
    getCurrentUser: () => {
        const userData = localStorage.getItem('user_data');
        const user = userData ? JSON.parse(userData) : null;
        return user;
    },

    /**
     * Gets the current user ID safely
     */
    getCurrentUserId: () => {
        const user = AuthService.getCurrentUser();
        if (!user) {
            console.error('No user found in localStorage');
            return null;
        }

        const userId = user.id || user._id || user.user_id || user.userId;

        if (!userId) {
            console.warn('User ID not found in user object. Available keys:', Object.keys(user));
        }

        return userId;
    },

    /**
     * Updates user data in localStorage with new data
     */
    updateUserData: (updatedUserData) => {
        const currentUser = AuthService.getCurrentUser();
        if (currentUser) {
            const mergedUser = { ...currentUser, ...updatedUserData };
            localStorage.setItem('user_data', JSON.stringify(mergedUser));
            return mergedUser;
        }
        return null;
    },

    /**
     * Refreshes user data from the server
     */
    refreshUserData: async () => {
        try {
            const currentUser = AuthService.getCurrentUser();
            const token = AuthService.getAccessToken();

            if (!currentUser || !token) {
                throw new Error('No user logged in');
            }

            const response = await fetch(`${API_BASE_URL}/users/${currentUser.id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error('Failed to fetch updated user data');
            }

            const updatedUser = await response.json();
            localStorage.setItem('user_data', JSON.stringify(updatedUser));

            return updatedUser;
        } catch (error) {
            console.error('Error refreshing user data:', error);
            throw error;
        }
    },

    /**
     * Checks if the user is currently authenticated.
     */
    isAuthenticated: () => {
        const token = localStorage.getItem('jwt_token');
        const expiresAt = localStorage.getItem('token_expires_at');

        if (!token || !expiresAt) {
            return false;
        }

        const currentTime = Math.floor(Date.now() / 1000);
        const isExpired = parseInt(expiresAt, 10) <= currentTime;

        if (isExpired) {
            AuthService.logout();
            return false;
        }

        return true;
    },

    /**
     * Gets the current access token.
     */
    getAccessToken: () => {
        if (!AuthService.isAuthenticated()) {
            return null;
        }
        return localStorage.getItem('jwt_token');
    },

    /**
     * Gets the current user's role.
     */
    getUserRole: () => {
        const user = AuthService.getCurrentUser();
        if (!user) {
            return null;
        }

        const role = user.user_metadata?.role || user.app_metadata?.role || null;

        return role;
    },

    /**
     * Checks if the current user is an admin.
     */
    isAdmin: () => {
        if (!AuthService.isAuthenticated()) {
            return false;
        }
        const role = AuthService.getUserRole();
        const result = role?.toLowerCase() === 'admin';
        return result;
    },

    /**
     * Checks if the current user is a seller.
     */
    isSeller: () => {
        if (!AuthService.isAuthenticated()) {
            return false;
        }
        const role = AuthService.getUserRole();
        const result = role?.toLowerCase() === 'seller';
        return result;
    },

    isBuyer: () => {
        if (!AuthService.isAuthenticated()) {
            return false;
        }
        const role = AuthService.getUserRole();
        const result = role?.toLowerCase() === 'buyer';
        return result;
    },
};

export const getUserId = () => {
    const user = AuthService.getCurrentUser();
    if (user) {
        const userId = user.id || user._id || user.user_id || user.userId;
        if (userId) {
            return userId;
        }
    }

    const userStr = localStorage.getItem('user_data');
    if (userStr) {
        try {
            const userData = JSON.parse(userStr);
            const userId = userData.id || userData._id || userData.user_id || userData.userId;
            if (userId) {
                return userId;
            }
        } catch (e) {
            console.error('Error parsing user_data:', e);
        }
    }

    const token = localStorage.getItem('jwt_token');
    if (token) {
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            return payload.userId || payload.id || payload.sub;
        } catch (e) {
            console.error('Error decoding token:', e);
        }
    }

    console.warn('The user ID could not be obtained.');
    return null;
};

export const getUser = () => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
        try {
            return JSON.parse(userStr);
        } catch (e) {
            console.error('Error parsing user data:', e);
        }
    }
    return null;
};
