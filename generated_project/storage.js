const STORAGE_KEY = 'weather_search_history';

export function saveSearchHistory(historyArray) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(historyArray));
}

export function getSearchHistory() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : ["London", "Tokyo", "New York"];
}