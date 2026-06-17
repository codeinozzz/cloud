const createButtonHTML = (attributes) => {
    const text = attributes.text || 'Button';
    const variant = attributes.variant || 'secondary';
    const isDisabled = attributes.isDisabled || false;

    return `
        <button 
            class="btn btn-${variant} w-100" 
            ${isDisabled ? 'disabled' : ''}
        >
            ${text}
        </button>
    `;
};

class CustomButton extends HTMLElement {
    static get observedAttributes() {
        return ['text', 'variant', 'disabled'];
    }

    constructor() {
        super();
        this._onClick = (event) => {
            if (this.hasAttribute('disabled')) {
                event.stopImmediatePropagation();
            }
        };
    }

    connectedCallback() {
        this.render();
        this.addEventListener('click', this._onClick, true);
    }

    disconnectedCallback() {
        this.removeEventListener('click', this._onClick, true);
    }

    attributeChangedCallback() {
        this.render();
    }

    render() {
        const attributes = {
            text: this.getAttribute('text'),
            variant: this.getAttribute('variant'),
            isDisabled: this.hasAttribute('disabled'),
        };
        this.innerHTML = createButtonHTML(attributes);
    }
}

if (!customElements.get('custom-button')) {
    customElements.define('custom-button', CustomButton);
}
