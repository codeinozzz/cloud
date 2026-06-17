export const ErrorView = {
    render: (errorMessage = 'An unexpected error occurred.') => `
        <div class="error-view text-center py-5">
            <h1 class="display-4">Oops!</h1>
            <p class="lead">Something went wrong.</p>
            
            <!-- ¡USA LA VARIABLE AQUÍ! -->
            <p class="text-muted">${errorMessage}</p>

            <button onclick="window.location.reload()" class="btn btn-primary mt-3">Try Again</button>
        </div>
    `,
    afterRender: () => {},
    cleanup: () => {},
};
