console.log('Файл main.js подключён');
console.log(product);
console.table(product);

function formatPrice(price) {
    return `${price.toLocaleString('ru-RU')} руб.`;
}

function calculateDiscount(price, discountPercent) {
    return (price * discountPercent) / 100;
}

function calculateFinalPrice(price, discountPercent) {
    const discountValue = calculateDiscount(price, discountPercent);
    return price - discountValue;
}

function getProductStatus(item) {
    if (item.isAvailable) {
        return 'Доступно к запуску';
    }
    return 'Слот занят';
}

function createProductSummary(item) {
    const finalPrice = calculateFinalPrice(item.price, item.discountPercent);
    const status = getProductStatus(item);
    return `${item.title}: от ${formatPrice(finalPrice)} (скидка ${item.discountPercent}%). Статус: ${status}. Рейтинг: ${item.rating}.`;
}

const productSummary = createProductSummary(product);
console.log('Скидка:', formatPrice(calculateDiscount(product.price, product.discountPercent)));
console.log('Итоговая цена:', formatPrice(calculateFinalPrice(product.price, product.discountPercent)));
console.log(productSummary);

const messageElement = document.querySelector('.js-message');
const productOutputElement = document.querySelector('.product-output');

if (messageElement) {
    messageElement.textContent = 'JavaScript подключён корректно. Вывод выполнен через textContent.';
}

if (productOutputElement) {
    productOutputElement.textContent = productSummary;
}

const themeToggleBtn = document.getElementById('themeToggleBtn');

function applyStoreTheme(theme) {
    if (theme === 'light') {
        document.body.classList.add('theme-light');
    } else {
        document.body.classList.remove('theme-light');
    }
    try {
        localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch (err) {
        console.warn('Ошибка сохранения темы:', err);
    }
}

applyStoreTheme(localStorage.getItem(STORAGE_KEYS.theme) || 'dark');

if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
        const nextTheme = document.body.classList.contains('theme-light') ? 'dark' : 'light';
        applyStoreTheme(nextTheme);
        showStoreToast(`Тема переключена: ${nextTheme === 'light' ? 'светлая' : 'тёмная Google'}`);
    });
}

const promoForm = document.getElementById('promoForm');
const promoInput = document.getElementById('promoInput');
const promoStatus = document.getElementById('promoStatus');

if (promoForm && promoInput && promoStatus) {
    promoForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const code = promoInput.value.trim().toUpperCase();
        if (PROMO_CODES[code]) {
            activePromoCode = code;
            promoStatus.textContent = `Промокод ${code} применён (скидка ${Math.round(PROMO_CODES[code] * 100)}%).`;
            showStoreToast(`Промокод ${code} активирован`);
        } else {
            activePromoCode = '';
            promoStatus.textContent = 'Неизвестный промокод. Используйте MIKOV-15 или START-10.';
        }
        renderStoreState();
    });
}

document.querySelectorAll('[data-add-solution]').forEach((btn) => {
    btn.addEventListener('click', () => {
        const id = Number(btn.dataset.addSolution);
        const found = storeSolutions.find((item) => item.id === id) || product;
        addSolutionToCart(found);
    });
});

document.querySelectorAll('[data-fav-solution]').forEach((btn) => {
    btn.addEventListener('click', () => {
        const id = Number(btn.dataset.favSolution);
        toggleFavoriteSolution(id);
    });
});

document.querySelectorAll('[data-compare-solution]').forEach((btn) => {
    btn.addEventListener('click', () => {
        const id = Number(btn.dataset.compareSolution);
        toggleCompareSolution(id);
    });
});

const openModalBtn = document.getElementById('openModalBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const fastOrderDialog = document.getElementById('fastOrderDialog');
const fastOrderForm = document.getElementById('fastOrderForm');
const btnToTop = document.getElementById('btnToTop');

if (openModalBtn && fastOrderDialog) {
    openModalBtn.addEventListener('click', () => {
        fastOrderDialog.showModal();
    });
}

if (closeModalBtn && fastOrderDialog) {
    closeModalBtn.addEventListener('click', () => {
        fastOrderDialog.close();
    });
}

if (fastOrderForm && fastOrderDialog) {
    fastOrderForm.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!fastOrderForm.checkValidity()) {
            fastOrderForm.reportValidity();
            return;
        }
        fastOrderForm.reset();
        fastOrderDialog.close();
        showStoreToast('Заявка принята! Менеджер свяжется с вами.');
    });
}

if (btnToTop) {
    btnToTop.addEventListener('click', (event) => {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

initStoreCatalogControls();
initStoreChatWidget();
renderStoreState();
