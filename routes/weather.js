const express = require('express');
const axios = require('axios');
const rateLimit = require('express-rate-limit');
const { PORT, API_KEY, DEFAULT_CITY, WEATHER_API_URL, FORECAST_API_URL, CACHE_TTL_MS, RATE_LIMIT_WINDOW_MS, RATE_LIMIT_MAX } = require('../config/constants');
const { sanitizeCity, firstQueryValue, getLocationQuery, buildApiParams, validateApiResponse } = require('../utils/validation');
const { buildWeatherData, getCacheKey } = require('../services/weatherService');

const router = express.Router();
const cache = require('../cache');

const limiter = rateLimit({
    windowMs: RATE_LIMIT_WINDOW_MS,
    max: RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false,
    message: 'Too many requests. Please try again in a minute.'
});

router.get('/', limiter, async (req, res) => {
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

module.exports = router;