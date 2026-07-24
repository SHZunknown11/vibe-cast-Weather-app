const { sanitizeCity, firstQueryValue, isValidCoordinate, getLocationQuery } = require('../utils/validation');

describe('sanitizeCity', () => {
    test('trims whitespace', () => {
        expect(sanitizeCity('  London  ')).toBe('London');
    });

    test('strips HTML characters', () => {
        expect(sanitizeCity('<script>alert("xss")</script>')).not.toContain('<');
        expect(sanitizeCity('<script>alert("xss")</script>')).not.toContain('>');
    });

    test('returns empty string for non-string input', () => {
        expect(sanitizeCity(undefined)).toBe('');
        expect(sanitizeCity(null)).toBe('');
    });

    test('truncates long input', () => {
        const long = 'a'.repeat(200);
        expect(sanitizeCity(long).length).toBeLessThanOrEqual(100);
    });
});

describe('firstQueryValue', () => {
    test('returns the value for non-array', () => {
        expect(firstQueryValue('London')).toBe('London');
    });

    test('returns first element for array', () => {
        expect(firstQueryValue(['London', 'Paris'])).toBe('London');
    });
});

describe('isValidCoordinate', () => {
    test('returns true for valid lat', () => {
        expect(isValidCoordinate(51.5, -90, 90)).toBe(true);
    });

    test('returns false for out-of-range lat', () => {
        expect(isValidCoordinate(100, -90, 90)).toBe(false);
    });

    test('returns false for non-finite values', () => {
        expect(isValidCoordinate(NaN, -90, 90)).toBe(false);
        expect(isValidCoordinate(Infinity, -90, 90)).toBe(false);
    });
});

describe('getLocationQuery', () => {
    test('returns lat/lon when valid coordinates provided', () => {
        const result = getLocationQuery({ lat: '51.5', lon: '-0.12' });
        expect(result).toHaveProperty('lat', 51.5);
        expect(result).toHaveProperty('lon', -0.12);
    });

    test('returns city when city is provided', () => {
        const result = getLocationQuery({ city: 'Paris' });
        expect(result).toHaveProperty('city', 'Paris');
    });

    test('defaults to Georgetown when no query provided', () => {
        const result = getLocationQuery({});
        expect(result).toHaveProperty('city', 'Georgetown');
    });
});