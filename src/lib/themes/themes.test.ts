import { describe, it, expect } from 'vitest';
import { isThemeId, themes, themeIds } from './index';
import { isFontStack, isHexColor } from '../export/json-config';
import type { ThemeColors } from './types';
import { contrastRatio, formatContrast, NORMAL_TEXT_TARGET } from '../sidebar/contrast';
import { parse } from '../parser';
import { renderTokens } from '../renderer/render-html';
import demo from '../fixtures/demo.md?raw';
import readme from '../../../README.md?raw';
import example from '../../../docs/themed-examples/converter-spec.md?raw';
import guide from '../../../docs/guide.md?raw';
import deploy from '../../../docs/deploy.md?raw';
import reference from '../../../docs/spec/specification for MD to HTML Converter.md?raw';
import instructions from '../../../docs/spec/themed-markdown.skill.md?raw';
import diagrams from '../../../static/diagrams.md?raw';
import observatory from '../../../static/observatory.md?raw';

describe('bundled themes', () => {
	it('registers every shipped palette exactly once', () => {
		const files = Object.keys(import.meta.glob('../../themes/*/tokens.json'));
		expect(files.sort()).toEqual(themeIds.map((id) => `../../themes/${id}/tokens.json`).sort());
		expect(new Set(themeIds).size).toBe(themeIds.length);
		expect(isThemeId('constructor')).toBe(false);
	});

	it.each(themeIds)('%s supplies complete light and dark palettes for preview and export', (id) => {
		const { tokens, css, label } = themes[id];
		expect(label).toBeTruthy();
		expect(Object.keys(tokens.palettes)).toEqual(['light', 'dark']);
		expect(Object.keys(tokens.palettes)).toContain(tokens.mode);
		expect(Object.keys(tokens.typography).sort()).toEqual([
			'font-body',
			'font-display',
			'font-mono'
		]);
		for (const mode of ['light', 'dark'] as const) {
			const colors = tokens.palettes[mode];
			expect(Object.keys(colors).sort()).toEqual(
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
			for (const [key, value] of Object.entries({ ...colors, ...tokens.typography })) {
				expect(key.startsWith('font-') ? isFontStack(value) : isHexColor(value)).toBe(true);
				expect(css[mode].split(`--${key}:`)).toHaveLength(2);
				expect(css[mode]).toContain(`--${key}: ${value};`);
			}
			expect(css[mode]).toContain('.stat-card');
			expect(css[mode]).toContain('.callout');
		}
		expect(contrastRatio(tokens.palettes.light.bg, '#000000')).toBeGreaterThan(
			contrastRatio(tokens.palettes.dark.bg, '#000000')!
		);
	});

	it.each(themeIds)('%s keeps text readable in the mode added to its native one', (id) => {
		const { mode, palettes } = themes[id].tokens;
		const colors = palettes[mode === 'light' ? 'dark' : 'light'];
		const low: string[] = [];
		const check = (key: keyof ThemeColors, surface: keyof ThemeColors) => {
			const ratio = contrastRatio(colors[key], colors[surface])!;
			if (ratio < NORMAL_TEXT_TARGET) low.push(`${key} on ${surface}: ${formatContrast(ratio)}`);
		};
		for (const key of ['accent', 'class1', 'class2', 'class3', 'class4'] as const) check(key, 'bg');
		for (const surface of ['bg', 'bg-2', 'bg-3'] as const) {
			check('text', surface);
			check('text-soft', surface);
		}
		expect(low).toEqual([]);
	});
});

describe('published Markdown examples', () => {
	for (const [name, source] of Object.entries({
		demo,
		readme,
		example,
		guide,
		deploy,
		reference,
		diagrams,
		observatory
	})) {
		it(`renders every ${name} section`, () => {
			const { tabs } = parse(source);
			expect(tabs.length).toBeGreaterThan(1);
			for (const tab of tabs) expect(renderTokens(tab.tokens).trim(), tab.heading).not.toBe('');
		});
	}
});

describe('copyable starter files', () => {
	for (const [name, source] of Object.entries({ readme, guide, instructions, example, demo })) {
		it(`parses the complete Markdown starter in ${name}`, () => {
			const sample = source.match(/^(`{3,4})markdown\r?\n(---\r?\n[\s\S]*?)^\1$/m);
			expect(sample).not.toBeNull();
			expect(parse(sample![2]).tabs.length).toBeGreaterThan(0);
		});
	}
});
