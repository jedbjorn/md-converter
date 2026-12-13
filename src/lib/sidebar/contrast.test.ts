import { describe, expect, it } from 'vitest';
import { contrastRatio, formatContrast, NORMAL_TEXT_TARGET } from './contrast';

describe('contrastRatio', () => {
	it('handles both text polarities, shorthand, and opaque alpha', () => {
		expect(contrastRatio('#000', '#FFFFFF')).toBe(21);
		expect(contrastRatio('#ffff', '#000000ff')).toBe(21);
		expect(contrastRatio('#abc', '#AABBCC')).toBe(1);
	});

	it('linearizes sRGB and weights each channel', () => {
		expect(contrastRatio('#f00', '#000')).toBeCloseTo(5.252, 5);
		expect(contrastRatio('#0F0', '#000')).toBeCloseTo(15.304, 5);
		expect(contrastRatio('#00f', '#000')).toBeCloseTo(2.444, 5);
		expect(contrastRatio('#0a0a0a', '#000')).toBeCloseTo(1.060705, 5);
	});

	it('composites text over an opaque background', () => {
		expect(contrastRatio('#ff00', '#fff')).toBe(1);
		expect(contrastRatio('#00000080', '#fff')).toBeCloseTo(contrastRatio('#7f7f7f', '#fff')!, 6);
		expect(contrastRatio('#fff8', '#000')).toBeCloseTo(contrastRatio('#888', '#000')!, 6);
	});

	it('does not guess at missing colors or the backdrop behind a translucent background', () => {
		expect(contrastRatio('unknown', '#fff')).toBeNull();
		expect(contrastRatio('#fff', '#12345')).toBeNull();
		expect(contrastRatio('#fff', '#000a')).toBeNull();
		expect(contrastRatio('#fff', '#000000fe')).toBeNull();
	});

	it('keeps values just below the normal text target visibly below it', () => {
		const ratio = contrastRatio('#767776', '#fff')!;
		expect(ratio).toBeLessThan(NORMAL_TEXT_TARGET);
		expect(formatContrast(ratio)).toBe('4.49:1');
		expect(contrastRatio('#767676', '#fff')).toBeGreaterThan(NORMAL_TEXT_TARGET);
		expect(formatContrast(NORMAL_TEXT_TARGET)).toBe('4.50:1');
	});
});
