import '../../components/Spinner/Spinner.js';

const createProductCardHTML = (product) => `
    <div class="col">
        <div class="card h-100 shadow-sm">
            <img src="${product.image}" class="card-img-top" alt="${product.name}" style="height: 250px; object-fit: contain; padding: 1rem;">
            <div class="card-body d-flex flex-column">
                <h5 class="card-title">${product.name}</h5>
                <p class="card-text text-primary fw-bold fs-5 mb-2">$${product.price}</p>
                <p class="card-text text-muted small mb-3">${product.description ? product.description.substring(0, 80) + '...' : ''}</p>
                ${
                    product.stock > 0
                        ? `<p class="card-text text-success small">In Stock: ${product.stock}</p>`
                        : '<p class="card-text text-danger small">Out of Stock</p>'
                }
                <div class="mt-auto">
                    <a href="#/products/${product.id}" class="btn btn-primary w-100">View Details</a>
                </div>
            </div>
        </div>
    </div>
`;

export function createStoreDetailTemplate(state) {
    const { store, products, isLoading, error } = state;

    if (isLoading) {
        return `<div class="p-5"><custom-spinner text="Loading store details..."></custom-spinner></div>`;
    }

    if (error) {
        return `<div class="alert alert-danger">${error}</div>`;
    }

    return `
        <div class="container my-5">
            <a href="#/stores" class="back-link mb-4 d-inline-block text-decoration-none">
                <i class="bi bi-arrow-left"></i> Back to stores
            </a>
            
            <!-- Store Header -->
            <div class="store-header d-flex align-items-center gap-4 p-4 bg-light rounded shadow-sm mb-4">
                <img src="${store.logo}" alt="${store.storeName} logo" class="store-logo rounded-circle" style="width: 120px; height: 120px; object-fit: cover;">
                <div class="flex-grow-1">
                    <h1 class="store-name mb-2">${store.storeName}</h1>
                    <p class="text-muted mb-1">by ${store.userId}</p>
                    <p class="text-muted small mb-0">
                        <i class="bi bi-star-fill text-warning"></i> 4.8 (245 reviews) | 
                        <i class="bi bi-geo-alt-fill"></i> Location (Mock) | 
                        <i class="bi bi-box-seam"></i> ${products.length} products
                    </p>
                </div>
                <div class="ms-auto">
                    <button class="btn btn-dark">
                        <i class="bi bi-chat-dots"></i> Contact Seller
                    </button>
                </div>
            </div>
            
            <!-- Tabs -->
            <ul class="nav nav-tabs mb-4">
                <li class="nav-item">
                    <a class="nav-link active" href="#">Products (${products.length})</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="#">About</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="#">Reviews (Mock)</a>
                </li>
            </ul>
            
            <!-- Products Grid -->
            <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 row-cols-xl-4 g-4">
                ${
                    products.length > 0
                        ? products.map(createProductCardHTML).join('')
                        : '<div class="col-12"><p class="text-center text-muted">No products available in this store.</p></div>'
                }
            </div>
        </div>
    `;
}
