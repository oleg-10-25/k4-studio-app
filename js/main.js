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
console.log('Размер скидки:', formatPrice(calculateDiscount(product.price, product.discountPercent)));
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
        showStoreToast(`Тема: ${nextTheme === 'light' ? 'светлая' : 'тёмная Google'}`);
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
            showStoreToast(`Промокод ${code} применён`);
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
        showStoreToast('Заявка отправлена!');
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


// Отправка заявок на Go-бэкенд (/api/feedback) при запуске через сервер
async function sendFeedbackToGoBackend(payload) {
    if (!window.location.protocol.startsWith('http')) {
        return;
    }
    try {
        await fetch('/api/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
    } catch (err) {
        console.warn('Go-бэкенд недоступен, работаем в локальном режиме:', err);
    }
}

const feedbackForm = document.getElementById('feedbackForm');
if (feedbackForm) {
    feedbackForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!feedbackForm.checkValidity()) {
            feedbackForm.reportValidity();
            return;
        }
        const formData = new FormData(feedbackForm);
        await sendFeedbackToGoBackend({
            name: String(formData.get('name') || ''),
            email: String(formData.get('email') || ''),
            message: String(formData.get('message') || ''),
            source: 'contacts-form'
        });
        feedbackForm.reset();
        showStoreToast('Обращение отправлено!');
    });
}


// Личный кабинет: сохранение профиля в localStorage и загрузка обращений с Go-бэкенда
const profileForm = document.getElementById('profileForm');
if (profileForm) {
    const savedProfile = readJsonFromStorage(STORAGE_KEYS.profile, {});
    if (savedProfile.name) profileForm.elements.name.value = savedProfile.name;
    if (savedProfile.company) profileForm.elements.company.value = savedProfile.company;
    if (savedProfile.email) profileForm.elements.email.value = savedProfile.email;
    if (savedProfile.phone) profileForm.elements.phone.value = savedProfile.phone;

    profileForm.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!profileForm.checkValidity()) {
            profileForm.reportValidity();
            return;
        }
        const data = {
            name: profileForm.elements.name.value.trim(),
            company: profileForm.elements.company.value.trim(),
            email: profileForm.elements.email.value.trim(),
            phone: profileForm.elements.phone.value.trim()
        };
        writeJsonToStorage(STORAGE_KEYS.profile, data);
        showStoreToast('Профиль сохранён');
    });
}

const accountFeedbackList = document.getElementById('accountFeedbackList');
if (accountFeedbackList && window.location.protocol.startsWith('http')) {
    fetch('/api/feedback')
        .then((res) => (res.ok ? res.json() : []))
        .then((records) => {
            if (!Array.isArray(records) || records.length === 0) {
                return;
            }
            accountFeedbackList.textContent = '';
            const ul = document.createElement('ul');
            ul.className = 'account-feedback-list';
            records.forEach((rec) => {
                const li = document.createElement('li');
                li.className = 'account-feedback-list__item';
                li.textContent = `#${rec.id} ${rec.name}: ${rec.message || 'Без сообщения'}`;
                ul.append(li);
            });
            accountFeedbackList.append(ul);
        })
        .catch(() => {});
}
