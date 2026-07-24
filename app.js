require('dotenv').config();
const express = require('express');
const path = require('path');
const axios = require('axios');
const rateLimit = require('express-rate-limit');
const compression = require('compression');

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.WEATHER_API_KEY;
const DEFAULT_CITY = 'Georgetown';
const WEATHER_API_URL = 'https://api.openweathermap.org/data/2.5/weather';
const FORECAST_API_URL = 'https://api.openweathermap.org/data/2.5/forecast';
const CACHE_TTL_MS = 5 * 60 * 1000;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 30;
const HOURLY_FORECAST_COUNT = 8;
const FORECAST_DAYS = 3;
const PACKING_LIST_MAX = 3;
const WIND_SPEED_THRESHOLD_KMH = 25;
const TEMP_HOT = 28;
const TEMP_COLD = 16;
const COORD_LAT_MIN = -90;
const COORD_LAT_MAX = 90;
const COORD_LON_MIN = -180;
const COORD_LON_MAX = 180;
const WIND_MS_TO_KMH = 3.6;
const NOON_HOUR = 12;

const cache = new Map();

const limiter = rateLimit({
    windowMs: RATE_LIMIT_WINDOW_MS,
    max: RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false,
    message: 'Too many requests. Please try again in a minute.'
});

app.use(compression());
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

function sanitizeCity(value) {
    if (typeof value !== 'string') {
        return '';
    }
    return value.trim().slice(0, 100).replace(/[<>"'&]/g, '');
}

function firstQueryValue(value) {
    return Array.isArray(value) ? value[0] : value;
}

function isValidCoordinate(value, min, max) {
    return Number.isFinite(value) && value >= min && value <= max;
}

function getLocationQuery(query) {
    const lat = Number.parseFloat(firstQueryValue(query.lat));
    const lon = Number.parseFloat(firstQueryValue(query.lon));

    if (isValidCoordinate(lat, COORD_LAT_MIN, COORD_LAT_MAX) && isValidCoordinate(lon, COORD_LON_MIN, COORD_LON_MAX)) {
        return { lat, lon };
    }

    const rawCity = firstQueryValue(query.city);
    const city = sanitizeCity(rawCity);

    return {
        city: city || DEFAULT_CITY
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
        temp < TEMP_COLD ||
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
    } else if (temp >= TEMP_HOT) {
        addItem('Reusable water bottle');
        addItem('Sunglasses');
        addItem('Sunscreen');
    } else if (temp <= TEMP_COLD) {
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

    if (windSpeed >= WIND_SPEED_THRESHOLD_KMH) {
        addItem('Windproof outer layer');
    }

    addItem('Phone battery pack');

    return items.slice(0, PACKING_LIST_MAX);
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

    return Array.from(days.values()).slice(0, FORECAST_DAYS).map(day => {
        const representative = day.items.reduce((best, item) => {
            const bestDistance = Math.abs(getLocalHour(best.dt, timezoneOffset) - NOON_HOUR);
            const itemDistance = Math.abs(getLocalHour(item.dt, timezoneOffset) - NOON_HOUR);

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

function buildWeatherData(liveData, forecastData, searchQuery) {
    const currentWeather = liveData.weather[0] || {};
    const conditionMain = currentWeather.main || 'Clear';
    const timezoneOffset = liveData.timezone ?? forecastData.city?.timezone ?? 0;
    const temp = Math.round(liveData.main.temp);
    const windSpeed = Math.round((liveData.wind?.speed ?? 0) * WIND_MS_TO_KMH);

    return {
        themeClass: getThemeClass(conditionMain, temp),
        city: liveData.name || forecastData.city?.name || DEFAULT_CITY,
        searchQuery: searchQuery || '',
        localTime: formatCurrentTime(timezoneOffset),
        temp,
        condition: titleCase(currentWeather.description || conditionMain),
        icon: currentWeather.icon || '01d',
        humidity: liveData.main.humidity,
        windSpeed,
        headline: buildHeadline(conditionMain),
        hourlyForecast: forecastData.list.slice(0, HOURLY_FORECAST_COUNT).map(item => {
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

function validateApiResponse(data, type) {
    if (!data || typeof data !== 'object') {
        throw new Error(`Invalid ${type} response: empty data`);
    }
    if (type === 'weather' && (!data.weather || !data.main || typeof data.main.temp !== 'number')) {
        throw new Error('Invalid current weather response: missing required fields');
    }
    if (type === 'forecast' && (!data.list || !Array.isArray(data.list) || data.list.length === 0)) {
        throw new Error('Invalid forecast response: missing or empty list');
    }
}

function getCacheKey(locationQuery) {
    if (typeof locationQuery.lat === 'number') {
        return `weather:${locationQuery.lat}:${locationQuery.lon}`;
    }
    return `weather:city:${locationQuery.city.toLowerCase()}`;
}

app.get('/', limiter, async (req, res) => {
    if (!API_KEY) {
        return res.status(500).type('text/plain').send('Missing WEATHER_API_KEY in .env.');
    }

    const locationQuery = getLocationQuery(req.query);
    const params = buildApiParams(locationQuery);
    const searchQuery = sanitizeCity(firstQueryValue(req.query.city));
    const cacheKey = getCacheKey(locationQuery);
    const cached = cache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
        return res.render('index', { weatherData: cached.data });
    }

    try {
        const [currentResponse, forecastResponse] = await Promise.all([
            axios.get(WEATHER_API_URL, { params }),
            axios.get(FORECAST_API_URL, { params })
        ]);

        validateApiResponse(currentResponse.data, 'weather');
        validateApiResponse(forecastResponse.data, 'forecast');

        const weatherData = buildWeatherData(currentResponse.data, forecastResponse.data, searchQuery);

        cache.set(cacheKey, { data: weatherData, timestamp: Date.now() });

        res.render('index', { weatherData });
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

// Centralized error middleware
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err.message || err);
    res.status(500).type('text/plain').send('An unexpected error occurred.');
});

function validateApiKey() {
    if (!API_KEY) {
        console.error('FATAL: WEATHER_API_KEY is not set in .env');
        process.exit(1);
    }
    if (API_KEY.length < 10) {
        console.error('FATAL: WEATHER_API_KEY appears invalid (too short)');
        process.exit(1);
    }
}

validateApiKey();

app.listen(PORT, () => {
    console.log(`Server is running smoothly on http://localhost:${PORT}`);
});

// Allow graceful shutdown to clear cache timer
process.on('SIGTERM', () => {
    cache.clear();
    process.exit(0);
});
