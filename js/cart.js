const PROMO_CODES = {
    'MIKOV-15': 0.15,
    'START-10': 0.10
};

let cartItems = readJsonFromStorage(STORAGE_KEYS.cart, []);
let favoriteIds = readJsonFromStorage(STORAGE_KEYS.favorites, []);
let compareIds = readJsonFromStorage(STORAGE_KEYS.compare, []);
let activePromoCode = '';
let toastTimerId = null;

function showStoreToast(text) {
    const toastEl = document.getElementById('storeToast');
    if (!toastEl) {
        return;
    }
    toastEl.textContent = text;
    toastEl.classList.add('store-toast--visible');
    if (toastTimerId) {
        clearTimeout(toastTimerId);
    }
    toastTimerId = setTimeout(() => {
        toastEl.classList.remove('store-toast--visible');
    }, 3000);
}

function calculateCartSubtotal(items) {
    return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function calculateCartFinalTotal(items, promoCode) {
    const subtotal = calculateCartSubtotal(items);
    const rate = PROMO_CODES[promoCode] || 0;
    return Math.round(subtotal * (1 - rate));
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
    renderStoreState();
    showStoreToast(`Добавлено в корзину: ${solution.title}`);
}

function toggleFavoriteSolution(solutionId) {
    const target = storeSolutions.find((item) => item.id === solutionId);
    if (favoriteIds.includes(solutionId)) {
        favoriteIds = favoriteIds.filter((id) => id !== solutionId);
        showStoreToast(`Удалено из избранного: ${target ? target.title : `#${solutionId}`}`);
    } else {
        favoriteIds.push(solutionId);
        showStoreToast(`Добавлено в избранное: ${target ? target.title : `#${solutionId}`}`);
    }
    writeJsonToStorage(STORAGE_KEYS.favorites, favoriteIds);
    renderStoreState();
}

function toggleCompareSolution(solutionId) {
    const target = storeSolutions.find((item) => item.id === solutionId);
    if (compareIds.includes(solutionId)) {
        compareIds = compareIds.filter((id) => id !== solutionId);
        showStoreToast(`Убрано из сравнения: ${target ? target.title : `#${solutionId}`}`);
    } else {
        if (compareIds.length >= 3) {
            compareIds.shift();
        }
        compareIds.push(solutionId);
        showStoreToast(`Добавлено в сравнение: ${target ? target.title : `#${solutionId}`}`);
    }
    writeJsonToStorage(STORAGE_KEYS.compare, compareIds);
    renderStoreState();
}

function renderComparePanel() {
    const compareContainer = document.querySelector('[data-compare-panel]');
    if (!compareContainer) {
        return;
    }
    compareContainer.textContent = '';

    const selected = storeSolutions.filter((item) => compareIds.includes(item.id));
    if (selected.length === 0) {
        const emptyText = document.createElement('p');
        emptyText.className = 'text-muted';
        emptyText.textContent = 'Выберите до 3 решений для сравнения характеристик и стоимости.';
        compareContainer.append(emptyText);
        return;
    }

    const list = document.createElement('ul');
    list.className = 'compare-list';

    selected.forEach((item) => {
        const li = document.createElement('li');
        li.className = 'compare-list__item';
        li.textContent = `${item.title} — ${item.price.toLocaleString('ru-RU')} ₽ · ${item.stack} · ${item.term}`;
        list.append(li);
    });

    compareContainer.append(list);
}

function renderStoreState() {
    const totalCount = cartItems.reduce((acc, item) => acc + item.qty, 0);
    const subtotal = calculateCartSubtotal(cartItems);
    const finalTotal = calculateCartFinalTotal(cartItems, activePromoCode);

    const headerCartBtn = document.getElementById('headerCartLink');
    if (headerCartBtn) {
        headerCartBtn.textContent = `Корзина (${totalCount})`;
    }

    const summaryBox = document.querySelector('[data-cart-summary]');
    if (summaryBox) {
        summaryBox.textContent =
            `Корзина: ${totalCount} шт. | Избранное: ${favoriteIds.length} | Сравнение: ${compareIds.length} | ` +
            `Сумма: ${subtotal.toLocaleString('ru-RU')} руб.` +
            (activePromoCode ? ` | Со скидкой (${activePromoCode}): ${finalTotal.toLocaleString('ru-RU')} руб.` : '');
    }

    renderComparePanel();
}

function initStoreCatalogControls() {
    const searchInput = document.getElementById('siteSearchInput');
    const cards = Array.from(document.querySelectorAll('[data-searchable-card]'));
    const searchCountEl = document.querySelector('[data-search-count]');

    if (!searchInput || cards.length === 0) {
        return;
    }

    function applySearch() {
        const q = searchInput.value.trim().toLowerCase();
        let visibleCount = 0;

        cards.forEach((card) => {
            const hay = (card.dataset.searchText || card.textContent || '').toLowerCase();
            const matches = q === '' || hay.includes(q);
            card.hidden = !matches;
            if (matches) {
                visibleCount += 1;
            }
        });

        if (searchCountEl) {
            searchCountEl.textContent = `Найдено решений: ${visibleCount}`;
        }
    }

    searchInput.addEventListener('input', applySearch);
    applySearch();
}

function initStoreChatWidget() {
    const toggleBtn = document.getElementById('chatToggleBtn');
    const panelEl = document.getElementById('chatPanel');
    const formEl = document.getElementById('chatForm');
    const inputEl = document.getElementById('chatInput');
    const logEl = document.getElementById('chatLog');

    if (!toggleBtn || !panelEl || !formEl || !inputEl || !logEl) {
        return;
    }

    toggleBtn.addEventListener('click', () => {
        const isOpen = panelEl.classList.toggle('chat-widget__panel--open');
        toggleBtn.setAttribute('aria-expanded', String(isOpen));
    });

    formEl.addEventListener('submit', (event) => {
        event.preventDefault();
        const text = inputEl.value.trim();
        if (!text) {
            return;
        }

        const userMsg = document.createElement('p');
        userMsg.className = 'chat-widget__msg chat-widget__msg--user';
        userMsg.textContent = `Вы: ${text}`;

        const replyMsg = document.createElement('p');
        replyMsg.className = 'chat-widget__msg chat-widget__msg--bot';
        replyMsg.textContent = 'mikoverr\'s studio: Зафиксировали вопрос. Подробную смету можно отправить через раздел «Заказ / Бриф».';

        logEl.append(userMsg, replyMsg);
        inputEl.value = '';
        logEl.scrollTop = logEl.scrollHeight;
    });
}
