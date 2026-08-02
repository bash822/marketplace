 
const CART_STORAGE_KEY = 'handcraft_cart';

/** Reads the cart array from localStorage. */
function getCart() {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
}

/** Persists the cart array to localStorage. */
function saveCart(cart) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    updateCartBadge();
}

/** Adds a product to the cart, or increments quantity if it already exists. */
function addToCart(product, quantity = 1) {
    const cart = getCart();
    const existing = cart.find((item) => item.id === product.id);

    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            currency: product.currency,
            thumbnail: product.thumbnail,
            quantity
        });
    }

    saveCart(cart);
}

/** Removes an item from the cart entirely. */
function removeFromCart(productId) {
    const cart = getCart().filter((item) => item.id !== productId);
    saveCart(cart);
    renderCartPage();
}

/** Updates the quantity of a specific cart item (minimum 1). */
function updateQuantity(productId, quantity) {
    const cart = getCart();
    const item = cart.find((i) => i.id === productId);
    if (item) {
        item.quantity = Math.max(1, parseInt(quantity, 10) || 1);
    }
    saveCart(cart);
    renderCartPage();
}

/** Returns total number of items (sum of quantities) in the cart. */
function getCartItemCount() {
    return getCart().reduce((sum, item) => sum + item.quantity, 0);
}

/** Returns the cart subtotal. */
function getCartSubtotal() {
    return getCart().reduce((sum, item) => sum + item.price * item.quantity, 0);
}

/** Updates the little badge on the navbar cart icon, on every page. */
function updateCartBadge() {
    const badge = document.querySelector('#cartBadge');
    if (badge) {
        const count = getCartItemCount();
        badge.textContent = count;
        badge.classList.toggle('d-none', count === 0);
    }
}

/** Renders the full cart table + summary. Only runs on cart.html (or cart section). */
function renderCartPage() {
    const tableBody = document.querySelector('#cartTableBody');
    const emptyState = document.querySelector('#cartEmptyState');
    const subtotalEl = document.querySelector('#cartSubtotal');
    const cart = getCart();

    if (!tableBody) return; // Not on a page with a cart table

    tableBody.innerHTML = '';

    if (cart.length === 0) {
        if (emptyState) emptyState.classList.remove('d-none');
        if (subtotalEl) subtotalEl.textContent = formatPrice(0);
        return;
    }

    if (emptyState) emptyState.classList.add('d-none');

    cart.forEach((item) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="d-flex align-items-center gap-2">
                <img src="${item.thumbnail}" alt="${item.name}"
                     style="width:50px;height:50px;object-fit:cover;border-radius:6px;"
                     onerror="this.src='https://placehold.co/50x50?text=%20';">
                <span>${item.name}</span>
            </td>
            <td>${formatPrice(item.price, item.currency)}</td>
            <td>
                <input type="number" min="1" value="${item.quantity}"
                       class="form-control form-control-sm qty-input"
                       data-id="${item.id}" onchange="updateQuantity('${item.id}', this.value)">
            </td>
            <td>${formatPrice(item.price * item.quantity, item.currency)}</td>
            <td>
                <button class="btn btn-sm btn-outline-danger" onclick="removeFromCart('${item.id}')">
                    Remove
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });

    if (subtotalEl) subtotalEl.textContent = formatPrice(getCartSubtotal());
}

// Update the badge as soon as the script loads on any page
document.addEventListener('DOMContentLoaded', () => {
    updateCartBadge();
    renderCartPage();
});
