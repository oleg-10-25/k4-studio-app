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

function removeSolutionFromCart(solutionId) {
    cartItems = cartItems.filter((item) => item.id !== solutionId);
    writeJsonToStorage(STORAGE_KEYS.cart, cartItems);
    renderStoreState();
    showStoreToast('Позиция удалена из корзины');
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

function createCell(text, isHeader = false) {
    const cell = document.createElement(isHeader ? 'th' : 'td');
    cell.textContent = text;
    return cell;
}

function renderCompareTable() {
    const container = document.querySelector('[data-compare-panel]');
    if (!container) {
        return;
    }
    container.textContent = '';

    const selected = storeSolutions.filter((item) => compareIds.includes(item.id));
    if (selected.length === 0) {
        const p = document.createElement('p');
        p.className = 'section-header__desc';
        p.textContent = 'Нажмите «Сравнить» на карточках решений, чтобы увидеть таблицу сравнения.';
        container.append(p);
        return;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'table-wrapper';

    const table = document.createElement('table');
    table.className = 'data-table';

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    headRow.append(
        createCell('Решение', true),
        createCell('Стек', true),
        createCell('Срок', true),
        createCell('Стоимость', true),
        createCell('Действие', true)
    );
    thead.append(headRow);

    const tbody = document.createElement('tbody');
    selected.forEach((item) => {
        const tr = document.createElement('tr');
        const actionTd = document.createElement('td');
        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'button button--secondary button--small';
        removeBtn.textContent = 'Убрать';
        removeBtn.addEventListener('click', () => toggleCompareSolution(item.id));
        actionTd.append(removeBtn);

        tr.append(
            createCell(item.title),
            createCell(item.stack),
            createCell(item.term),
            createCell(`${item.price.toLocaleString('ru-RU')} ₽`),
            actionTd
        );
        tbody.append(tr);
    });

    table.append(thead, tbody);
    wrapper.append(table);
    container.append(wrapper);
}

function renderCartTable() {
    const container = document.querySelector('[data-cart-table]');
    if (!container) {
        return;
    }
    container.textContent = '';

    if (cartItems.length === 0) {
        const p = document.createElement('p');
        p.className = 'section-header__desc';
        p.textContent = 'Корзина пуста. Добавьте решение из каталога или витрины.';
        container.append(p);
        return;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'table-wrapper';

    const table = document.createElement('table');
    table.className = 'data-table';

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    headRow.append(
        createCell('Позиция', true),
        createCell('Кол-во', true),
        createCell('Цена', true),
        createCell('Сумма', true),
        createCell('Удалить', true)
    );
    thead.append(headRow);

    const tbody = document.createElement('tbody');
    cartItems.forEach((item) => {
        const tr = document.createElement('tr');
        const delTd = document.createElement('td');
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'button button--secondary button--small';
        delBtn.textContent = '×';
        delBtn.setAttribute('aria-label', `Удалить ${item.title}`);
        delBtn.addEventListener('click', () => removeSolutionFromCart(item.id));
        delTd.append(delBtn);

        tr.append(
            createCell(item.title),
            createCell(`${item.qty} шт.`),
            createCell(`${item.price.toLocaleString('ru-RU')} ₽`),
            createCell(`${(item.price * item.qty).toLocaleString('ru-RU')} ₽`),
            delTd
        );
        tbody.append(tr);
    });

    const tfoot = document.createElement('tfoot');
    const footRow = document.createElement('tr');
    const subtotal = calculateCartSubtotal(cartItems);
    const finalTotal = calculateCartFinalTotal(cartItems, activePromoCode);
    const totalLabel = activePromoCode
        ? `Итого (${activePromoCode}): ${finalTotal.toLocaleString('ru-RU')} ₽ (без скидки ${subtotal.toLocaleString('ru-RU')} ₽)`
        : `Итого: ${subtotal.toLocaleString('ru-RU')} ₽`;

    const totalCell = createCell(totalLabel, true);
    totalCell.colSpan = 5;
    footRow.append(totalCell);
    tfoot.append(footRow);

    table.append(thead, tbody, tfoot);
    wrapper.append(table);
    container.append(wrapper);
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

    renderCompareTable();
    renderCartTable();
    renderFavoritesTable();
}

function initStoreCatalogControls() {
    const searchInput = document.getElementById('catalogSearchInput');
    const categoryCheckboxes = Array.from(document.querySelectorAll('[data-category-filter]'));
    const cards = Array.from(document.querySelectorAll('[data-catalog-card]'));
    const countEl = document.querySelector('[data-catalog-count]');

    if (cards.length === 0) {
        return;
    }

    function updateCatalogView() {
        const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
        const checkedCategories = categoryCheckboxes
            .filter((cb) => cb.checked)
            .map((cb) => cb.dataset.categoryFilter);

        let visibleCount = 0;

        cards.forEach((card) => {
            const cardCategory = card.dataset.category || '';
            const cardTitle = (card.dataset.title || card.textContent || '').toLowerCase();

            const matchesCategory =
                checkedCategories.length === 0 ? false : checkedCategories.includes(cardCategory);
            const matchesSearch = query === '' || cardTitle.includes(query);

            const isVisible = matchesCategory && matchesSearch;
            card.hidden = !isVisible;
            if (isVisible) {
                visibleCount += 1;
            }
        });

        if (countEl) {
            countEl.textContent = `Найдено решений: ${visibleCount}`;
        }
    }

    if (searchInput) {
        searchInput.addEventListener('input', updateCatalogView);
    }

    categoryCheckboxes.forEach((cb) => {
        cb.addEventListener('change', updateCatalogView);
    });

    updateCatalogView();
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
        userMsg.className = 'chat-widget__msg';
        userMsg.textContent = `Вы: ${text}`;

        const replyMsg = document.createElement('p');
        replyMsg.className = 'chat-widget__msg';
        replyMsg.textContent = 'mikoverr\'s studio: Ответим по составу решения и срокам в течение рабочего дня.';

        logEl.append(userMsg, replyMsg);
        inputEl.value = '';
        logEl.scrollTop = logEl.scrollHeight;
    });
}


function renderFavoritesTable() {
    const container = document.querySelector('[data-favorites-table]');
    if (!container) {
        return;
    }
    container.textContent = '';

    const selected = storeSolutions.filter((item) => favoriteIds.includes(item.id));
    if (selected.length === 0) {
        const p = document.createElement('p');
        p.className = 'section-header__desc';
        p.textContent = 'В избранном пока нет решений. Нажмите ★ в каталоге, чтобы сохранить нужные позиции.';
        container.append(p);
        return;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'table-wrapper';

    const table = document.createElement('table');
    table.className = 'data-table';

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    headRow.append(
        createCell('Решение', true),
        createCell('Стек', true),
        createCell('Стоимость', true),
        createCell('Действия', true)
    );
    thead.append(headRow);

    const tbody = document.createElement('tbody');
    selected.forEach((item) => {
        const tr = document.createElement('tr');
        const actionTd = document.createElement('td');
        actionTd.style.display = 'flex';
        actionTd.style.gap = '8px';

        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'button button--primary button--small';
        addBtn.textContent = 'В корзину';
        addBtn.addEventListener('click', () => addSolutionToCart(item));

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'button button--secondary button--small';
        removeBtn.textContent = 'Убрать';
        removeBtn.addEventListener('click', () => toggleFavoriteSolution(item.id));

        actionTd.append(addBtn, removeBtn);
        tr.append(
            createCell(item.title),
            createCell(item.stack),
            createCell(`${item.price.toLocaleString('ru-RU')} ₽`),
            actionTd
        );
        tbody.append(tr);
    });

    table.append(thead, tbody);
    wrapper.append(table);
    container.append(wrapper);
}
