const calculatePercentage = (value, max) => Math.round((value / max) * 100);
const clampValue = (value, min, max) => Math.max(min, Math.min(value, max));

const getProgressAttributes = (element) => ({
    value: parseInt(element.getAttribute('value')) || 0,
    max: parseInt(element.getAttribute('max')) || 100,
    label: element.getAttribute('label') || '',
    showPercentage: element.hasAttribute('show-percentage'),
    variant: element.getAttribute('variant') || 'primary',
    height: element.getAttribute('height') || '8px',
});

const createProgressStyles = (height) => `
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
  <style>
    .progress-label { display: flex; justify-content: space-between; margin-bottom: 8px; }
    .progress { background-color: #e9ecef; border-radius: 4px; overflow: hidden; }
    .progress-bar { height: ${height}; transition: width 0.3s ease; border-radius: 4px; }
  </style>
`;

const createLabelHTML = (label, showPercentage, percentage) =>
    label
        ? `
      <div class="progress-label">
        <span>${label}</span>
        ${showPercentage ? `<span>${percentage}%</span>` : ''}
      </div>
    `
        : '';

const createProgressHTML = (attrs, percentage) => `
  ${createProgressStyles(attrs.height)}
  <div class="progress-container">
    ${createLabelHTML(attrs.label, attrs.showPercentage, percentage)}
    <div class="progress">
      <div class="progress-bar bg-${attrs.variant}" style="width: ${percentage}%"></div>
    </div>
  </div>
`;

const renderProgress = (element) => {
    const attrs = getProgressAttributes(element);
    const percentage = calculatePercentage(attrs.value, attrs.max);
    element.shadowRoot.innerHTML = createProgressHTML(attrs, percentage);
};

class ProgressIndicator extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this._value = 0;
        this._max = 100;
    }

    static get observedAttributes() {
        return ['value', 'max', 'label', 'show-percentage', 'variant', 'height'];
    }

    connectedCallback() {
        const attrs = getProgressAttributes(this);
        this._value = attrs.value;
        this._max = attrs.max;
        renderProgress(this);
    }

    attributeChangedCallback() {
        const attrs = getProgressAttributes(this);
        this._value = attrs.value;
        this._max = attrs.max;
        renderProgress(this);
    }

    set value(newValue) {
        this._value = clampValue(newValue, 0, this._max);
        this.setAttribute('value', this._value);
    }

    get value() {
        return this._value;
    }

    set max(newMax) {
        this._max = Math.max(newMax, 1);
        this.setAttribute('max', this._max);
    }

    get max() {
        return this._max;
    }

    increment(amount = 1) {
        this.value = clampValue(this._value + amount, 0, this._max);
    }

    decrement(amount = 1) {
        this.value = clampValue(this._value - amount, 0, this._max);
    }

    reset() {
        this.value = 0;
    }
}

const registerProgressComponent = () => {
    customElements.define('progress-indicator', ProgressIndicator);
};

registerProgressComponent();

export const ProgressIndicatorComponent = { registerProgressComponent };
export default ProgressIndicatorComponent;
