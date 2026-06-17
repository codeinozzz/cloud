const createInputHTML = (attrs) => {
    const internalId = attrs.name ? `input-${attrs.name}` : `input-${Math.random()}`;
    const label = attrs.label || '';
    const type = attrs.type || 'text';
    const value = attrs.value || '';
    const placeholder = attrs.placeholder || '';
    const name = attrs.name || '';
    const errorMessage = attrs.errorMessage || '';

    const inputClass = `form-control ${errorMessage ? 'is-invalid' : ''}`;

    return `
        <div class="mb-3">
            ${label ? `<label for="${internalId}" class="form-label">${label}</label>` : ''}
            <input
                type="${type}"
                id="${internalId}"
                name="${name}"
                class="${inputClass}"
                value="${value}"
                placeholder="${placeholder}"
            />
            ${errorMessage ? `<div class="invalid-feedback d-block">${errorMessage}</div>` : ''}
        </div>
    `;
};

class CustomInput extends HTMLElement {
    static get observedAttributes() {
        return ['label', 'type', 'value', 'placeholder', 'error-message', 'name'];
    }

    constructor() {
        super();
        this._boundOnInput = this._onInput.bind(this);
        this._boundOnChange = this._onChange.bind(this);
    }

    connectedCallback() {
        this.render();
        this._attachInputListeners();
    }

    disconnectedCallback() {
        this._detachInputListeners();
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (oldValue !== newValue) {
            this.render();
            this._attachInputListeners();
        }
    }

    get value() {
        const input = this.querySelector('input');
        return input ? input.value : '';
    }

    set value(val) {
        const input = this.querySelector('input');
        if (input) {
            input.value = val;
        }
    }

    render() {
        const attributes = {
            label: this.getAttribute('label'),
            type: this.getAttribute('type'),
            value: this.getAttribute('value'),
            placeholder: this.getAttribute('placeholder'),
            errorMessage: this.getAttribute('error-message'),
            name: this.getAttribute('name'),
        };
        this.innerHTML = createInputHTML(attributes);
    }

    _attachInputListeners() {
        this._detachInputListeners();
        const input = this.querySelector('input');
        if (input) {
            input.addEventListener('input', this._boundOnInput);
            input.addEventListener('change', this._boundOnChange);
        }
    }

    _detachInputListeners() {
        const input = this.querySelector('input');
        if (input) {
            input.removeEventListener('input', this._boundOnInput);
            input.removeEventListener('change', this._boundOnChange);
        }
    }

    _onInput(event) {
        this.dispatchEvent(
            new CustomEvent('input', {
                bubbles: true,
                composed: true,
                detail: {
                    value: event.target.value,
                    name: event.target.name,
                },
            })
        );
    }

    _onChange(event) {
        this.dispatchEvent(
            new CustomEvent('change', {
                bubbles: true,
                composed: true,
                detail: {
                    value: event.target.value,
                    name: event.target.name,
                },
            })
        );
    }
}

if (!customElements.get('custom-input')) {
    customElements.define('custom-input', CustomInput);
}
