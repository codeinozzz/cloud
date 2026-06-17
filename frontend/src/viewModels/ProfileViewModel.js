import { createProfileTemplate } from '../views/Profile/ProfileTemplate.js';
import { AuthService } from '../services/AuthService.js';
import { ProfileService } from '../services/ProfileService.js';
import { SellerRequestService } from '../services/SellerRequestService.js';

export function createProfileViewModel(containerElement) {
    let state = {
        user: AuthService.getCurrentUser(),
        isEditing: false,
        isLoading: false,
        error: '',
        success: '',
        showSellerForm: false,
        isSubmittingSellerRequest: false,
    };

    const render = () => {
        containerElement.innerHTML = createProfileTemplate(state);
        attachEventListeners();
    };

    const setState = (newState) => {
        state = { ...state, ...newState };
        render();
    };

    const getUserId = () => {
        const userId = AuthService.getCurrentUserId();
        if (!userId) {
            throw new Error('User ID not available');
        }
        return userId;
    };

    const loadUserData = async () => {
        try {
            const userId = getUserId();
            const updatedUser = await ProfileService.getUserProfile(userId);
            AuthService.updateUserData(updatedUser);
            setState({ user: updatedUser });
        } catch (error) {
            console.warn('Could not refresh user data on init:', error);
        }
    };

    if (AuthService.isAuthenticated()) {
        loadUserData();
    }

    const handleToggleEdit = () => {
        setState({
            isEditing: !state.isEditing,
            error: '',
            success: '',
        });
    };

    const handleSave = async (event) => {
        event.preventDefault();

        setState({ isLoading: true, error: '' });

        try {
            const userId = getUserId();
            const form = event.target;
            const formData = new FormData(form);
            const updatedData = Object.fromEntries(formData.entries());

            const updatedUser = await ProfileService.updateProfile(userId, updatedData);

            AuthService.updateUserData(updatedUser);

            setState({
                user: AuthService.getCurrentUser(),
                isEditing: false,
                isLoading: false,
                success: 'Profile updated successfully!',
            });
        } catch (error) {
            console.error('Complete error:', error);
            setState({
                isLoading: false,
                error: error.message || 'Failed to update profile. Please try again.',
            });
        }
    };

    const handleProfilePictureChange = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setState({ error: 'Please select a valid image file.' });
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setState({ error: 'Image size should be less than 5MB.' });
            return;
        }

        setState({ isLoading: true, error: '' });

        try {
            const userId = getUserId();
            const updatedUser = await ProfileService.updateProfilePicture(userId, file);

            AuthService.updateUserData(updatedUser);

            setState({
                user: AuthService.getCurrentUser(),
                isLoading: false,
                success: 'Profile picture updated successfully!',
            });
        } catch (error) {
            console.error('Error updating profile picture:', error);
            setState({
                isLoading: false,
                error: error.message || 'Failed to update profile picture. Please try again.',
            });
        }
    };

    const handleBecomeSeller = () => {
        setState({
            showSellerForm: true,
            error: '',
            success: '',
        });
    };

    const handleCancelSellerRequest = () => {
        setState({
            showSellerForm: false,
            error: '',
            success: '',
        });
    };

    const handleSellerRequestSubmit = async (event) => {
        event.preventDefault();

        setState({ isSubmittingSellerRequest: true, error: '' });

        try {
            const form = event.target;

            const productTypes = form.querySelector('#product-types').value;
            const sellerType = form.querySelector('input[name="seller-type"]:checked')?.value;
            const reason = form.querySelector('#reason').value;
            const termsAccepted = form.querySelector('#terms-accepted').checked;

            if (!termsAccepted) {
                throw new Error('You must accept the terms and conditions');
            }

            const message = `Seller Application Request:

Products to sell: ${productTypes}
Seller type: ${sellerType === 'reseller' ? 'Reseller' : 'Manufacturer/Handmade Products'}
Reason for joining: ${reason}

The user has accepted the terms and conditions.`;

            await SellerRequestService.createSellerRequest(message);

            setState({
                showSellerForm: false,
                isSubmittingSellerRequest: false,
                success: 'Application submitted successfully! We will review your request soon.',
            });
        } catch (error) {
            console.error('Error submitting seller request:', error);
            setState({
                isSubmittingSellerRequest: false,
                error: error.message || 'Failed to submit application. Please try again.',
            });
        }
    };

    const attachEventListeners = () => {
        const editButton = containerElement.querySelector('#edit-button');
        editButton?.addEventListener('click', handleToggleEdit);

        const profilePictureInput = containerElement.querySelector('#profile-picture-input');
        profilePictureInput?.addEventListener('change', handleProfilePictureChange);

        if (state.isEditing) {
            const profileForm = containerElement.querySelector('#profile-form');
            profileForm?.addEventListener('submit', handleSave);
        }

        const becomeSellerBtn = containerElement.querySelector('#become-seller-btn');
        becomeSellerBtn?.addEventListener('click', handleBecomeSeller);

        const cancelSellerRequestBtn = containerElement.querySelector('#cancel-seller-request');
        cancelSellerRequestBtn?.addEventListener('click', handleCancelSellerRequest);

        const sellerRequestForm = containerElement.querySelector('#seller-request-form');
        sellerRequestForm?.addEventListener('submit', handleSellerRequestSubmit);

        if (state.error || state.success) {
            setTimeout(() => {
                setState({ error: '', success: '' });
            }, 5000);
        }
    };

    render();
}
