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

module.exports = {
    PORT,
    API_KEY,
    DEFAULT_CITY,
    WEATHER_API_URL,
    FORECAST_API_URL,
    CACHE_TTL_MS,
    RATE_LIMIT_WINDOW_MS,
    RATE_LIMIT_MAX,
    HOURLY_FORECAST_COUNT,
    FORECAST_DAYS,
    PACKING_LIST_MAX,
    WIND_SPEED_THRESHOLD_KMH,
    TEMP_HOT,
    TEMP_COLD,
    COORD_LAT_MIN,
    COORD_LAT_MAX,
    COORD_LON_MIN,
    COORD_LON_MAX,
    WIND_MS_TO_KMH,
    NOON_HOUR
};