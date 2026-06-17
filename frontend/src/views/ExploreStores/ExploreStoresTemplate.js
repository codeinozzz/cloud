import '../../components/Spinner/Spinner.js';

const createStoreCardHTML = (store) => `
    <a href="#/stores/${store.id}" class="store-card text-decoration-none text-dark">
        <div class="card h-100">
            <img src="${store.logo}" class="card-img-top" alt="${store.storeName} logo">
            <div class="card-body">
                <h5 class="card-title">${store.storeName}</h5>
                <p class="card-subtitle mb-2 text-muted small">by John Smith (Mock)</p> 
                <p class="card-text small">${store.description.substring(0, 100)}...</p>
            </div>
            <div class="card-footer bg-transparent border-top-0 d-flex justify-content-between small">
                <span class="rating">
                    <i class="bi bi-star-fill text-warning"></i>
                    4.8 (245)
                </span>
                <span class="product-count">
                    <i class="bi bi-box-seam"></i>
                    48 products
                </span>
            </div>
        </div>
    </a>
`;

export function createExploreStoresTemplate(state) {
    const { stores, isLoading, error } = state;

    if (isLoading) {
        return `<div class="p-5"><custom-spinner text="Loading stores..."></custom-spinner></div>`;
    }

    if (error) {
        return `<div class="alert alert-danger">${error}</div>`;
    }

    return `
        <div class="container my-5">
            <h1 class="mb-4">Explore Stores</h1>
            <p class="text-muted">Discover amazing stores from your local community</p>

            <div class="filters mb-4">
                <button class="btn btn-dark">All Stores</button>
                <button class="btn btn-outline-secondary">Electronics</button>
                <button class="btn btn-outline-secondary">Fashion</button>
                <button class="btn btn-outline-secondary">Home</button>
                <button class="btn btn-outline-secondary">Sports</button>
                <button class="btn btn-outline-secondary">Books</button>
            </div>

            <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
                ${stores
                    .map(
                        (store) => `
                    <div class="col">
                        ${createStoreCardHTML(store)}
                    </div>
                `
                    )
                    .join('')}
            </div>
        </div>
    `;
}
