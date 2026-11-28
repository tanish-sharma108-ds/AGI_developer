// Mock Weather API providing realistic data for any queried city
export async function fetchWeatherData(city) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));

    const normalizedCity = city.trim();
    if (!normalizedCity) throw new Error("City name cannot be empty");

    // Deterministic hash based on city name for consistent mock data
    let hash = 0;
    for (let i = 0; i < normalizedCity.length; i++) {
        hash = normalizedCity.charCodeAt(i) + ((hash << 5) - hash);
    }
    hash = Math.abs(hash);

    const temp = 15 + (hash % 20); // 15°C to 34°C
    const humidity = 40 + (hash % 50); // 40% to 90%
    const windSpeed = 3 + (hash % 15); // 3 to 18 m/s
    const uvIndex = 2 + (hash % 8);

    const conditions = ["Sunny", "Partly Cloudy", "Cloudy", "Rainy", "Clear Sky"];
    const condition = conditions[hash % conditions.length];

    const daily = [];
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const today = new Date();

    for (let i = 1; i <= 5; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        const dayName = days[date.getDay()];
        const dayTemp = temp + ((i % 3) - 1) * 2;

        daily.push({
            dayName: dayName,
            dt: Math.floor(date.getTime() / 1000),
            temp: { day: dayTemp },
            feels_like: { day: dayTemp - 1 },
            humidity: Math.min(95, humidity + (i * 2)),
            wind_speed: Math.max(2, windSpeed + (i % 2)),
            condition: conditions[(hash + i) % conditions.length]
        });
    }

    return {
        city: normalizedCity.charAt(0).toUpperCase() + normalizedCity.slice(1),
        current: {
            temp: temp,
            feels_like: temp - 1,
            humidity: humidity,
            wind_speed: windSpeed,
            uv_index: uvIndex,
            condition: condition
        },
        daily: daily
    };
}
