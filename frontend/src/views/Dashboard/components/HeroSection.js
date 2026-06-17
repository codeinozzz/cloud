export const createHeroSectionHTML = () => `
    <div class="container">
        <div class="row align-items-center">
            <div class="col-lg-6">
                <h1 class="display-4 fw-bold mb-3">Welcome to <span class="text-primary">NeighborBuy</span></h1>
                <p class="lead text-muted mb-4">
                    Discover amazing products from your local community. Buy, sell, and connect with neighbors in a trusted marketplace.
                </p>
                <div class="d-flex gap-3">
                    <a href="#/products" class="btn btn-primary btn-lg">Browse Products</a>
                    <a href="#/about" class="btn btn-outline-primary btn-lg">Learn More</a>
                </div>
            </div>

            <!-- Right column: Hero image (NeighborBuy logo or illustration) -->
            <div class="col-lg-6 d-none d-lg-block">
                <img src="/images/NeighborBuyLogo_Christmas.png" alt="NeighborBuy Community" class="img-fluid rounded shadow" />
            </div>
        </div>
    </div>
`;
