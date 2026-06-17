import { ProductService } from '../services/ProductService.js';
import { sendMessage } from '../services/ChatService.js';
import { createProductDetailTemplate } from '../views/ProductDetails/ProductDetailTemplate.js';
import { createMessageModal } from '../components/MessageSellerModal/MessageSellerModal.js';
import { AuthService } from '../services/AuthService.js';
import { navigateTo } from '../router/index.js';

export function createProductDetailViewModel(containerElement, id) {
    let state = {
        product: null,
        reviews: [],
        isLoading: true,
        isReviewsLoading: false,
        error: null,
        showMessageModal: false,
    };

    let modalCleanup = null;

    const render = () => {
        containerElement.innerHTML = createProductDetailTemplate(state);
        attachEventListeners();

        if (state.showMessageModal && state.product) {
            renderMessageModal();
        }
    };

    const setState = (newState) => {
        state = { ...state, ...newState };
        render();
    };

    const loadReviews = async () => {
        try {
            setState({ isReviewsLoading: true });
            const reviews = await ProductService.getReviewsByProduct(id);
            setState({ reviews, isReviewsLoading: false });
        } catch (error) {
            console.error('Failed to load reviews:', error);
            setState({ isReviewsLoading: false });
        }
    };

    const init = async () => {
        render();

        try {
            const productData = await ProductService.getById(id);
            setState({ product: productData, isLoading: false, error: null });

            await loadReviews();
        } catch (error) {
            console.error('Failed to load product:', error);

            let errorMessage = 'Failed to load product details.';

            if (error.message.includes('not found')) {
                errorMessage = `Product with ID ${id} not found.`;
            } else if (error.message.includes('Failed to fetch')) {
                errorMessage = 'Could not connect to the server. Please check your connection.';
            }

            setState({
                error: errorMessage,
                isLoading: false,
                product: null,
            });
        }
    };

    const checkAuthAndRedirect = () => {
        if (!AuthService.isAuthenticated()) {
            const currentPath = window.location.hash || '#/';
            localStorage.setItem('redirectAfterLogin', currentPath);
            navigateTo('#/login');
            return false;
        }
        return true;
    };

    const handleAddToCart = () => {
        if (!checkAuthAndRedirect()) return;
        if (!state.product) return;
        alert('Added to cart! (Placeholder)');
    };

    const handleMessageSeller = () => {
        if (!checkAuthAndRedirect()) return;
        if (!state.product) return;
        setState({ showMessageModal: true });
    };

    const renderMessageModal = () => {
        const modal = createMessageModal(state.product.name, handleSendMessage, handleCloseModal);

        const modalContainer = document.createElement('div');
        modalContainer.innerHTML = modal.html;
        document.body.appendChild(modalContainer);

        modalCleanup = modal.attachListeners(modalContainer);
    };

    const handleCloseModal = () => {
        if (modalCleanup) {
            modalCleanup();
            modalCleanup = null;
        }

        const modalOverlay = document.querySelector('#message-modal-overlay');
        if (modalOverlay && modalOverlay.parentElement) {
            modalOverlay.parentElement.remove();
        }

        setState({ showMessageModal: false });
    };

    const handleSendMessage = async (messageContent) => {
        if (!state.product) return;

        try {
            const messageData = {
                receiverId: state.product.sellerId,
                content: messageContent,
                type: 'text',
                metadata: {
                    productId: state.product.id,
                    productName: state.product.name,
                },
            };

            await sendMessage(messageData);

            window.location.hash = '#/chat';
        } catch (error) {
            console.error('Failed to send message:', error);
            alert(`Failed to send message: ${error.message}`);
        }
    };

    const handleReviewSubmit = async (event) => {
        event.preventDefault();

        if (!checkAuthAndRedirect()) return;
        if (!state.product) return;

        const form = event.target;
        const ratingSelect = form.querySelector('#review-rating');
        const commentTextarea = form.querySelector('textarea');

        if (!ratingSelect || !commentTextarea) return;

        const ratingText = ratingSelect.value;
        const comment = commentTextarea.value.trim();

        const rating = parseInt(ratingText) || 0;

        if (!rating || rating < 1 || rating > 5) {
            alert('Please select a valid rating (1-5 stars)');
            return;
        }

        if (!comment) {
            alert('Please write a review comment');
            return;
        }

        try {
            const reviewData = {
                rating,
                comment,
            };

            await ProductService.addReviewToProduct(state.product.id, reviewData);

            await loadReviews();

            form.reset();

            alert('Review submitted successfully!');
        } catch (error) {
            console.error('Failed to submit review:', error);
            alert(`Failed to submit review: ${error.message}`);
        }
    };

    const attachEventListeners = () => {
        if (state.product) {
            const carouselElement = containerElement.querySelector('#product-carousel');
            const thumbnailContainers = containerElement.querySelectorAll('.thumbnail-container');
            const addToCartBtn = containerElement.querySelector('#add-to-cart-btn');
            const messageSellerBtn = containerElement.querySelector('#message-seller-btn');
            const reviewForm = containerElement.querySelector('.review-form');

            addToCartBtn?.addEventListener('click', handleAddToCart);
            messageSellerBtn?.addEventListener('click', handleMessageSeller);
            reviewForm?.addEventListener('submit', handleReviewSubmit);

            if (carouselElement && state.product.images) {
                const carouselImages = state.product.images.map((src) => ({
                    src,
                    alt: state.product.name,
                }));
                carouselElement.images = carouselImages;

                thumbnailContainers.forEach((container) => {
                    container.addEventListener('click', () => {
                        const slideIndex = parseInt(container.dataset.slideTo);

                        const carouselId = carouselElement.querySelector('.carousel')?.id;
                        if (carouselId) {
                            const carousel = new window.bootstrap.Carousel(
                                document.getElementById(carouselId)
                            );
                            carousel.to(slideIndex);

                            thumbnailContainers.forEach((thumb) =>
                                thumb.classList.remove('active')
                            );
                            container.classList.add('active');
                        }
                    });
                });

                const carouselId = carouselElement.querySelector('.carousel')?.id;
                if (carouselId) {
                    document
                        .getElementById(carouselId)
                        ?.addEventListener('slide.bs.carousel', (event) => {
                            thumbnailContainers.forEach((thumb) =>
                                thumb.classList.remove('active')
                            );
                            if (thumbnailContainers[event.to]) {
                                thumbnailContainers[event.to].classList.add('active');
                            }
                        });
                }
            }
        }
    };

    const cleanup = () => {
        if (modalCleanup) {
            modalCleanup();
            modalCleanup = null;
        }

        const modalOverlay = document.querySelector('#message-modal-overlay');
        if (modalOverlay && modalOverlay.parentElement) {
            modalOverlay.parentElement.remove();
        }
    };

    return { init, cleanup };
}
