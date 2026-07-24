const { getThemeClass } = require('../utils/theme');

describe('getThemeClass', () => {
    test('returns theme-rainy for Rain, Drizzle, Thunderstorm', () => {
        expect(getThemeClass('Rain', 25)).toBe('theme-rainy');
        expect(getThemeClass('Drizzle', 25)).toBe('theme-rainy');
        expect(getThemeClass('Thunderstorm', 25)).toBe('theme-rainy');
    });

    test('returns theme-cloudy for cold temperatures', () => {
        expect(getThemeClass('Clear', 15)).toBe('theme-cloudy');
        expect(getThemeClass('Clear', 10)).toBe('theme-cloudy');
    });

    test('returns theme-cloudy for cloudy/overcast conditions', () => {
        expect(getThemeClass('Clouds', 25)).toBe('theme-cloudy');
        expect(getThemeClass('Mist', 25)).toBe('theme-cloudy');
        expect(getThemeClass('Fog', 25)).toBe('theme-cloudy');
        expect(getThemeClass('Snow', 25)).toBe('theme-cloudy');
    });

    test('returns theme-sunny for warm clear weather', () => {
        expect(getThemeClass('Clear', 25)).toBe('theme-sunny');
    });
});