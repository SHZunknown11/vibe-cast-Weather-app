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

module.exports = { buildHeadline, buildPackingList };