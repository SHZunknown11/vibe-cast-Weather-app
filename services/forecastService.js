const { FORECAST_DAYS, NOON_HOUR } = require('../config/constants');
const { getLocalDayKey, getLocalHour, formatWithOffset, titleCase } = require('../utils/format');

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

module.exports = { buildDailyForecast };