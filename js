const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const loading = document.getElementById("loading");
const errorMessage = document.getElementById("errorMessage");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const weatherDescription =
    document.getElementById("weatherDescription");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const weatherIcon = document.getElementById("weatherIcon");


// Search button
searchBtn.addEventListener("click", searchWeather);


// Enter key
cityInput.addEventListener("keypress", function(event) {

    if (event.key === "Enter") {
        searchWeather();
    }

});


// Main weather function
async function searchWeather() {

    const city = cityInput.value.trim();

    // Check empty input
    if (city === "") {

        showError("Please enter a city name.");

        return;
    }


    try {

        // Show loading
        loading.style.display = "block";

        // Hide previous error
        errorMessage.style.display = "none";


        // -----------------------------
        // STEP 1: Find City Coordinates
        // -----------------------------

        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );


        if (!geoResponse.ok) {

            throw new Error(
                "Unable to find the city."
            );

        }


        const geoData = await geoResponse.json();


        if (!geoData.results || geoData.results.length === 0) {

            throw new Error(
                "City not found. Please try another city."
            );

        }


        const location = geoData.results[0];


        // -----------------------------
        // STEP 2: Get Weather Data
        // -----------------------------

        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=3`
        );


        if (!weatherResponse.ok) {

            throw new Error(
                "Unable to get weather data."
            );

        }


        const weatherData = await weatherResponse.json();


        // -----------------------------
        // CURRENT WEATHER
        // -----------------------------

        const current = weatherData.current;


        // City
        cityName.textContent =
            `${location.name}, ${location.country}`;


        // Temperature
        temperature.textContent =
            `${Math.round(current.temperature_2m)}°C`;


        // Humidity
        humidity.textContent =
            `${current.relative_humidity_2m}%`;


        // Wind speed
        windSpeed.textContent =
            `${Math.round(current.wind_speed_10m)} km/h`;


        // Weather description
        weatherDescription.textContent =
            getWeatherDescription(current.weather_code);


        // Weather icon
        weatherIcon.textContent =
            getWeatherIcon(current.weather_code);


        // -----------------------------
        // 3-DAY FORECAST
        // -----------------------------

        const daily = weatherData.daily;


        for (let i = 0; i < 3; i++) {

            const date = new Date(daily.time[i]);


            // Day name
            const dayName = date.toLocaleDateString(
                "en-US",
                {
                    weekday: "short"
                }
            );


            document.getElementById(`day${i + 1}`)
                .textContent = dayName;


            // Temperature
            document.getElementById(`temp${i + 1}`)
                .textContent =
                `${Math.round(daily.temperature_2m_max[i])}°C`;


            // Condition
            document.getElementById(`condition${i + 1}`)
                .textContent =
                getWeatherDescription(
                    daily.weather_code[i]
                );


            // Icon
            document.getElementById(`icon${i + 1}`)
                .textContent =
                getWeatherIcon(
                    daily.weather_code[i]
                );

        }


    } catch (error) {

        // Show friendly error
        showError(error.message);

    } finally {

        // Always hide loading
        loading.style.display = "none";

    }

}


// -----------------------------
// ERROR FUNCTION
// -----------------------------

function showError(message) {

    errorMessage.textContent = message;

    errorMessage.style.display = "block";

}


// -----------------------------
// WEATHER DESCRIPTION
// -----------------------------

function getWeatherDescription(code) {

    if (code === 0) {
        return "Clear sky";
    }

    if (code === 1 || code === 2) {
        return "Partly cloudy";
    }

    if (code === 3) {
        return "Overcast";
    }

    if (code >= 45 && code <= 48) {
        return "Foggy";
    }

    if (code >= 51 && code <= 67) {
        return "Rain";
    }

    if (code >= 71 && code <= 77) {
        return "Snow";
    }

    if (code >= 80 && code <= 82) {
        return "Rain showers";
    }

    if (code >= 95) {
        return "Thunderstorm";
    }

    return "Unknown weather";

}


// -----------------------------
// WEATHER ICON
// -----------------------------

function getWeatherIcon(code) {

    if (code === 0) {
        return "☀️";
    }

    if (code === 1 || code === 2) {
        return "🌤️";
    }

    if (code === 3) {
        return "☁️";
    }

    if (code >= 45 && code <= 48) {
        return "🌫️";
    }

    if (code >= 51 && code <= 67) {
        return "🌧️";
    }

    if (code >= 71 && code <= 77) {
        return "❄️";
    }

    if (code >= 80 && code <= 82) {
        return "🌦️";
    }

    if (code >= 95) {
        return "⛈️";
    }

    return "🌤️";

}