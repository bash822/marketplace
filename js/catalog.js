 

let ALL_PRODUCTS = [];
let ALL_CATEGORIES = [];

async function initCatalog() {
    const grid = document.querySelector('#productGrid');
    const loadingEl = document.querySelector('#catalogLoading');

    try {
        const { products, categories } = await loadMarketplaceData();
        ALL_PRODUCTS = products;
        ALL_CATEGORIES = categories;

        renderCategoryFilters(categories);
        renderProductGrid(products);
    } catch (err) {
        console.error(err);
        if (grid) {
            grid.innerHTML = `<div class="col-12 empty-state">
                Could not load products right now. Please check that
                <code>data/products.xml</code> exists and try again.
            </div>`;
        }
    } finally {
        if (loadingEl) loadingEl.classList.add('d-none');
    }
}

function renderCategoryFilters(categories) {
    const select = document.querySelector('#categoryFilter');
    if (!select) return;

    select.innerHTML = '';
    categories.forEach((cat) => {
        const opt = document.createElement('option');
        opt.value = cat;
        opt.textContent = cat;
        select.appendChild(opt);
    });

    select.addEventListener('change', applyFilters);
}

function applyFilters() {
    const searchTerm = (document.querySelector('#searchInput')?.value || '').toLowerCase().trim();
    const category = document.querySelector('#categoryFilter')?.value || 'All';

    let filtered = ALL_PRODUCTS;

    if (category && category !== 'All') {
        filtered = filtered.filter((p) => p.category === category);
    }

    if (searchTerm) {
        filtered = filtered.filter((p) =>
            p.name.toLowerCase().includes(searchTerm) ||
            p.description.toLowerCase().includes(searchTerm) ||
            p.artisan.toLowerCase().includes(searchTerm)
        );
    }

    renderProductGrid(filtered);
}

function renderProductGrid(products) {
    const grid = document.querySelector('#productGrid');
    if (!grid) return;

    grid.innerHTML = '';

    if (products.length === 0) {
        grid.innerHTML = `<div class="col-12 empty-state">
            No handcrafted products match your search. Try a different keyword or category.
        </div>`;
        return;
    }

    products.forEach((product) => {
        const col = document.createElement('div');
        col.className = 'col-sm-6 col-lg-4 col-xl-3 mb-4';

        col.innerHTML = `
            <div class="card product-card">
                <img src="${product.thumbnail}" alt="${product.name}"
                     onerror="this.src='https://placehold.co/400x300?text=${encodeURIComponent(product.name)}';">
                <div class="card-body">
                    <span class="badge badge-category mb-2 align-self-start">${product.category}</span>
                    <h5 class="card-title">${product.name}</h5>
                    <p class="card-text text-muted small mb-1">by ${product.artisan} · ${product.origin}</p>
                    <p class="price-tag mb-3">${formatPrice(product.price, product.currency)}</p>
                    <div class="mt-auto d-flex gap-2">
                        <a href="product.html?id=${product.id}" class="btn btn-outline-secondary btn-sm flex-fill">
                            View
                        </a>
                        <button class="btn btn-craft btn-sm flex-fill" onclick='quickAddToCart(${JSON.stringify(product.id)})'>
                            Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        `;
        grid.appendChild(col);
    });
}

function quickAddToCart(productId) {
    const product = ALL_PRODUCTS.find((p) => p.id === productId);
    if (product) {
        addToCart(product, 1);
        showToast(`${product.name} added to cart`);
    }
}

function showToast(message) {
    const toastEl = document.querySelector('#appToast');
    if (!toastEl) return;
    toastEl.querySelector('.toast-body').textContent = message;
    const toast = new bootstrap.Toast(toastEl);
    toast.show();
}

document.addEventListener('DOMContentLoaded', () => {
    initCatalog();
    document.querySelector('#searchInput')?.addEventListener('input', applyFilters);
});
