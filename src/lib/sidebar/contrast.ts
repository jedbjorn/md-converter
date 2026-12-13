import { isHexColor } from '../export/json-config';

// https://www.w3.org/TR/WCAG22/#contrast-minimum
export const NORMAL_TEXT_TARGET = 4.5;

function parseHex(color: string) {
	if (!isHexColor(color)) return null;
	let hex = color.slice(1);
	if (hex.length <= 4) hex = [...hex].map((c) => c + c).join('');
	const channel = (i: number) => parseInt(hex.slice(i, i + 2), 16) / 255;
	return { rgb: [channel(0), channel(2), channel(4)], alpha: hex.length === 8 ? channel(6) : 1 };
}

function luminance(rgb: number[]): number {
	const [r, g, b] = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast for a pair of hex colors. A translucent background needs a known backdrop. */
export function contrastRatio(foreground: string, background: string): number | null {
	const fg = parseHex(foreground);
	const bg = parseHex(background);
	if (!fg || !bg || bg.alpha !== 1) return null;

	// Composite translucent text in sRGB before linearizing the channels.
	const text = fg.rgb.map((c, i) => c * fg.alpha + bg.rgb[i] * (1 - fg.alpha));
	const a = luminance(text);
	const b = luminance(bg.rgb);
	return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function formatContrast(ratio: number): string {
	// A value just below the threshold must never display as meeting it.
	return (Math.floor(ratio * 100) / 100).toFixed(2) + ':1';
}
