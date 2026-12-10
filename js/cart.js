const PROMO_CODES = {
    'MIKOV-15': 0.15,
    'START-10': 0.10
};

let cartItems = readJsonFromStorage(STORAGE_KEYS.cart, []);
let favoriteIds = readJsonFromStorage(STORAGE_KEYS.favorites, []);
let activePromoCode = '';

function calculateCartSubtotal(items) {
    return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function calculateCartFinalTotal(items, promoCode) {
    const subtotal = calculateCartSubtotal(items);
    const discountRate = PROMO_CODES[promoCode] || 0;
    return Math.round(subtotal * (1 - discountRate));
}

function addSolutionToCart(solution) {
    const existing = cartItems.find((item) => item.id === solution.id);
    if (existing) {
        existing.qty += 1;
    } else {
        cartItems.push({
            id: solution.id,
            title: solution.title,
            price: solution.price,
            qty: 1
        });
    }
    writeJsonToStorage(STORAGE_KEYS.cart, cartItems);
    renderCartWidget();
}

function removeSolutionFromCart(solutionId) {
    cartItems = cartItems.filter((item) => item.id !== solutionId);
    writeJsonToStorage(STORAGE_KEYS.cart, cartItems);
    renderCartWidget();
}

function toggleFavoriteSolution(solutionId) {
    if (favoriteIds.includes(solutionId)) {
        favoriteIds = favoriteIds.filter((id) => id !== solutionId);
    } else {
        favoriteIds.push(solutionId);
    }
    writeJsonToStorage(STORAGE_KEYS.favorites, favoriteIds);
    renderCartWidget();
}

function renderCartWidget() {
    const summaryBox = document.querySelector('[data-cart-summary]');
    if (!summaryBox) {
        return;
    }

    const totalCount = cartItems.reduce((acc, item) => acc + item.qty, 0);
    const subtotal = calculateCartSubtotal(cartItems);
    const finalTotal = calculateCartFinalTotal(cartItems, activePromoCode);

    summaryBox.textContent =
        `В смете: ${totalCount} | Избранное: ${favoriteIds.length} | ` +
        `Сумма: ${subtotal.toLocaleString('ru-RU')} руб.` +
        (activePromoCode ? ` | Со скидкой (${activePromoCode}): ${finalTotal.toLocaleString('ru-RU')} руб.` : '');
}
