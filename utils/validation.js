const { DEFAULT_CITY, COORD_LAT_MIN, COORD_LAT_MAX, COORD_LON_MIN, COORD_LON_MAX } = require('../config/constants');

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
    const { API_KEY } = require('../config/constants');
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

module.exports = {
    sanitizeCity,
    firstQueryValue,
    isValidCoordinate,
    getLocationQuery,
    buildApiParams,
    validateApiResponse
};