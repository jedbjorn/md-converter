import { describe, expect, it } from 'vitest';
import { exportHtml } from './html-export';
import { themes } from '../themes';

const defaults = {
	title: 'Notes',
	themeId: 'editorial',
	mode: 'light',
	colorOverrides: {},
	fontOverrides: {},
	layoutHtml: '<div class="layout"></div>'
} as const;

describe('exportHtml', () => {
	it('escapes the title and filters untrusted style declarations even without a config import', () => {
		const html = exportHtml({
			...defaults,
			title: 'A & B </title>',
			colorOverrides: { text: '#123456', accent: '#abc; unexpected: value' },
			fontOverrides: { 'font-body': '</style><div>unexpected</div>' }
		});

		expect(html).toContain('<title>A &amp; B &lt;/title&gt;</title>');
		expect(html).toContain(':root { --text: #123456; }');
		expect(html).not.toContain('unexpected');
	});

	it('uses the palette of the mode on screen', () => {
		const html = exportHtml({ ...defaults, mode: 'dark' });
		const { light, dark } = themes.editorial.tokens.palettes;
		expect(html).toContain('<html lang="en" data-mode="dark">');
		expect(html).toContain(`--bg: ${dark.bg};`);
		expect(html).not.toContain(`--bg: ${light.bg};`);
	});

	it('embeds the Riviera illustration and uses local fonts offline', () => {
		const html = exportHtml({ ...defaults, themeId: 'riviera' });
		expect(html).toContain('data:image/svg+xml,%3Csvg');
		expect(html).toContain('var(--artwork)');
		expect(html).not.toContain('artwork.svg');
		expect(html).not.toContain('<link rel="stylesheet"');
	});

	it('includes bundled fonts selected from another theme once', () => {
		const html = exportHtml({
			...defaults,
			fontOverrides: {
				'font-display': '"IBM Plex Sans", system-ui',
				'font-mono': "'IBM Plex Mono', monospace"
			}
		});

		expect(html).toContain('family=DM+Serif+Display');
		expect(html).toContain('family=IBM+Plex+Sans');
		expect(html.match(/<link rel="stylesheet"/g)).toHaveLength(2);
	});

	it('keeps a single stylesheet for system, local and active-theme fonts', () => {
		const html = exportHtml({
			...defaults,
			fontOverrides: { 'font-body': "'My Custom Font', 'Source Serif 4', serif" }
		});
		expect(html).toContain("--font-body: 'My Custom Font', 'Source Serif 4', serif;");
		expect(html.match(/<link rel="stylesheet"/g)).toHaveLength(1);
	});
});
