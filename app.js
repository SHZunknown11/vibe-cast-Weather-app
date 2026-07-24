require('dotenv').config();
const express = require('express');
const path = require('path');
const axios = require('axios');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.WEATHER_API_KEY;
const DEFAULT_CITY = 'Georgetown';
const WEATHER_API_URL = 'https://api.openweathermap.org/data/2.5/weather';
const FORECAST_API_URL = 'https://api.openweathermap.org/data/2.5/forecast';

const limiter = rateLimit({
    windowMs: 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: 'Too many requests. Please try again in a minute.'
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

function firstQueryValue(value) {
    return Array.isArray(value) ? value[0] : value;
}

function isValidCoordinate(value, min, max) {
    return Number.isFinite(value) && value >= min && value <= max;
}

function getLocationQuery(query) {
    const lat = Number.parseFloat(firstQueryValue(query.lat));
    const lon = Number.parseFloat(firstQueryValue(query.lon));

    if (isValidCoordinate(lat, -90, 90) && isValidCoordinate(lon, -180, 180)) {
        return { lat, lon };
    }

    const city = firstQueryValue(query.city);

    return {
        city: typeof city === 'string' && city.trim() ? city.trim() : DEFAULT_CITY
    };
}

function buildApiParams(locationQuery) {
    const params = {
        appid: API_KEY,
        units: 'metric'
    };

    if (typeof locationQuery.lat === 'number' && typeof locationQuery.lon === 'number') {
        params.lat = locationQuery.lat;
        params.lon = locationQuery.lon;
    } else {
        params.q = locationQuery.city;
    }

    return params;
}

function titleCase(text = '') {
    return text
        .split(' ')
        .filter(Boolean)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

function formatWithOffset(unixSeconds, timezoneOffset, options) {
    const localDate = new Date((Number(unixSeconds) + timezoneOffset) * 1000);

    return new Intl.DateTimeFormat('en-US', {
        ...options,
        timeZone: 'UTC'
    }).format(localDate);
}

function formatCurrentTime(timezoneOffset) {
    const localDate = new Date(Date.now() + timezoneOffset * 1000);

    return new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone: 'UTC'
    }).format(localDate).replace(' at ', ' - ');
}

function getLocalDayKey(unixSeconds, timezoneOffset) {
    return new Date((Number(unixSeconds) + timezoneOffset) * 1000)
        .toISOString()
        .slice(0, 10);
}

function getLocalHour(unixSeconds, timezoneOffset) {
    return new Date((Number(unixSeconds) + timezoneOffset) * 1000).getUTCHours();
}

function getThemeClass(conditionMain, temp) {
    if (['Rain', 'Drizzle', 'Thunderstorm'].includes(conditionMain)) {
        return 'theme-rainy';
    }

    if (
        temp < 20 ||
        ['Clouds', 'Mist', 'Smoke', 'Haze', 'Dust', 'Fog', 'Sand', 'Ash', 'Squall', 'Tornado', 'Snow'].includes(conditionMain)
    ) {
        return 'theme-cloudy';
    }

    return 'theme-sunny';
}

function buildHeadline(conditionMain) {
    switch (conditionMain) {
        case 'Rain':
        case 'Drizzle':
            return "Rain is expected today. Don't forget your umbrella.";
        case 'Clear':
            return 'Clear skies ahead. Great day to be outside.';
        case 'Clouds':
            return 'Cloudy but pleasant. A light layer should be enough.';
        case 'Thunderstorm':
            return 'Stormy conditions. Best to stay indoors if possible.';
        case 'Snow':
            return 'Snowy conditions. Dress warm and plan extra travel time.';
        default:
            return "Stay prepared for today's weather.";
    }
}

function buildPackingList(conditionMain, temp, windSpeed) {
    const items = [];
    const addItem = item => {
        if (!items.includes(item)) {
            items.push(item);
        }
    };

    if (['Rain', 'Drizzle', 'Thunderstorm'].includes(conditionMain)) {
        addItem('Compact umbrella');
        addItem('Waterproof shell layer');
        addItem('Water-resistant shoes');
    } else if (conditionMain === 'Snow') {
        addItem('Warm insulated layer');
        addItem('Weatherproof boots');
        addItem('Gloves or hand warmers');
    } else if (temp >= 28) {
        addItem('Reusable water bottle');
        addItem('Sunglasses');
        addItem('Sunscreen');
    } else if (temp <= 16) {
        addItem('Warm outer layer');
        addItem('Beanie or scarf');
        addItem('Hot drink tumbler');
    } else if (conditionMain === 'Clear') {
        addItem('Sunglasses');
        addItem('Light breathable layer');
        addItem('Reusable water bottle');
    } else {
        addItem('Light layer');
        addItem('Reusable water bottle');
        addItem('Comfortable shoes');
    }

    if (windSpeed >= 25) {
        addItem('Windproof outer layer');
    }

    addItem('Phone battery pack');

    return items.slice(0, 3);
}

function buildDailyForecast(forecastList, timezoneOffset) {
    const days = new Map();

    forecastList.forEach(item => {
        const key = getLocalDayKey(item.dt, timezoneOffset);

        if (!days.has(key)) {
            days.set(key, {
                items: [],
                tempHigh: Number.NEGATIVE_INFINITY,
                tempLow: Number.POSITIVE_INFINITY
            });
        }

        const day = days.get(key);
        day.items.push(item);
        day.tempHigh = Math.max(day.tempHigh, item.main.temp_max ?? item.main.temp);
        day.tempLow = Math.min(day.tempLow, item.main.temp_min ?? item.main.temp);
    });

    return Array.from(days.values()).slice(0, 3).map(day => {
        const representative = day.items.reduce((best, item) => {
            const bestDistance = Math.abs(getLocalHour(best.dt, timezoneOffset) - 12);
            const itemDistance = Math.abs(getLocalHour(item.dt, timezoneOffset) - 12);

            return itemDistance < bestDistance ? item : best;
        }, day.items[0]);
        const weather = representative.weather[0] || {};

        return {
            dayLongName: formatWithOffset(representative.dt, timezoneOffset, { weekday: 'short' }),
            icon: weather.icon || '01d',
            tempHigh: Math.round(day.tempHigh),
            tempLow: Math.round(day.tempLow),
            condition: titleCase(weather.description || weather.main || 'Clear')
        };
    });
}

function buildWeatherData(liveData, forecastData) {
    const currentWeather = liveData.weather[0] || {};
    const conditionMain = currentWeather.main || 'Clear';
    const timezoneOffset = liveData.timezone ?? forecastData.city?.timezone ?? 0;
    const temp = Math.round(liveData.main.temp);
    const windSpeed = Math.round((liveData.wind?.speed ?? 0) * 3.6);

    return {
        themeClass: getThemeClass(conditionMain, temp),
        city: liveData.name || forecastData.city?.name || DEFAULT_CITY,
        localTime: formatCurrentTime(timezoneOffset),
        temp,
        condition: titleCase(currentWeather.description || conditionMain),
        icon: currentWeather.icon || '01d',
        humidity: liveData.main.humidity,
        windSpeed,
        headline: buildHeadline(conditionMain),
        hourlyForecast: forecastData.list.slice(0, 8).map(item => {
            const weather = item.weather[0] || {};

            return {
                time: formatWithOffset(item.dt, timezoneOffset, {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: false
                }),
                temp: Math.round(item.main.temp),
                icon: weather.icon || '01d',
                condition: titleCase(weather.description || weather.main || 'Clear')
            };
        }),
        packingList: buildPackingList(conditionMain, temp, windSpeed),
        forecast: buildDailyForecast(forecastData.list, timezoneOffset)
    };
}

app.get('/', limiter, async (req, res) => {
    if (!API_KEY) {
        return res.status(500).type('text/plain').send('Missing WEATHER_API_KEY in .env.');
    }

    const locationQuery = getLocationQuery(req.query);
    const params = buildApiParams(locationQuery);

    try {
        const [currentResponse, forecastResponse] = await Promise.all([
            axios.get(WEATHER_API_URL, { params }),
            axios.get(FORECAST_API_URL, { params })
        ]);

        res.render('index', {
            weatherData: buildWeatherData(currentResponse.data, forecastResponse.data)
        });
    } catch (error) {
        const apiMessage = error.response?.data?.message || error.message;
        const status = error.response?.status === 404 ? 404 : 500;
        const requestedPlace = locationQuery.city || 'your location';

        console.error('API Error:', apiMessage);
        res.status(status)
            .type('text/plain')
            .send(`Could not fetch weather data for ${requestedPlace}. Try another search.`);
    }
});

app.listen(PORT, () => {
    console.log(`Server is running smoothly on http://localhost:${PORT}`);
});
