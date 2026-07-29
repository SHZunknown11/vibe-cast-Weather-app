const { TEMP_HOT, TEMP_COLD, WIND_SPEED_THRESHOLD_KMH, PACKING_LIST_MAX } = require('../config/constants');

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
    const weatherItems = [];
    const addWeather = item => {
        if (!weatherItems.includes(item)) {
            weatherItems.push(item);
        }
    };

    if (['Rain', 'Drizzle', 'Thunderstorm'].includes(conditionMain)) {
        addWeather('Compact umbrella');
        addWeather('Waterproof shell layer');
        addWeather('Water-resistant shoes');
    } else if (conditionMain === 'Snow') {
        addWeather('Warm insulated layer');
        addWeather('Weatherproof boots');
        addWeather('Gloves or hand warmers');
    } else if (temp >= TEMP_HOT) {
        addWeather('Reusable water bottle');
        addWeather('Sunglasses');
        addWeather('Sunscreen');
    } else if (temp <= TEMP_COLD) {
        addWeather('Warm outer layer');
        addWeather('Beanie or scarf');
        addWeather('Hot drink tumbler');
    } else if (conditionMain === 'Clear') {
        addWeather('Sunglasses');
        addWeather('Light breathable layer');
        addWeather('Reusable water bottle');
    } else {
        addWeather('Light layer');
        addWeather('Reusable water bottle');
        addWeather('Comfortable shoes');
    }

    const isWindy = windSpeed >= WIND_SPEED_THRESHOLD_KMH;
    const result = [];

    if (isWindy) {
        result.push(weatherItems[0]);
        result.push('Windproof outer layer');
    } else {
        result.push(...weatherItems.slice(0, PACKING_LIST_MAX - 1));
    }

    result.push('Phone battery pack');

    return result;
}

module.exports = { buildHeadline, buildPackingList };