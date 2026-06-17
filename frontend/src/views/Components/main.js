import '../../components/index.js';

const initializeComponents = () => {
    const container = document.getElementById('components-container');

    if (!container) {
        console.error('#components-container not found. Make sure it exists in the view HTML.');
        return;
    }

    const formWrapper = document.createElement('div');
    formWrapper.className = 'component-wrapper';
    const formTitle = document.createElement('h3');
    formTitle.innerText = 'FormComponent (<custom-form>)';
    formWrapper.appendChild(formTitle);

    const formConfig = {
        fields: [
            {
                type: 'text',
                name: 'username',
                label: 'Username',
                placeholder: 'Enter your username',
            },
            {
                type: 'email',
                name: 'email',
                label: 'Email',
                placeholder: 'Enter your email',
            },
            {
                type: 'password',
                name: 'password',
                label: 'Password',
                placeholder: 'Enter your password',
            },
            {
                type: 'textarea',
                name: 'bio',
                label: 'Biography',
                rows: 4,
                placeholder: 'Tell us about yourself...',
            },
        ],
        submitButton: {
            text: 'Send Registration',
            variant: 'success',
        },
    };

    const formElement = document.createElement('custom-form');
    formElement.config = formConfig;
    formElement.addEventListener('form-submit', (event) => {
        const formData = event.detail.data;
        alert(`User: ${formData.username}\nEmail: ${formData.email}`);
    });

    formWrapper.appendChild(formElement);
    container.appendChild(formWrapper);

    const baseComponentsWrapper = document.createElement('div');
    baseComponentsWrapper.className = 'component-wrapper';
    baseComponentsWrapper.innerHTML = `<hr><h3>InputComponent & ButtonComponent</h3>`;

    const nameInput = document.createElement('custom-input');
    nameInput.setAttribute('label', 'Name');
    nameInput.setAttribute('placeholder', 'Write your name...');
    nameInput.onInput = (event) => {
        console.log('The value of the Name input is:', event.target.value);
    };

    const emailInput = document.createElement('custom-input');
    emailInput.setAttribute('label', 'Email (with error)');
    emailInput.setAttribute('type', 'email');
    emailInput.setAttribute('value', 'invalid-text');
    emailInput.setAttribute('error-message', 'Please enter a valid email address.');

    const submitButton = document.createElement('custom-button');
    submitButton.setAttribute('text', 'Send');
    submitButton.setAttribute('variant', 'primary');
    submitButton.onClick = () => {
        alert('Click Submit!');
    };

    const cancelButton = document.createElement('custom-button');
    cancelButton.setAttribute('text', 'Cancel (disabled)');
    cancelButton.setAttribute('variant', 'secondary');
    cancelButton.setAttribute('disabled', '');

    baseComponentsWrapper.appendChild(nameInput);
    baseComponentsWrapper.appendChild(emailInput);
    baseComponentsWrapper.innerHTML += '<br/>';
    baseComponentsWrapper.appendChild(submitButton);
    baseComponentsWrapper.appendChild(cancelButton);
    container.appendChild(baseComponentsWrapper);

    const carouselWrapper = document.createElement('div');
    carouselWrapper.className = 'component-wrapper';
    carouselWrapper.innerHTML = '<hr><h3>CarouselComponent (&lt;custom-carousel&gt;)</h3>';

    const carouselSizeContainer = document.createElement('div');
    carouselSizeContainer.className = 'carousel-standard-size';

    const carouselImages = [
        {
            src: '/images/slide1.jpg',
            alt: 'Description for the first slide',
        },
        {
            src: '/images/slide2.jpg',
            alt: 'Description for the second slide',
        },
        {
            src: '/images/slide3.jpg',
            alt: 'Description for the third slide',
        },
    ];

    const imageCarousel = document.createElement('custom-carousel');
    imageCarousel.images = carouselImages;
    carouselSizeContainer.appendChild(imageCarousel);
    carouselWrapper.appendChild(carouselSizeContainer);
    container.appendChild(carouselWrapper);

    const cardWrapper = document.createElement('div');
    cardWrapper.className = 'component-wrapper';
    const cardTitle = document.createElement('h3');
    cardTitle.innerText = 'CardComponent (<custom-card>)';
    cardWrapper.appendChild(cardTitle);

    const cardConfig = {
        title: 'Card Title',
        subtitle: 'Card Subtitle',
        body: 'This is the body of the card. It can contain a lot of text and will scroll if necessary.',
        image: {
            src: '/images/xbox.jpg',
            alt: 'Placeholder Image',
        },
        actions: [
            {
                text: 'Accept',
                variant: 'primary',
                callback: 'handleAccept',
            },
            {
                text: 'Decline',
                variant: 'danger',
                callback: 'handleDecline',
            },
        ],
    };

    window.handleAccept = () => {
        alert('Accepted!');
    };

    window.handleDecline = () => {
        alert('Declined!');
    };

    const cardElement = document.createElement('custom-card');
    cardElement.config = cardConfig;
    cardWrapper.appendChild(cardElement);
    container.appendChild(cardWrapper);

    const progressWrapper = document.createElement('div');
    progressWrapper.className = 'component-wrapper';
    progressWrapper.innerHTML =
        '<hr><h3>ProgressIndicatorComponent (&lt;progress-indicator&gt;)</h3>';

    const progress1 = document.createElement('progress-indicator');
    progress1.setAttribute('value', '45');
    progress1.setAttribute('max', '100');
    progress1.setAttribute('label', 'Simple Progress');
    progress1.setAttribute('show-percentage', '');
    progressWrapper.appendChild(progress1);

    const progress2 = document.createElement('progress-indicator');
    progress2.setAttribute('value', '75');
    progress2.setAttribute('label', 'Upload Progress');
    progress2.setAttribute('show-percentage', '');
    progress2.setAttribute('variant', 'success');
    progressWrapper.appendChild(progress2);

    const progress3 = document.createElement('progress-indicator');
    progress3.setAttribute('value', '30');
    progress3.setAttribute('label', 'Processing');
    progress3.setAttribute('show-percentage', '');
    progress3.setAttribute('variant', 'warning');
    progressWrapper.appendChild(progress3);

    const progress4 = document.createElement('progress-indicator');
    progress4.setAttribute('value', '90');
    progress4.setAttribute('label', 'Critical Task');
    progress4.setAttribute('show-percentage', '');
    progress4.setAttribute('variant', 'danger');
    progressWrapper.appendChild(progress4);

    const progress5 = document.createElement('progress-indicator');
    progress5.setAttribute('value', '0');
    progress5.setAttribute('max', '100');
    progress5.setAttribute('label', 'Animated Progress');
    progress5.setAttribute('show-percentage', '');
    progress5.setAttribute('variant', 'info');
    progress5.setAttribute('height', '12px');
    progressWrapper.appendChild(progress5);

    let progressValue = 0;
    const progressInterval = setInterval(() => {
        progressValue += Math.random() * 15;
        if (progressValue >= 100) {
            progressValue = 100;
            clearInterval(progressInterval);
        }
        progress5.setAttribute('value', Math.floor(progressValue));
    }, 500);

    container.appendChild(progressWrapper);

    const tooltipWrapper = document.createElement('div');
    tooltipWrapper.className = 'component-wrapper';
    tooltipWrapper.innerHTML = '<hr><h3>TooltipComponent (&lt;custom-tooltip&gt;)</h3>';
    const tooltipContainer = document.createElement('div');
    tooltipContainer.style.display = 'flex';
    tooltipContainer.style.flexDirection = 'column';
    tooltipContainer.style.gap = '10px';
    tooltipContainer.style.alignItems = 'center';

    const createButtonSpan = (text) => {
        const span = document.createElement('span');
        span.innerText = text;
        span.className = 'tooltip-button-trigger';
        return span;
    };

    const tooltipTop = document.createElement('custom-tooltip');
    tooltipTop.setAttribute('text', 'Tooltip Top');
    tooltipTop.setAttribute('position', 'top');
    tooltipTop.appendChild(createButtonSpan('Put cursor here(top)'));
    tooltipContainer.appendChild(tooltipTop);

    const tooltipBottom = document.createElement('custom-tooltip');
    tooltipBottom.setAttribute('text', 'Tooltip bottom');
    tooltipBottom.setAttribute('position', 'bottom');
    tooltipBottom.appendChild(createButtonSpan('Put cursor here(bottom)'));
    tooltipContainer.appendChild(tooltipBottom);

    const tooltipLeft = document.createElement('custom-tooltip');
    tooltipLeft.setAttribute('text', 'Tooltip left');
    tooltipLeft.setAttribute('position', 'left');
    tooltipLeft.appendChild(createButtonSpan('Put cursor here(left)'));
    tooltipContainer.appendChild(tooltipLeft);

    const tooltipRight = document.createElement('custom-tooltip');
    tooltipRight.setAttribute('text', 'Tooltip right');
    tooltipRight.setAttribute('position', 'right');
    tooltipRight.appendChild(createButtonSpan('Put cursor here(right)'));
    tooltipContainer.appendChild(tooltipRight);

    tooltipWrapper.appendChild(tooltipContainer);
    container.appendChild(tooltipWrapper);

    const headerConfig = {
        logo: {
            src: '/images/neighborBuyLogo.png',
            alt: 'Component Library',
            width: 80,
            height: 80,
        },
        links: [
            { text: 'Home', href: '#', active: true },
            { text: 'Products', href: '#', active: true },
            { text: 'Contact', href: '#', active: true },
            {
                text: 'User',
                dropdownItems: [
                    { text: 'Profile', href: '#' },
                    { text: 'Seller view', href: '#' },
                    { isDivider: true },
                    { text: 'Log Out', href: '#' },
                ],
                active: true,
            },
        ],
        showSearch: true,
    };

    const header = document.createElement('custom-header');
    header.config = headerConfig;
    container.parentNode.insertBefore(header, container);
};

document.addEventListener('DOMContentLoaded', initializeComponents);

export default initializeComponents;
