import baseCss from '../renderer/base.css?raw';
import deckCss from '../renderer/deck.css?raw';
import printCss from '../renderer/print.css?raw';
import { fontStylesheets, themes, type ThemeId } from '../themes';
import type { ThemeColors, ThemeMode, ThemeTypography } from '../themes/types';
import type { LayoutId } from '../layout';
import navigation from '../renderer/navigation.js?raw';
import { filterOverrides } from './json-config';

// The style panel can load every bundled font. Include additional bundled stylesheets
// only when a font override actually refers to one of their families.
function fontLinks(themeId: ThemeId, fonts: Partial<ThemeTypography>): string {
	const wanted = new Set(
		Object.values(fonts).flatMap((stack) =>
			stack.split(',').map((name) =>
				name
					.trim()
					.replace(/^['"]|['"]$/g, '')
					.toLowerCase()
			)
		)
	);
	const themeUrl = themes[themeId].tokens.fontsHref;
	const links: string[] = [];
	for (const href of new Set([themeUrl, ...fontStylesheets])) {
		if (!href) continue;
		const families = new URL(href).searchParams
			.getAll('family')
			.map((value) => value.split(':')[0].toLowerCase());
		if (href !== themeUrl && !families.some((name) => wanted.has(name))) continue;
		links.push(`<link rel="stylesheet" href="${escapeHtml(href)}">`);
		for (const name of families) wanted.delete(name);
		if (!wanted.size) break;
	}
	return links.join('\n');
}

function buildOverrideRule(
	colors: Partial<Record<keyof ThemeColors, string>>,
	fonts: Partial<Record<keyof ThemeTypography, string>>
): string {
	const decls: string[] = [];
	for (const [k, v] of Object.entries(colors)) decls.push(`--${k}: ${v};`);
	for (const [k, v] of Object.entries(fonts)) decls.push(`--${k}: ${v};`);
	if (decls.length === 0) return '';
	return `:root { ${decls.join(' ')} }`;
}

function escapeHtml(s: string): string {
	return s
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

interface ExportOptions {
	title: string;
	themeId: ThemeId;
	mode: ThemeMode; // the mode on screen; colorOverrides belong to its palette
	colorOverrides: Partial<Record<keyof ThemeColors, string>>;
	fontOverrides: Partial<Record<keyof ThemeTypography, string>>;
	layoutHtml: string; // outerHTML of the live layout root (.layout or .deck-root), mermaid SVGs in place
	layout?: LayoutId; // which view the markup is — selects the matching nav JS. Defaults to 'doc'.
}

/**
 * Build a fully self-contained HTML document from the live DOM state:
 * - Inlined base.css + active theme CSS + user overrides
 * - Google Fonts links for the active theme and selected fonts
 * - Vanilla tab-switch JS (no SvelteKit hydration needed)
 * - Mermaid diagrams are baked into the layoutHtml as pre-rendered SVG
 *   by the live mermaid renderer — caller is responsible for passing
 *   an up-to-date layoutHtml
 */
export function exportHtml(opts: ExportOptions): string {
	const theme = themes[opts.themeId];
	const { colorOverrides, fontOverrides } = filterOverrides(
		opts.colorOverrides,
		opts.fontOverrides
	);
	const fontsLink = fontLinks(opts.themeId, fontOverrides);
	const overrideRule = buildOverrideRule(colorOverrides, fontOverrides);
	const isDeck = opts.layout === 'deck';

	return `<!DOCTYPE html>
<html lang="en" data-mode="${opts.mode}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${escapeHtml(opts.title)}</title>
${fontsLink}
<style>
@media screen {
${baseCss}
${deckCss}
}
${theme.css[opts.mode]}
${printCss}
</style>${overrideRule ? `\n<style>\n${overrideRule}\n</style>` : ''}
</head>
<body>
${opts.layoutHtml}
<script type="module">
${navigation}
installNavigation(${isDeck});
</script>
</body>
</html>
`;
}
