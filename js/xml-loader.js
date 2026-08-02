

/**
 * Fetches products.xml and parses it into an array of product objects
 * and an array of category strings.
 * @returns {Promise<{products: Array, categories: Array<string>}>}
 */
async function loadMarketplaceData() {
    const response = await fetch('data/products.xml');

    if (!response.ok) {
        throw new Error(`Failed to load products.xml (status ${response.status})`);
    }

    const xmlText = await response.text();
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, 'application/xml');

    // Check for XML parsing errors
    const parseError = xmlDoc.querySelector('parsererror');
    if (parseError) {
        throw new Error('Error parsing products.xml: ' + parseError.textContent);
    }

    const products = parseProducts(xmlDoc);
    const categories = parseCategories(xmlDoc);

    return { products, categories };
}

/**
 * Converts <product> XML nodes into an array of plain JS objects.
 */
function parseProducts(xmlDoc) {
    const productNodes = xmlDoc.querySelectorAll('products > product');
    const products = [];

    productNodes.forEach((node) => {
        const getText = (tag) => {
            const el = node.querySelector(tag);
            return el ? el.textContent.trim() : '';
        };

        const priceEl = node.querySelector('price');

        products.push({
            id: node.getAttribute('id'),
            name: getText('name'),
            category: getText('category'),
            price: priceEl ? parseFloat(priceEl.textContent.trim()) : 0,
            currency: priceEl ? priceEl.getAttribute('currency') : 'NGN',
            artisan: getText('artisan'),
            origin: getText('origin'),
            description: getText('description'),
            stock: parseInt(getText('stock'), 10) || 0,
            rating: parseFloat(getText('rating')) || 0,
            image: getText('image'),
            thumbnail: getText('thumbnail')
        });
    });

    return products;
}

/**
 * Converts <category> XML nodes into an array of strings.
 */
function parseCategories(xmlDoc) {
    const categoryNodes = xmlDoc.querySelectorAll('categories > category');
    const categories = [];
    categoryNodes.forEach((node) => categories.push(node.textContent.trim()));
    return categories;
}

/**
 * Formats a number as Nigerian Naira currency for display.
 */
function formatPrice(amount, currency = 'NGN') {
    const symbol = currency === 'NGN' ? '₦' : currency + ' ';
    return symbol + Number(amount).toLocaleString('en-NG');
}
