const createSpinnerHTML = (attrs) => {
    const text = attrs.text || 'Loading...';
    const size = attrs.size || '';
    const variant = attrs.variant || 'primary';

    const spinnerSizeClass = size ? `spinner-border-${size}` : '';
    const spinnerClass = `spinner-border text-${variant} ${spinnerSizeClass}`;

    return `
        <div class="spinner-container text-center py-5">
            <div class="${spinnerClass}" role="status">
                <span class="visually-hidden">${text}</span>
            </div>
            ${text ? `<p class="spinner-text mt-3 text-muted">${text}</p>` : ''}
        </div>
    `;
};

class CustomSpinner extends HTMLElement {
    static get observedAttributes() {
        return ['text', 'size', 'variant'];
    }

    constructor() {
        super();
    }

    connectedCallback() {
        this.render();
    }

    attributeChangedCallback() {
        this.render();
    }

    render() {
        const attributes = {
            text: this.getAttribute('text'),
            size: this.getAttribute('size'),
            variant: this.getAttribute('variant'),
        };
        this.innerHTML = createSpinnerHTML(attributes);
    }
}

if (!customElements.get('custom-spinner')) {
    customElements.define('custom-spinner', CustomSpinner);
}
