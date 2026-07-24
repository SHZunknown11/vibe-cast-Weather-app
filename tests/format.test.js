const { titleCase, formatWithOffset, getLocalDayKey, getLocalHour } = require('../utils/format');

describe('titleCase', () => {
    test('capitalizes each word', () => {
        expect(titleCase('clear sky')).toBe('Clear Sky');
    });

    test('handles empty string', () => {
        expect(titleCase('')).toBe('');
    });

    test('handles single word', () => {
        expect(titleCase('rain')).toBe('Rain');
    });
});

describe('formatWithOffset', () => {
    test('formats a unix timestamp with offset', () => {
        const result = formatWithOffset(0, 0, { weekday: 'short' });
        expect(typeof result).toBe('string');
        expect(result.length).toBeGreaterThan(0);
    });
});

describe('getLocalDayKey', () => {
    test('returns ISO date string', () => {
        const key = getLocalDayKey(0, 0);
        expect(key).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
});

describe('getLocalHour', () => {
    test('returns hour as number', () => {
        const hour = getLocalHour(0, 0);
        expect(typeof hour).toBe('number');
        expect(hour).toBeGreaterThanOrEqual(0);
        expect(hour).toBeLessThanOrEqual(23);
    });
});