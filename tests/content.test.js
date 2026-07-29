const { buildHeadline, buildPackingList } = require('../utils/content');

describe('buildHeadline', () => {
    test('returns umbrella message for Rain', () => {
        expect(buildHeadline('Rain')).toContain("Don't forget your umbrella");
    });

    test('returns clear skies message for Clear', () => {
        expect(buildHeadline('Clear')).toBe('Clear skies ahead. Great day to be outside.');
    });

    test('returns default for unknown conditions', () => {
        expect(buildHeadline('Unknown')).toBe("Stay prepared for today's weather.");
    });
});

describe('buildPackingList', () => {
    test('includes umbrella for rainy weather', () => {
        const list = buildPackingList('Rain', 20, 10);
        expect(list).toContain('Compact umbrella');
        expect(list).toContain('Waterproof shell layer');
        expect(list.length).toBe(3);
    });

    test('includes weather-appropriate items for hot weather', () => {
        const list = buildPackingList('Clear', 30, 5);
        expect(list).toContain('Sunglasses');
        expect(list).toContain('Phone battery pack');
    });

    test('includes warm layer for cold weather', () => {
        const list = buildPackingList('Clear', 10, 5);
        expect(list).toContain('Warm outer layer');
    });

    test('includes windproof layer for high wind', () => {
        const list = buildPackingList('Rain', 20, 35);
        expect(list).toContain('Windproof outer layer');
    });

    test('returns exactly 3 items', () => {
        const list = buildPackingList('Rain', 20, 30);
        expect(list.length).toBe(3);
    });

    test('phone battery pack is always the last item', () => {
        const list = buildPackingList('Clear', 22, 10);
        expect(list[list.length - 1]).toBe('Phone battery pack');
    });
});