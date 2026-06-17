import { AuthService } from '../../services/AuthService';

export function createProfileTemplate(state) {
    const {
        user,
        isEditing,
        isLoading,
        error,
        success,
        showSellerForm,
        isSubmittingSellerRequest,
    } = state;

    if (!user) {
        return `
            <div class="container mt-5">
                <div class="alert alert-warning">Please login to view your profile.</div>
            </div>
        `;
    }

    const profilePictureUrl = user.profilePicUrl || '/images/default_image_client.png';
    const userRole = user.role || AuthService.getUserRole?.();
    const isSeller = userRole === 'seller';

    const renderSellerSection = () => {
        if (isSeller) {
            return `
                <div class="seller-status-section mt-4">
                    <div class="alert alert-info">
                        <h5>You're already a partner!</h5>
                        <p class="mb-0">You already have access to all seller features on the platform.</p>
                    </div>
                </div>
            `;
        }

        if (showSellerForm) {
            return `
                <div class="seller-request-form mt-4">
                    <div class="card">
                        <div class="card-header">
                            <h5 class="mb-0">Seller Application</h5>
                        </div>
                        <div class="card-body">
                            <form id="seller-request-form">
                                <div class="mb-3">
                                    <label for="product-types" class="form-label">What products will you sell?</label>
                                    <textarea 
                                        class="form-control" 
                                        id="product-types" 
                                        rows="3" 
                                        placeholder="Describe the types of products you want to sell..."
                                        required
                                    ></textarea>
                                </div>
                                
                                <div class="mb-3">
                                    <label class="form-label">Are you a reseller or manufacturer?</label>
                                    <div>
                                        <div class="form-check form-check-inline">
                                            <input class="form-check-input" type="radio" name="seller-type" id="reseller" value="reseller" required>
                                            <label class="form-check-label" for="reseller">Reseller</label>
                                        </div>
                                        <div class="form-check form-check-inline">
                                            <input class="form-check-input" type="radio" name="seller-type" id="maker" value="maker" required>
                                            <label class="form-check-label" for="maker">Manufacturer/Handmade Products</label>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="mb-3">
                                    <label for="reason" class="form-label">Why do you want to showcase your products on our platform?</label>
                                    <textarea 
                                        class="form-control" 
                                        id="reason" 
                                        rows="3" 
                                        placeholder="Share your reasons for joining our seller community..."
                                        required
                                    ></textarea>
                                </div>
                                
                                <div class="mb-3 form-check">
                                    <input type="checkbox" class="form-check-input" id="terms-accepted" required>
                                    <label class="form-check-label" for="terms-accepted">
                                        I accept the platform's terms and conditions
                                    </label>
                                </div>
                                
                                <div class="d-flex gap-2">
                                    <button type="submit" class="btn btn-primary" ${isSubmittingSellerRequest ? 'disabled' : ''}>
                                        ${isSubmittingSellerRequest ? 'Submitting application...' : 'Submit Application'}
                                    </button>
                                    <button type="button" id="cancel-seller-request" class="btn btn-secondary" ${isSubmittingSellerRequest ? 'disabled' : ''}>
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            `;
        }

        return `
            <div class="seller-request-section mt-4">
                <div class="card">
                    <div class="card-body text-center">
                        <h5 class="card-title">Want to sell on our platform?</h5>
                        <p class="card-text">Become a seller and start showcasing your products to our community.</p>
                        <button id="become-seller-btn" class="btn btn-success" ${isLoading ? 'disabled' : ''}>
                            Become a Seller
                        </button>
                    </div>
                </div>
            </div>
        `;
    };

    const renderInfoView = () => `
        <div class="info">
            <p><strong>Name:</strong> ${user.name || 'Not set'}</p>
            <p><strong>Last Name:</strong> ${user.lastName || 'Not set'}</p>
            <p><strong>Phone:</strong> ${user.phoneNumber || 'Not set'}</p>
            <p><strong>Address:</strong> ${user.address || 'Not set'}</p>
            <p><strong>Email:</strong> ${user.email}</p>            
        </div>
    `;

    const renderEditView = () => `
        <form id="profile-form" class="info">
            <div class="mb-3">
                <label for="name" class="form-label">Name</label>
                <input type="text" class="form-control" id="name" name="name" value="${user.name || ''}">
            </div>
            <div class="mb-3">
                <label for="lastName" class="form-label">Last Name</label>
                <input type="text" class="form-control" id="lastName" name="lastName" value="${user.lastName || ''}">
            </div>
            <div class="mb-3">
                <label for="phoneNumber" class="form-label">Phone</label>
                <input type="tel" class="form-control" id="phoneNumber" name="phoneNumber" value="${user.phoneNumber || ''}">
            </div>
            <div class="mb-3">
                <label for="address" class="form-label">Address</label>
                <input type="text" class="form-control" id="address" name="address" value="${user.address || ''}">
            </div>
            <p><strong>Email:</strong> ${user.email} (cannot be changed)</p>            
            <button type="submit" class="btn btn-primary" ${isLoading ? 'disabled' : ''}>
                ${isLoading ? 'Saving...' : 'Save Changes'}
            </button>
        </form>
    `;

    return `
        <div class="container my-5 profile-container">
            <h1 class="mb-4">User Profile</h1>
            
            ${error ? `<div class="alert alert-danger">${error}</div>` : ''}
            ${success ? `<div class="alert alert-success">${success}</div>` : ''}
            
            <div class="profile-card">
                <div class="profile-picture">
                    <img src="${profilePictureUrl}" alt="User Profile Picture" />
                    <div class="profile-picture-overlay">
                        <label for="profile-picture-input" class="btn btn-sm btn-light" ${isLoading ? 'style="opacity: 0.5;"' : ''}>
                            ${isLoading ? 'Uploading...' : 'Change Photo'}
                        </label>
                        <input type="file" id="profile-picture-input" accept="image/*" style="display: none;" ${isLoading ? 'disabled' : ''}>
                    </div>
                </div>
                <div class="info-container">
                    <div class="info-header">
                        <button id="edit-button" class="btn btn-outline-secondary btn-sm" ${isLoading ? 'disabled' : ''}>
                            ${isEditing ? 'Cancel' : 'Edit Profile'}
                        </button>
                    </div>
                    ${isEditing ? renderEditView() : renderInfoView()}
                </div>
            </div>            
            ${renderSellerSection()}
        </div>
    `;
}
