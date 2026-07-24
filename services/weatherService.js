const { DEFAULT_CITY, HOURLY_FORECAST_COUNT, WIND_MS_TO_KMH } = require('../config/constants');
const { getThemeClass } = require('../utils/theme');
const { formatCurrentTime, formatWithOffset, titleCase } = require('../utils/format');
const { buildHeadline, buildPackingList } = require('../utils/content');
const { buildDailyForecast } = require('./forecastService');

function getCacheKey(locationQuery) {
    if (typeof locationQuery.lat === 'number') {
        return `weather:${locationQuery.lat}:${locationQuery.lon}`;
    }
    return `weather:city:${locationQuery.city.toLowerCase()}`;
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

module.exports = { buildWeatherData, getCacheKey };