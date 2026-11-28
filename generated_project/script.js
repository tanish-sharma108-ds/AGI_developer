import { fetchWeatherData } from './api.js';
import { saveSearchHistory, getSearchHistory } from './storage.js';

const searchBar = document.getElementById('search-bar');
const searchButton = document.getElementById('search-btn');
const currentWeatherDisplay = document.getElementById('current-weather');
const forecastList = document.getElementById('forecast-list');
const searchHistoryList = document.getElementById('search-history');

let searchHistory = getSearchHistory();

function getWeatherEmoji(condition) {
    switch (condition) {
        case 'Sunny': return '☀️';
        case 'Clear Sky': return '🌌';
        case 'Partly Cloudy': return '⛅';
        case 'Cloudy': return '☁️';
        case 'Rainy': return '🌧️';
        default: return '🌤️';
    }
}

async function handleSearch(cityName) {
    const city = cityName || searchBar.value.trim();
    if (!city) return;

    currentWeatherDisplay.innerHTML = `<p class="loading">Fetching weather data for ${city}...</p>`;

    try {
        const weatherData = await fetchWeatherData(city);
        updateUI(weatherData);

        if (!searchHistory.map(c => c.toLowerCase()).includes(city.toLowerCase())) {
            searchHistory.unshift(weatherData.city);
            if (searchHistory.length > 5) searchHistory.pop();
            saveSearchHistory(searchHistory);
            updateSearchHistoryList();
        }

        searchBar.value = '';
    } catch (err) {
        currentWeatherDisplay.innerHTML = `<p class="error">Error loading weather: ${err.message}</p>`;
    }
}

function updateUI(data) {
    const emoji = getWeatherEmoji(data.current.condition);
    currentWeatherDisplay.innerHTML = `
        <div class="current-card">
            <div class="current-header">
                <h2>${data.city}</h2>
                <span class="weather-icon">${emoji}</span>
            </div>
            <div class="temp-main">${data.current.temp}°C</div>
            <div class="condition">${data.current.condition}</div>
            <div class="stats-grid">
                <div class="stat-box">
                    <span class="stat-label">Feels Like</span>
                    <span class="stat-val">${data.current.feels_like}°C</span>
                </div>
                <div class="stat-box">
                    <span class="stat-label">Humidity</span>
                    <span class="stat-val">${data.current.humidity}%</span>
                </div>
                <div class="stat-box">
                    <span class="stat-label">Wind Speed</span>
                    <span class="stat-val">${data.current.wind_speed} m/s</span>
                </div>
                <div class="stat-box">
                    <span class="stat-label">UV Index</span>
                    <span class="stat-val">${data.current.uv_index}</span>
                </div>
            </div>
        </div>
    `;

    renderForecast(data.daily);
}

function renderForecast(dailyForecast) {
    forecastList.innerHTML = '';
    dailyForecast.forEach(day => {
        const card = document.createElement('li');
        card.className = 'forecast-card';
        const emoji = getWeatherEmoji(day.condition);
        card.innerHTML = `
            <div class="day-name">${day.dayName}</div>
            <div class="forecast-icon">${emoji}</div>
            <div class="forecast-temp">${day.temp.day}°C</div>
            <div class="forecast-cond">${day.condition}</div>
        `;
        forecastList.appendChild(card);
    });
}

function updateSearchHistoryList() {
    searchHistoryList.innerHTML = '';
    searchHistory.forEach(city => {
        const btn = document.createElement('button');
        btn.className = 'history-btn';
        btn.textContent = city;
        btn.addEventListener('click', () => handleSearch(city));
        const li = document.createElement('li');
        li.appendChild(btn);
        searchHistoryList.appendChild(li);
    });
}

searchButton.addEventListener('click', () => handleSearch());
searchBar.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
});

updateSearchHistoryList();
if (searchHistory.length > 0) {
    handleSearch(searchHistory[0]);
}