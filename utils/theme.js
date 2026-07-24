const { TEMP_COLD } = require('../config/constants');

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

module.exports = { getThemeClass };