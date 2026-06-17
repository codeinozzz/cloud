const getTooltipAttributes = (element) => ({
    text: element.getAttribute('text') || '',
    position: element.getAttribute('position') || 'top',
    disabled: element.hasAttribute('disabled'),
});

const createTooltipStyles = () => `
  <style>
    .tooltip-button-trigger { display: inline-block; padding: 8px 15px; border: 1px solid #ccc; cursor: pointer; }
    .tooltiptext { visibility: hidden; background-color: #333; color: #fff; padding: 7px 10px; position: absolute; z-index: 1000; opacity: 0; transition: opacity 0.3s; }
    :host(:hover) .tooltiptext { visibility: visible; opacity: 1; }
    .tooltiptext.top { bottom: calc(100% + 10px); left: 50%; transform: translateX(-50%); }
    .tooltiptext.bottom { top: calc(100% + 10px); left: 50%; transform: translateX(-50%); }
    .tooltiptext.left { top: 50%; right: calc(100% + 10px); transform: translateY(-50%); }
    .tooltiptext.right { top: 50%; left: calc(100% + 10px); transform: translateY(-50%); }
  </style>
`;

const createTooltipHTML = (attrs) => `
  ${createTooltipStyles()}
  <div class="tooltip-button-trigger">
    <slot></slot>
  </div>
  <div class="tooltiptext ${attrs.position}">${attrs.text}</div>
`;

const renderTooltip = (element) => {
    const attrs = getTooltipAttributes(element);
    element.shadowRoot.innerHTML = createTooltipHTML(attrs);
};

class CustomTooltip extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this._text = '';
        this._position = 'top';
        this._disabled = false;
    }

    static get observedAttributes() {
        return ['text', 'position', 'disabled'];
    }

    connectedCallback() {
        const attrs = getTooltipAttributes(this);
        this._text = attrs.text;
        this._position = attrs.position;
        this._disabled = attrs.disabled;
        renderTooltip(this);
    }

    attributeChangedCallback() {
        const attrs = getTooltipAttributes(this);
        this._text = attrs.text;
        this._position = attrs.position;
        this._disabled = attrs.disabled;
        renderTooltip(this);
    }

    set text(newText) {
        this._text = newText;
        this.setAttribute('text', newText);
    }

    get text() {
        return this._text;
    }

    set position(newPosition) {
        this._position = newPosition;
        this.setAttribute('position', newPosition);
    }

    get position() {
        return this._position;
    }

    set disabled(isDisabled) {
        this._disabled = isDisabled;
        if (isDisabled) this.setAttribute('disabled', '');
        else this.removeAttribute('disabled');
    }

    get disabled() {
        return this._disabled;
    }
}

const registerTooltipComponent = () => {
    customElements.define('custom-tooltip', CustomTooltip);
};

registerTooltipComponent();

export const TooltipComponent = { registerTooltipComponent };
export default TooltipComponent;
