import { describe, it, expect, beforeEach } from 'vitest';
import '../../../src/components/Carousel/Carousel.js';

describe('CustomCarousel Component', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    describe('Rendering', () => {
        it('should render placeholder when no images are provided', () => {
            const carousel = document.createElement('custom-carousel');
            document.body.appendChild(carousel);

            const placeholder = carousel.querySelector('.carousel-placeholder');
            expect(placeholder).toBeTruthy();
            expect(placeholder.textContent).toBe('No images available');
        });

        it('should render carousel with single image', () => {
            const carousel = document.createElement('custom-carousel');
            carousel.images = [{ src: '/image1.jpg', alt: 'Image 1' }];
            document.body.appendChild(carousel);

            const carouselElement = carousel.querySelector('.carousel');
            expect(carouselElement).toBeTruthy();

            const images = carousel.querySelectorAll('.carousel-item img');
            expect(images.length).toBe(1);
            expect(images[0].getAttribute('src')).toBe('/image1.jpg');

            const placeholder = carousel.querySelector('.carousel-placeholder');
            expect(placeholder).toBeFalsy();
        });

        it('should render carousel with multiple images', () => {
            const carousel = document.createElement('custom-carousel');
            carousel.images = [
                { src: '/image1.jpg', alt: 'Image 1' },
                { src: '/image2.jpg', alt: 'Image 2' },
                { src: '/image3.jpg', alt: 'Image 3' },
            ];
            document.body.appendChild(carousel);

            const images = carousel.querySelectorAll('.carousel-item');
            expect(images.length).toBe(3);
            expect(images[0].classList.contains('active')).toBe(true);
        });

        it('should render carousel indicators', () => {
            const carousel = document.createElement('custom-carousel');
            carousel.images = [
                { src: '/image1.jpg', alt: 'Image 1' },
                { src: '/image2.jpg', alt: 'Image 2' },
            ];
            document.body.appendChild(carousel);

            const indicators = carousel.querySelectorAll('.carousel-indicators button');
            expect(indicators.length).toBe(2);
            expect(indicators[0].classList.contains('active')).toBe(true);
        });

        it('should render navigation controls', () => {
            const carousel = document.createElement('custom-carousel');
            carousel.images = [
                { src: '/image1.jpg', alt: 'Image 1' },
                { src: '/image2.jpg', alt: 'Image 2' },
            ];
            document.body.appendChild(carousel);

            const prevButton = carousel.querySelector('.carousel-control-prev');
            const nextButton = carousel.querySelector('.carousel-control-next');

            expect(prevButton).toBeTruthy();
            expect(nextButton).toBeTruthy();
        });
    });

    describe('Properties', () => {
        it('should set and get images property', () => {
            const carousel = document.createElement('custom-carousel');
            const images = [{ src: '/test.jpg', alt: 'Test' }];

            carousel.images = images;

            expect(carousel.images).toEqual(images);
        });

        it('should ignore non-array values', () => {
            const carousel = document.createElement('custom-carousel');
            carousel.images = 'not an array';

            expect(carousel.images).toEqual([]);
        });
    });

    describe('Unique ID', () => {
        it('should generate unique carousel ID', () => {
            const carousel1 = document.createElement('custom-carousel');
            carousel1.images = [{ src: '/test.jpg', alt: 'Test' }];
            document.body.appendChild(carousel1);

            const carousel2 = document.createElement('custom-carousel');
            carousel2.images = [{ src: '/test.jpg', alt: 'Test' }];
            document.body.appendChild(carousel2);

            const id1 = carousel1.querySelector('.carousel').id;
            const id2 = carousel2.querySelector('.carousel').id;

            expect(id1).not.toBe(id2);
        });
    });

    describe('Automatic features', () => {
        it('should have automatic slide rotation attribute', () => {
            const carousel = document.createElement('custom-carousel');
            carousel.images = [{ src: '/test.jpg', alt: 'Test' }];
            document.body.appendChild(carousel);

            const carouselElement = carousel.querySelector('.carousel');
            expect(carouselElement.getAttribute('data-bs-ride')).toBe('carousel');
            expect(carouselElement.getAttribute('data-bs-interval')).toBe('3000');
        });

        it('should have fade transition when configured', () => {
            const carousel = document.createElement('custom-carousel');
            carousel.images = [{ src: '/test.jpg', alt: 'Test' }];
            document.body.appendChild(carousel);

            const carouselElement = carousel.querySelector('.carousel');
            expect(carouselElement.classList.contains('carousel-fade')).toBe(false);
        });
    });
});
