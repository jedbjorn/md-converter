import { describe, it, expect } from 'vitest';
import { isThemeId, themes, themeIds } from './index';
import { isFontStack, isHexColor } from '../export/json-config';
import { parse } from '../parser';
import { renderTokens } from '../renderer/render-html';
import demo from '../fixtures/demo.md?raw';
import readme from '../../../README.md?raw';
import example from '../../../docs/themed-examples/converter-spec.md?raw';

describe('bundled themes', () => {
	it('registers every shipped palette exactly once', () => {
		const files = Object.keys(import.meta.glob('../../themes/*/tokens.json'));
		expect(files.sort()).toEqual(themeIds.map((id) => `../../themes/${id}/tokens.json`).sort());
		expect(new Set(themeIds).size).toBe(themeIds.length);
		expect(isThemeId('constructor')).toBe(false);
	});

	it.each(themeIds)('%s supplies a complete palette for preview and export', (id) => {
		const { tokens, css, label } = themes[id];
		expect(label).toBeTruthy();
		expect(['light', 'dark']).toContain(tokens.mode);
		expect(Object.keys(tokens.colors).sort()).toEqual(
			[
				'bg',
				'bg-2',
				'bg-3',
				'text',
				'text-soft',
				'rule',
				'rule-soft',
				'accent',
				'class1',
				'class2',
				'class3',
				'class4'
			].sort()
		);
		expect(Object.keys(tokens.typography).sort()).toEqual([
			'font-body',
			'font-display',
			'font-mono'
		]);
		for (const [key, value] of Object.entries({ ...tokens.colors, ...tokens.typography })) {
			expect(key.startsWith('font-') ? isFontStack(value) : isHexColor(value)).toBe(true);
			expect(css.split(`--${key}:`)).toHaveLength(2);
			expect(css).toContain(`--${key}: ${value};`);
		}
		expect(css).toContain('.stat-card');
		expect(css).toContain('.callout');
	});
});

describe('published Markdown examples', () => {
	for (const [name, source] of Object.entries({ demo, readme, example })) {
		it(`renders every ${name} section`, () => {
			const { tabs } = parse(source);
			expect(tabs.length).toBeGreaterThan(1);
			for (const tab of tabs) expect(renderTokens(tab.tokens).trim(), tab.heading).not.toBe('');
		});
	}
});
