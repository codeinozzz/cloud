const createCarouselHTML = (images, carouselId) => {
    if (!images || images.length === 0) return '';

    return `
        <div id="${carouselId}" class="carousel slide" data-bs-ride="carousel" data-bs-interval="3000">
            <div class="carousel-indicators">
                ${images
                    .map(
                        (_, index) => `
                    <button 
                        type="button" 
                        data-bs-target="#${carouselId}" 
                        data-bs-slide-to="${index}" 
                        class="${index === 0 ? 'active' : ''}" 
                        aria-current="${index === 0 ? 'true' : 'false'}"
                        aria-label="Slide ${index + 1}"
                    ></button>
                `
                    )
                    .join('')}
            </div>
            <div class="carousel-inner">
                ${images
                    .map(
                        (image, index) => `
                    <div class="carousel-item ${index === 0 ? 'active' : ''}">
                        <img src="${image.src}" class="d-block w-100" alt="${image.alt}"
                             loading="lazy">
                    </div>
                `
                    )
                    .join('')}
            </div>
            <button class="carousel-control-prev" type="button" data-bs-target="#${carouselId}" data-bs-slide="prev">
                <span class="carousel-control-prev-icon" aria-hidden="true"></span>
                <span class="visually-hidden">Previous</span>
            </button>
            <button class="carousel-control-next" type="button" data-bs-target="#${carouselId}" data-bs-slide="next">
                <span class="carousel-control-next-icon" aria-hidden="true"></span>
                <span class="visually-hidden">Next</span>
            </button>
        </div>
    `;
};

class CustomCarousel extends HTMLElement {
    constructor() {
        super();
        this._images = [];
        this.carousel = null;
        this.interval = null;
        this.pauseOnHover = true;
    }

    connectedCallback() {
        this.render();
        this.initializeCarousel();
    }

    disconnectedCallback() {
        this.stopAutoSlide();
    }

    set images(value) {
        if (value && Array.isArray(value)) {
            this._images = value;
            if (this.isConnected) {
                this.render();
                this.initializeCarousel();
            }
        }
    }

    get images() {
        return this._images;
    }

    render() {
        if (this._images.length === 0) {
            this.innerHTML = '<div class="carousel-placeholder">No images available</div>';
            return;
        }

        const carouselId = `carousel-${this.id || Math.random().toString(36).substring(2, 9)}`;
        this.innerHTML = createCarouselHTML(this._images, carouselId);
    }

    initializeCarousel() {
        const carouselElement = this.querySelector('.carousel');
        if (!carouselElement) return;

        if (window.bootstrap && window.bootstrap.Carousel) {
            const carousel = new window.bootstrap.Carousel(carouselElement, {
                interval: 3000,
                wrap: true,
                pause: this.pauseOnHover ? 'hover' : false,
                touch: true,
            });

            this.preloadImages();

            if (this.pauseOnHover) {
                carouselElement.addEventListener('mouseenter', () => {
                    carousel.pause();
                });
                carouselElement.addEventListener('mouseleave', () => {
                    carousel.cycle();
                });
            }

            document.addEventListener('visibilitychange', () => {
                if (document.hidden) {
                    carousel.pause();
                } else {
                    carousel.cycle();
                }
            });
        }
    }

    preloadImages() {
        this._images.slice(1, 3).forEach((image) => {
            const img = new Image();
            img.src = image.src;
        });
    }

    stopAutoSlide() {
        const carouselElement = this.querySelector('.carousel');
        if (carouselElement && window.bootstrap) {
            const carousel = window.bootstrap.Carousel.getInstance(carouselElement);
            if (carousel) {
                carousel.pause();
            }
        }
    }

    startAutoSlide() {
        const carouselElement = this.querySelector('.carousel');
        if (carouselElement && window.bootstrap) {
            const carousel = window.bootstrap.Carousel.getInstance(carouselElement);
            if (carousel) {
                carousel.cycle();
            }
        }
    }
}

if (!customElements.get('custom-carousel')) {
    customElements.define('custom-carousel', CustomCarousel);
}
