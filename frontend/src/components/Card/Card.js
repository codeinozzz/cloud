const createCardHTML = (config) => {
    if (!config) return '';

    const imageHtml = config.image
        ? `<img src="${config.image.src}" alt="${config.image.alt || ''}" class="card-img-top">`
        : '';
    const titleHtml = config.title ? `<h5 class="card-title">${config.title}</h5>` : '';
    const subtitleHtml = config.subtitle
        ? `<h6 class="card-subtitle mb-2 text-muted">${config.subtitle}</h6>`
        : '';
    const bodyHtml = config.body ? `<p class="card-text">${config.body}</p>` : '';

    const actionsHtml = (config.actions || [])
        .map(
            (action, index) =>
                `<custom-button text="${action.text}" variant="${action.variant || 'primary'}" data-action-index="${index}"></custom-button>`
        )
        .join('');

    return `
        <div class="card">
            ${imageHtml}
            <div class="card-body">
                <div>
                    ${titleHtml}
                    ${subtitleHtml}
                    ${bodyHtml}
                </div>
                <div class="card-actions">
                    ${actionsHtml}
                </div>
            </div>
        </div>
    `;
};

class CustomCard extends HTMLElement {
    constructor() {
        super();
        this._config = null;
    }

    connectedCallback() {
        if (this._config) {
            this.render();
        }
    }

    set config(value) {
        this._config = value;
        if (this.isConnected) {
            this.render();
        }
    }

    get config() {
        return this._config;
    }

    render() {
        this.innerHTML = createCardHTML(this._config);
        this.attachEventListeners();
    }

    attachEventListeners() {
        const actionsContainer = this.querySelector('.card-actions');
        if (actionsContainer) {
            actionsContainer.addEventListener('click', (event) => {
                const button = event.target.closest('custom-button');
                if (!button) return;

                const actionIndex = button.dataset.actionIndex;
                if (actionIndex !== undefined) {
                    this.dispatchEvent(
                        new CustomEvent('actionClicked', {
                            detail: {
                                action: this._config.actions[parseInt(actionIndex, 10)],
                                index: parseInt(actionIndex, 10),
                            },
                            bubbles: true,
                            composed: true,
                        })
                    );
                }
            });
        }
    }
}

if (!customElements.get('custom-card')) {
    customElements.define('custom-card', CustomCard);
}
