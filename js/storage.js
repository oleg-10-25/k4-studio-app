const STORAGE_KEYS = {
    cart: 'mikoverr_store_cart',
    favorites: 'mikoverr_store_favorites',
    compare: 'mikoverr_store_compare',
    theme: 'mikoverr_store_theme',
    profile: 'mikoverr_store_profile'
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
