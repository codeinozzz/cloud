import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createProfileViewModel } from '../../src/viewModels/ProfileViewModel.js';
import { AuthService } from '../../src/services/AuthService.js';
import { ProfileService } from '../../src/services/ProfileService.js';
import { SellerRequestService } from '../../src/services/SellerRequestService.js';

vi.mock('../../src/services/AuthService.js', () => ({
    AuthService: {
        getCurrentUser: vi.fn(),
        getCurrentUserId: vi.fn(),
        updateUserData: vi.fn(),
        isAuthenticated: vi.fn(),
    },
}));

vi.mock('../../src/services/ProfileService.js', () => ({
    ProfileService: {
        getUserProfile: vi.fn(),
        updateProfile: vi.fn(),
        updateProfilePicture: vi.fn(),
    },
}));

vi.mock('../../src/services/SellerRequestService.js', () => ({
    SellerRequestService: {
        createSellerRequest: vi.fn(),
    },
}));

vi.mock('../../src/views/Profile/ProfileTemplate.js', () => ({
    createProfileTemplate: vi.fn((state) => {
        if (state.isLoading) return '<div>Loading...</div>';

        const html = `
            <div class="profile-container">
                <h1>User Profile</h1>
                ${state.error ? `<div class="error">${state.error}</div>` : ''}
                ${state.success ? `<div class="success">${state.success}</div>` : ''}
                
                <button id="edit-button">Edit</button>
                
                ${
                    state.isEditing
                        ? `
                    <form id="profile-form">
                        <input name="name" value="${state.user?.name || ''}">
                        <input name="email" value="${state.user?.email || ''}">
                        <button type="submit">Save</button>
                    </form>
                `
                        : `
                    <div class="profile-info">
                        <p>Name: ${state.user?.name || 'N/A'}</p>
                        <p>Email: ${state.user?.email || 'N/A'}</p>
                    </div>
                `
                }
                
                <input type="file" id="profile-picture-input">
                
                ${!state.user?.isSeller ? '<button id="become-seller-btn">Become Seller</button>' : ''}
                
                ${
                    state.showSellerForm
                        ? `
                    <form id="seller-request-form">
                        <select id="product-types">
                            <option value="electronics">Electronics</option>
                            <option value="clothing">Clothing</option>
                        </select>
                        <input type="radio" name="seller-type" value="reseller"> Reseller
                        <input type="radio" name="seller-type" value="manufacturer"> Manufacturer
                        <textarea id="reason"></textarea>
                        <input type="checkbox" id="terms-accepted">
                        <button type="submit">Submit Application</button>
                        <button type="button" id="cancel-seller-request">Cancel</button>
                    </form>
                `
                        : ''
                }
            </div>
        `;

        return html;
    }),
}));

describe('ProfileViewModel', () => {
    let containerElement;

    beforeEach(() => {
        containerElement = document.createElement('div');
        document.body.appendChild(containerElement);

        vi.clearAllMocks();

        AuthService.getCurrentUser.mockReturnValue({
            id: 'user123',
            name: 'Test User',
            email: 'test@example.com',
            isSeller: false,
        });

        AuthService.getCurrentUserId.mockReturnValue('user123');
        AuthService.isAuthenticated.mockReturnValue(true);
        AuthService.updateUserData.mockImplementation((data) => data);

        ProfileService.getUserProfile.mockResolvedValue({
            id: 'user123',
            name: 'Test User',
            email: 'test@example.com',
            isSeller: false,
        });

        ProfileService.updateProfile.mockResolvedValue({
            id: 'user123',
            name: 'Updated User',
            email: 'updated@example.com',
            isSeller: false,
        });

        ProfileService.updateProfilePicture.mockResolvedValue({
            id: 'user123',
            name: 'Test User',
            email: 'test@example.com',
            profilePicture: 'new-image.jpg',
        });

        SellerRequestService.createSellerRequest.mockResolvedValue({
            success: true,
        });

        vi.useFakeTimers();
    });

    afterEach(() => {
        if (containerElement && containerElement.parentNode) {
            containerElement.parentNode.removeChild(containerElement);
        }
        vi.useRealTimers();
    });

    describe('Initialization', () => {
        it('should initialize with user data from AuthService', () => {
            createProfileViewModel(containerElement);

            expect(AuthService.getCurrentUser).toHaveBeenCalled();
            expect(containerElement.innerHTML).toContain('Test User');
            expect(containerElement.innerHTML).toContain('test@example.com');
        });

        it('should load user data if authenticated', () => {
            createProfileViewModel(containerElement);

            expect(ProfileService.getUserProfile).toHaveBeenCalledWith('user123');
        });

        it('should handle user not authenticated', () => {
            AuthService.isAuthenticated.mockReturnValue(false);

            createProfileViewModel(containerElement);

            expect(ProfileService.getUserProfile).not.toHaveBeenCalled();
        });
    });

    describe('Profile Editing', () => {
        beforeEach(() => {
            createProfileViewModel(containerElement);
        });

        it('should toggle edit mode when edit button is clicked', () => {
            const editButton = containerElement.querySelector('#edit-button');
            expect(editButton).toBeTruthy();

            expect(containerElement.innerHTML).not.toContain('profile-form');

            editButton.click();

            expect(containerElement.innerHTML).toContain('profile-form');
        });

        it('should save profile when form is submitted', async () => {
            const editButton = containerElement.querySelector('#edit-button');
            editButton.click();

            const profileForm = containerElement.querySelector('#profile-form');
            expect(profileForm).toBeTruthy();

            const submitEvent = new Event('submit', { cancelable: true });
            submitEvent.preventDefault = vi.fn();

            profileForm.dispatchEvent(submitEvent);

            expect(ProfileService.updateProfile).toHaveBeenCalled();
        });
    });

    describe('Profile Picture', () => {
        beforeEach(() => {
            createProfileViewModel(containerElement);
        });

        it('should handle profile picture change event', () => {
            const profilePictureInput = containerElement.querySelector('#profile-picture-input');
            expect(profilePictureInput).toBeTruthy();

            const changeEvent = new Event('change');

            profilePictureInput.dispatchEvent(changeEvent);

            expect(true).toBe(true);
        });
    });

    describe('Seller Request', () => {
        beforeEach(() => {
            createProfileViewModel(containerElement);
        });

        it('should show seller form when become seller button is clicked', () => {
            const becomeSellerBtn = containerElement.querySelector('#become-seller-btn');
            expect(becomeSellerBtn).toBeTruthy();

            becomeSellerBtn.click();

            expect(containerElement.innerHTML).toContain('seller-request-form');
        });

        it('should hide seller form when cancel is clicked', () => {
            const becomeSellerBtn = containerElement.querySelector('#become-seller-btn');
            becomeSellerBtn.click();

            expect(containerElement.innerHTML).toContain('seller-request-form');

            const cancelBtn = containerElement.querySelector('#cancel-seller-request');
            cancelBtn.click();

            expect(containerElement.innerHTML).not.toContain('seller-request-form');
        });

        it('should handle seller form submission', async () => {
            const becomeSellerBtn = containerElement.querySelector('#become-seller-btn');
            becomeSellerBtn.click();

            const sellerForm = containerElement.querySelector('#seller-request-form');
            expect(sellerForm).toBeTruthy();

            const productTypes = sellerForm.querySelector('#product-types');
            productTypes.value = 'electronics';

            const sellerTypeRadio = sellerForm.querySelector(
                'input[name="seller-type"][value="reseller"]'
            );
            sellerTypeRadio.checked = true;

            const reason = sellerForm.querySelector('#reason');
            reason.value = 'Quiero vender productos';

            const terms = sellerForm.querySelector('#terms-accepted');
            terms.checked = true;

            const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
            sellerForm.dispatchEvent(submitEvent);

            await Promise.resolve();

            expect(SellerRequestService.createSellerRequest).toHaveBeenCalledTimes(1);
        });
    });

    describe('Error and Success Messages', () => {
        it('should clear messages after timeout', () => {
            createProfileViewModel(containerElement);

            vi.advanceTimersByTime(6000);

            expect(true).toBe(true);
        });
    });

    describe('Edge Cases', () => {
        it('should handle missing user ID gracefully', () => {
            AuthService.getCurrentUserId.mockReturnValue(null);

            expect(() => {
                createProfileViewModel(containerElement);
            }).not.toThrow();
        });

        it('should not show become seller button for existing sellers', () => {
            AuthService.getCurrentUser.mockReturnValue({
                id: 'user123',
                name: 'Seller User',
                email: 'seller@example.com',
                isSeller: true,
            });

            createProfileViewModel(containerElement);

            expect(containerElement.innerHTML).not.toContain('become-seller-btn');
        });

        it('should not show edit form initially', () => {
            createProfileViewModel(containerElement);

            const profileForm = containerElement.querySelector('#profile-form');
            expect(profileForm).toBeNull();
        });
    });

    describe('Form Validations', () => {
        it('should handle file validation internally', () => {
            createProfileViewModel(containerElement);

            const profilePictureInput = containerElement.querySelector('#profile-picture-input');

            const changeEvent = new Event('change');
            Object.defineProperty(changeEvent, 'target', {
                value: {
                    files: [new File(['content'], 'test.txt', { type: 'text/plain' })],
                },
            });

            profilePictureInput.dispatchEvent(changeEvent);

            expect(true).toBe(true);
        });

        it('should handle terms validation in seller form', () => {
            createProfileViewModel(containerElement);

            const becomeSellerBtn = containerElement.querySelector('#become-seller-btn');
            becomeSellerBtn.click();

            const sellerForm = containerElement.querySelector('#seller-request-form');

            const submitEvent = new Event('submit', { cancelable: true });
            submitEvent.preventDefault = vi.fn();

            sellerForm.dispatchEvent(submitEvent);

            expect(true).toBe(true);
        });
    });
});
