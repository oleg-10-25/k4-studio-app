const STORAGE_KEYS = {
    cart: 'mikoverr_kr4_cart',
    favorites: 'mikoverr_kr4_favorites',
    theme: 'mikoverr_kr4_theme'
};

function readJsonFromStorage(key, fallbackValue) {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) {
            return fallbackValue;
        }
        return JSON.parse(raw);
    } catch (err) {
        console.warn(`Ошибка чтения ${key} из localStorage:`, err);
        localStorage.removeItem(key);
        return fallbackValue;
    }
}

function writeJsonToStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
        console.warn(`Ошибка записи ${key} в localStorage:`, err);
    }
}
