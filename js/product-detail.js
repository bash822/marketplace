 
async function initProductDetail() {
    const container = document.querySelector('#productDetail');
    const loadingEl = document.querySelector('#detailLoading');
    const params = new URLSearchParams(window.location.search);
    const productId = params.get('id');

    try {
        const { products } = await loadMarketplaceData();
        const product = products.find((p) => p.id === productId);

        if (!product) {
            container.innerHTML = `<div class="col-12 empty-state">
                Product not found. <a href="index.html">Return to catalog</a>.
            </div>`;
            return;
        }

        renderProductDetail(product);
        renderRelatedProducts(products, product);
    } catch (err) {
        console.error(err);
        container.innerHTML = `<div class="col-12 empty-state">
            Could not load this product right now.
        </div>`;
    } finally {
        if (loadingEl) loadingEl.classList.add('d-none');
    }
}

function renderProductDetail(product) {
    const container = document.querySelector('#productDetail');
    const stars = '★'.repeat(Math.round(product.rating)) + '☆'.repeat(5 - Math.round(product.rating));

    container.innerHTML = `
        <div class="col-md-6">
            <img src="${product.image}" alt="${product.name}" class="product-detail-img"
                 onerror="this.src='https://placehold.co/600x420?text=${encodeURIComponent(product.name)}';">
        </div>
        <div class="col-md-6">
            <span class="badge badge-category mb-2">${product.category}</span>
            <h2>${product.name}</h2>
            <p class="rating-stars mb-1">${stars} <span class="text-muted small">(${product.rating}/5)</span></p>
            <p class="text-muted">Handcrafted by <strong>${product.artisan}</strong> — ${product.origin}</p>
            <p class="price-tag fs-3">${formatPrice(product.price, product.currency)}</p>
            <p>${product.description}</p>
            <p class="small text-muted">${product.stock > 0 ? product.stock + ' in stock' : 'Out of stock'}</p>

            <div class="d-flex align-items-center gap-2 mb-3">
                <label for="detailQty" class="form-label mb-0">Qty:</label>
                <input type="number" id="detailQty" min="1" value="1" class="form-control qty-input">
            </div>

            <button class="btn btn-craft" ${product.stock === 0 ? 'disabled' : ''}
                onclick='addProductWithQty(${JSON.stringify(product.id)})'>
                Add to Cart
            </button>
            <a href="index.html" class="btn btn-outline-secondary ms-2">Back to Catalog</a>
        </div>
    `;

    window.CURRENT_PRODUCT = product;
}

function addProductWithQty(productId) {
    const qty = parseInt(document.querySelector('#detailQty').value, 10) || 1;
    if (window.CURRENT_PRODUCT && window.CURRENT_PRODUCT.id === productId) {
        addToCart(window.CURRENT_PRODUCT, qty);
        showToast(`${window.CURRENT_PRODUCT.name} added to cart`);
    }
}

function renderRelatedProducts(allProducts, currentProduct) {
    const related = allProducts.filter(
        (p) => p.category === currentProduct.category && p.id !== currentProduct.id
    ).slice(0, 4);

    const section = document.querySelector('#relatedProducts');
    if (!section) return;

    if (related.length === 0) {
        section.closest('section')?.classList.add('d-none');
        return;
    }

    section.innerHTML = related.map((p) => `
        <div class="col-sm-6 col-lg-3 mb-4">
            <div class="card product-card">
                <img src="${p.thumbnail}" alt="${p.name}"
                     onerror="this.src='https://placehold.co/300x220?text=${encodeURIComponent(p.name)}';">
                <div class="card-body">
                    <h6 class="card-title">${p.name}</h6>
                    <p class="price-tag">${formatPrice(p.price, p.currency)}</p>
                    <a href="product.html?id=${p.id}" class="btn btn-outline-secondary btn-sm w-100">View</a>
                </div>
            </div>
        </div>
    `).join('');
}

function showToast(message) {
    const toastEl = document.querySelector('#appToast');
    if (!toastEl) return;
    toastEl.querySelector('.toast-body').textContent = message;
    const toast = new bootstrap.Toast(toastEl);
    toast.show();
}

document.addEventListener('DOMContentLoaded', initProductDetail);
