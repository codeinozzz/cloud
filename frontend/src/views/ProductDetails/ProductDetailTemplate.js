import '../../components/Spinner/Spinner.js';
import '../../components/Button/Button.js';
import '../../components/Carousel/Carousel.js';
import '../../components/MessageSellerModal/MessageSellerModal.css';

const createImageGalleryHTML = (images, productName) => `
    <div class="image-gallery">
        <div class="main-image">
            <custom-carousel id="product-carousel"></custom-carousel>
        </div>
        <div class="thumbnails">
            ${images
                .map(
                    (img, index) => `
                <div class="thumbnail-container ${index === 0 ? 'active' : ''}" data-slide-to="${index}">
                    <img src="${img}" alt="${productName} - thumbnail ${index + 1}">
                </div>
            `
                )
                .join('')}
        </div>
    </div>
    `;

const createProductInfoHTML = (product) => `
    <div class="product-info">
        <span class="badge bg-secondary mb-2">${product.category}</span>
        <h1 class="product-title">${product.name}</h1>
        <div class="product-rating mb-3">
            <span>⭐ ${product.rating.score} Rating (${product.rating.reviews} reviews)</span>
        </div>
        <p class="product-price fs-2 fw-bold mb-4">$${product.price}</p>
        <div class="action-buttons">
            <custom-button id="add-to-cart-btn" text="Add to cart" variant="primary"></custom-button>
            <custom-button id="message-seller-btn" text="Message seller" variant="secondary"></custom-button>
        </div>
        <hr class="my-4">
        <div class="seller-info">
            <p class="mb-1">Sold by</p>
            <div class="d-flex align-items-center">
                <div class="seller-avatar">
                    ${product.store?.name?.substring(0, 2).toUpperCase() ?? '??'}
                </div>
                <div>
                    <h6 class="mb-0">${product.store?.name ?? 'Unknown Store'}</h6>
                    <small class="text-muted">Seller rating: ⭐ ${product.seller.rating.score} / 5 (${product.seller.rating.reviews} reviews)</small>
                </div>
            </div>
        </div>

        <div class="product-description mt-4">
            <h3>Description</h3>
            <p>${product.description}</p>
            <ul>
                ${product.characteristics.map((item) => `<li>${item}</li>`).join('')}
            </ul>
        </div>
    </div>
`;

const createReviewsHTML = (reviews = [], isReviewsLoading = false) => {
    if (isReviewsLoading) {
        return `
            <div class="customer-reviews mt-5">
                <h3>Customer Reviews</h3>
                <div class="d-flex justify-content-center my-4">
                    <div class="spinner-border" role="status">
                        <span class="visually-hidden">Loading reviews...</span>
                    </div>
                </div>
            </div>
        `;
    }

    let reviewsHTML = '';
    if (reviews && reviews.length > 0) {
        reviewsHTML = reviews
            .map(
                (review) => `
            <div class="review-card mb-3">
                <div class="d-flex justify-content-between">
                    <h5>${review.userName}</h5>
                    <div class="rating">
                        ${'⭐'.repeat(review.rating)}
                    </div>
                </div>
                <p class="text-muted">${new Date(review.createdAt).toLocaleDateString()}</p>
                <p>${review.comment}</p>
            </div>
        `
            )
            .join('');
    } else {
        reviewsHTML =
            '<p class="text-muted">No reviews yet. Be the first to review this product!</p>';
    }

    return `
        <div class="customer-reviews mt-5">
            <h3>Customer Reviews</h3>
            <div class="reviews-list">
                ${reviewsHTML}
            </div>

            <h3 class="mt-5">Leave your review</h3>
            <form class="review-form">
                <div class="mb-3">
                    <label for="review-rating" class="form-label">Your rating</label>
                    <select id="review-rating" class="form-select" required>
                        <option value="">Select a rating</option>
                        <option value="5">5 stars</option>
                        <option value="4">4 stars</option>
                        <option value="3">3 stars</option>
                        <option value="2">2 stars</option>
                        <option value="1">1 star</option>
                    </select>
                </div>
                <div class="mb-3">
                    <textarea class="form-control" rows="4" placeholder="Write your review here..." required></textarea>
                </div>
                <custom-button type="submit" text="Post review" variant="dark"></custom-button>
            </form>
        </div>
    `;
};

export function createProductDetailTemplate(state) {
    const { product, reviews, isLoading, isReviewsLoading, error } = state;

    if (isLoading) {
        return `<custom-spinner text="Loading product details..."></custom-spinner>`;
    }

    if (error) {
        return `<div class="alert alert-danger">${error}</div>`;
    }

    if (!product) {
        return `<div class="alert alert-warning">Product data is not available.</div>`;
    }

    return `
        <div class="container my-5 product-detail-container">
            <a href="#/" class="back-link mb-4 d-inline-block"><i class="bi bi-arrow-left"></i> Back to items</a>
            <div class="row">
                <div class="col-md-6">
                    ${createImageGalleryHTML(product.images, product.name)}
                </div>
                <div class="col-md-6">
                    ${createProductInfoHTML(product)}
                </div>
            </div>
            <div class="row mt-5">
                <div class="col-12">
                    ${createReviewsHTML(reviews, isReviewsLoading)}
                </div>
            </div>
        </div>
    `;
}
