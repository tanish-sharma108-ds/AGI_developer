const themeToggle = document.getElementById("theme-toggle");
const searchInput = document.getElementById("search-input");
const searchButton = document.getElementById("search-button");
const errorMessage = document.getElementById("error-message");
const currentWeather = document.getElementById("current-weather");
const forecastSection = document.getElementById("forecast");
const recentSearchesList = document.getElementById("recent-searches");

const HISTORY_KEY = "weather_dashboard_recent_searches";
const THEME_KEY = "weather_dashboard_theme";

const WEATHER_CODES = {
  0: { label: "Clear Sky", icon: "☀️" },
  1: { label: "Mainly Clear", icon: "🌤️" },
  2: { label: "Partly Cloudy", icon: "⛅" },
  3: { label: "Overcast", icon: "☁️" },
  45: { label: "Foggy", icon: "🌫️" },
  48: { label: "Rime Fog", icon: "🌫️" },
  51: { label: "Light Drizzle", icon: "🌦️" },
  53: { label: "Drizzle", icon: "🌦️" },
  55: { label: "Heavy Drizzle", icon: "🌧️" },
  61: { label: "Light Rain", icon: "🌦️" },
  63: { label: "Rain", icon: "🌧️" },
  65: { label: "Heavy Rain", icon: "⛈️" },
  71: { label: "Light Snow", icon: "🌨️" },
  73: { label: "Snow", icon: "❄️" },
  75: { label: "Heavy Snow", icon: "❄️" },
  80: { label: "Rain Showers", icon: "🌦️" },
  95: { label: "Thunderstorm", icon: "⛈️" },
};

function describeCode(code) {
  return WEATHER_CODES[code] || { label: "Clear", icon: "🌤️" };
}

function loadTheme() {
  const saved = localStorage.getItem(THEME_KEY) || "light";
  document.body.setAttribute("data-theme", saved);
  themeToggle.textContent = saved === "dark" ? "☀️" : "🌙";
}

themeToggle.addEventListener("click", () => {
  const isDark = document.body.getAttribute("data-theme") === "dark";
  const next = isDark ? "light" : "dark";
  document.body.setAttribute("data-theme", next);
  localStorage.setItem(THEME_KEY, next);
  themeToggle.textContent = next === "dark" ? "☀️" : "🌙";
});

function getRecentSearches() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
  } catch {
    return [];
  }
}

function saveRecentSearch(city) {
  const list = getRecentSearches().filter(
    (item) => item.toLowerCase() !== city.toLowerCase()
  );
  list.unshift(city);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 6)));
  renderRecentSearches();
}

function renderRecentSearches() {
  const list = getRecentSearches();
  recentSearchesList.innerHTML = "";
  if (list.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "No recent searches yet.";
    empty.style.cursor = "default";
    recentSearchesList.appendChild(empty);
    return;
  }

  list.forEach((city) => {
    const li = document.createElement("li");
    li.textContent = city;
    li.addEventListener("click", () => searchCity(city));
    recentSearchesList.appendChild(li);
  });
}

function generateMockWeather(city) {
  let hash = 0;
  for (let i = 0; i < city.length; i++) {
    hash = city.charCodeAt(i) + ((hash << 5) - hash);
  }
  hash = Math.abs(hash);

  const codes = [0, 1, 2, 3, 61, 80];
  const baseTemp = 14 + (hash % 18);
  const currentCode = codes[hash % codes.length];

  const days = [];
  const today = new Date();
  for (let i = 1; i <= 5; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    days.push({
      date: d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }),
      max: baseTemp + (i % 3) + 1,
      min: baseTemp - 4 + (i % 2),
      code: codes[(hash + i) % codes.length],
    });
  }

  return {
    locationName: `${city} (Offline Mock)`,
    current: {
      temp: baseTemp,
      humidity: 45 + (hash % 40),
      wind: 5 + (hash % 18),
      code: currentCode,
    },
    daily: days,
  };
}

async function fetchOpenMeteoWeather(city) {
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
  );
  if (!geoRes.ok) throw new Error("Failed to reach geocoding service");
  const geoData = await geoRes.json();

  if (!geoData.results || geoData.results.length === 0) {
    throw new Error(`City "${city}" not found.`);
  }

  const place = geoData.results[0];
  const weatherRes = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
  );
  if (!weatherRes.ok) throw new Error("Failed to fetch weather forecast");
  const w = await weatherRes.json();

  const daily = [];
  for (let i = 0; i < Math.min(5, w.daily.time.length); i++) {
    const d = new Date(w.daily.time[i] + "T00:00:00");
    daily.push({
      date: d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }),
      max: Math.round(w.daily.temperature_2m_max[i]),
      min: Math.round(w.daily.temperature_2m_min[i]),
      code: w.daily.weather_code[i],
    });
  }

  return {
    locationName: [place.name, place.country].filter(Boolean).join(", "),
    current: {
      temp: Math.round(w.current.temperature_2m),
      humidity: w.current.relative_humidity_2m,
      wind: Math.round(w.current.wind_speed_10m),
      code: w.current.weather_code,
    },
    daily,
  };
}

function renderWeather(data) {
  const info = describeCode(data.current.code);
  currentWeather.innerHTML = `
    <h2>${data.locationName}</h2>
    <p style="font-size: 2.5rem; margin: 0.5rem 0;">${info.icon} ${data.current.temp}°C</p>
    <p>${info.label}</p>
    <p>Humidity: ${data.current.humidity}% &nbsp;|&nbsp; Wind: ${data.current.wind} km/h</p>
  `;

  forecastSection.className = "forecast-container";
  forecastSection.innerHTML = data.daily
    .map((day) => {
      const dInfo = describeCode(day.code);
      return `
        <div class="forecast-card">
          <div><strong>${day.date}</strong></div>
          <div style="font-size: 2rem; margin: 0.4rem 0;">${dInfo.icon}</div>
          <div>${dInfo.label}</div>
          <div>${day.max}°C / ${day.min}°C</div>
        </div>
      `;
    })
    .join("");
}

async function searchCity(cityOverride) {
  const city = (cityOverride ?? searchInput.value).trim();
  if (!city) {
    errorMessage.textContent = "Please enter a city name.";
    return;
  }

  errorMessage.textContent = "";
  currentWeather.innerHTML = `<p>Loading weather for ${city}...</p>`;

  try {
    const data = await fetchOpenMeteoWeather(city);
    renderWeather(data);
    saveRecentSearch(data.locationName);
    searchInput.value = "";
  } catch (err) {
    if (err.message.includes("not found")) {
      errorMessage.textContent = err.message;
      currentWeather.innerHTML = "";
      forecastSection.innerHTML = "";
    } else {
      const fallback = generateMockWeather(city);
      renderWeather(fallback);
      saveRecentSearch(city);
      errorMessage.textContent = "Live API unavailable; showing offline mock data.";
    }
  }
}

searchButton.addEventListener("click", () => searchCity());
searchInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") searchCity();
});

loadTheme();
renderRecentSearches();
searchCity(getRecentSearches()[0] || "London");
