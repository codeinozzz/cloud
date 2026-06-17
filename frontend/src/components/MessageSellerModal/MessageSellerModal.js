export const createMessageModal = (productName, onSend, onClose) => {
    const predefinedMessages = [
        `Hello! Is this product still available?`,
        `Hi, I'm interested in "${productName}". Can you provide more details?`,
        `What's the condition of this item?`,
        `Is the price negotiable?`,
        `Can you ship this product?`,
    ];

    const modalHTML = `
        <div class="message-modal-overlay" id="message-modal-overlay">
            <div class="message-modal">
                <div class="message-modal-header">
                    <h3>Message Seller</h3>
                    <button class="message-modal-close" id="close-modal-btn">
                        <i class="bi bi-x-lg"></i>
                    </button>
                </div>
                <div class="message-modal-body">
                    <p class="text-muted mb-3">Select a quick message or write your own:</p>
                    
                    <div class="predefined-messages mb-4">
                        ${predefinedMessages
                            .map(
                                (msg) => `
                            <button 
                                class="predefined-message-btn" 
                                data-message="${msg.replace(/"/g, '&quot;')}"
                            >
                                ${msg}
                            </button>
                        `
                            )
                            .join('')}
                    </div>

                    <div class="custom-message-section">
                        <label for="custom-message" class="form-label">Or write your own message:</label>
                        <textarea 
                            id="custom-message" 
                            class="form-control" 
                            rows="4" 
                            placeholder="Type your message here..."
                        ></textarea>
                    </div>
                </div>
                <div class="message-modal-footer">
                    <button class="btn btn-secondary" id="cancel-message-btn">Cancel</button>
                    <button class="btn btn-primary" id="send-message-btn">Send Message</button>
                </div>
            </div>
        </div>
    `;

    return {
        html: modalHTML,
        attachListeners: (container) => {
            const overlay = container.querySelector('#message-modal-overlay');
            const closeBtn = container.querySelector('#close-modal-btn');
            const cancelBtn = container.querySelector('#cancel-message-btn');
            const sendBtn = container.querySelector('#send-message-btn');
            const customMessageTextarea = container.querySelector('#custom-message');
            const predefinedBtns = container.querySelectorAll('.predefined-message-btn');

            predefinedBtns.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const message = btn.dataset.message;
                    customMessageTextarea.value = message;

                    predefinedBtns.forEach((b) => b.classList.remove('selected'));
                    btn.classList.add('selected');
                });
            });

            const handleClose = () => {
                overlay.classList.add('fade-out');
                setTimeout(() => {
                    onClose();
                }, 200);
            };

            closeBtn.addEventListener('click', handleClose);
            cancelBtn.addEventListener('click', handleClose);

            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    handleClose();
                }
            });

            sendBtn.addEventListener('click', () => {
                const message = customMessageTextarea.value.trim();

                if (!message) {
                    alert('Please select or write a message');
                    return;
                }

                onSend(message);
                handleClose();
            });

            const handleEscape = (e) => {
                if (e.key === 'Escape') {
                    handleClose();
                }
            };

            document.addEventListener('keydown', handleEscape);

            return () => {
                document.removeEventListener('keydown', handleEscape);
            };
        },
    };
};
