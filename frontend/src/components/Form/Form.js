const createInputElement = (field) => {
    const input = document.createElement('custom-input');
    input.setAttribute('label', field.label);
    input.setAttribute('type', field.type);
    input.setAttribute('name', field.name);

    if (field.placeholder) input.setAttribute('placeholder', field.placeholder);
    if (field.value) input.setAttribute('value', field.value);
    if (field.rows && field.type === 'textarea') input.setAttribute('rows', field.rows);

    return input;
};

const extractFormData = (shadowRoot) => {
    const inputs = shadowRoot.querySelectorAll('custom-input');
    return Array.from(inputs).reduce((data, inputElement) => {
        const name = inputElement.getAttribute('name');
        const input = inputElement.shadowRoot.querySelector('input');
        const value = input ? input.value : '';
        return name ? { ...data, [name]: value } : data;
    }, {});
};

const createSubmitHandler = (element, onSubmit) => (e) => {
    e.preventDefault();
    const data = extractFormData(element.shadowRoot);

    element.dispatchEvent(
        new CustomEvent('form-submit', {
            bubbles: true,
            composed: true,
            detail: { data },
        })
    );

    if (onSubmit) onSubmit(data);
};

const createSubmitButton = (config) => {
    const buttonConfig = config || { text: 'Submit', variant: 'primary' };
    const button = document.createElement('custom-button');
    button.setAttribute('text', buttonConfig.text);
    button.setAttribute('variant', buttonConfig.variant);
    return button;
};

const createHiddenSubmit = () => {
    const hiddenSubmit = document.createElement('button');
    hiddenSubmit.type = 'submit';
    hiddenSubmit.style.display = 'none';
    return hiddenSubmit;
};

const setupButtonHandler = (submitButton, hiddenSubmit) => {
    submitButton.onClick = () => hiddenSubmit.click();
};

const buildForm = (element, config, onSubmit) => {
    const form = document.createElement('form');
    form.addEventListener('submit', createSubmitHandler(element, onSubmit));

    config.fields.map(createInputElement).forEach((input) => form.appendChild(input));

    const submitButton = createSubmitButton(config.submitButton);
    const hiddenSubmit = createHiddenSubmit();
    setupButtonHandler(submitButton, hiddenSubmit);

    form.appendChild(submitButton);
    form.appendChild(hiddenSubmit);

    return form;
};

const renderForm = (element, config, onSubmit) => {
    if (!config) return;
    element.shadowRoot.innerHTML = '';
    element.shadowRoot.appendChild(buildForm(element, config, onSubmit));
};

class CustomForm extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this._config = null;
        this._onSubmit = null;
    }

    set config(value) {
        this._config = value;
        renderForm(this, value, this._onSubmit);
    }

    get config() {
        return this._config;
    }

    set onSubmit(callback) {
        this._onSubmit = callback;
    }

    get onSubmit() {
        return this._onSubmit;
    }
}

const registerFormComponent = () => {
    customElements.define('custom-form', CustomForm);
};

registerFormComponent();

export const FormComponent = { registerFormComponent };
export default FormComponent;
