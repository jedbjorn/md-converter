import {
	isThemeMode,
	type ThemeColors,
	type ThemeMode,
	type ThemeTypography
} from '../themes/types';
import { isThemeId, themes, type ThemeId } from '../themes';

export interface SavedConfig {
	version: 1;
	theme: ThemeId;
	/** Written only when it is not the theme's native mode. */
	mode?: ThemeMode;
	/** Overrides of the theme's native palette. */
	colorOverrides: Partial<Record<keyof ThemeColors, string>>;
	/** Overrides of the palette for the other mode, written only when there are any. */
	alternateColorOverrides?: Partial<Record<keyof ThemeColors, string>>;
	fontOverrides: Partial<Record<keyof ThemeTypography, string>>;
}

export function exportConfig(
	theme: ThemeId,
	colorOverrides: Partial<Record<keyof ThemeColors, string>>,
	fontOverrides: Partial<Record<keyof ThemeTypography, string>>,
	mode: ThemeMode = themes[theme].tokens.mode,
	alternateColorOverrides: Partial<Record<keyof ThemeColors, string>> = {}
): string {
	const config = buildConfig(theme, colorOverrides, fontOverrides, mode, alternateColorOverrides);
	return JSON.stringify(config, null, 2);
}

function buildConfig(
	theme: ThemeId,
	colors: unknown,
	fonts: unknown,
	mode: unknown,
	alternateColors: unknown
): SavedConfig {
	const alternate = filterOverrides(alternateColors, {}).colorOverrides;
	return {
		version: 1,
		theme,
		...(isThemeMode(mode) && mode !== themes[theme].tokens.mode && { mode }),
		...filterOverrides(colors, fonts),
		...(Object.keys(alternate).length && { alternateColorOverrides: alternate })
	};
}

export type ParseResult = { ok: true; config: SavedConfig } | { ok: false; error: string };

const COLOR_KEYS: (keyof ThemeColors)[] = [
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
];
const FONT_KEYS: (keyof ThemeTypography)[] = ['font-display', 'font-body', 'font-mono'];

// These values are also embedded in an HTML <style> and (colors only)
// Mermaid classDefs. Accept literal colors and family lists, never CSS rules.
export function isHexColor(value: unknown): value is string {
	return typeof value === 'string' && /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(value);
}

export function isFontStack(value: unknown): value is string {
	if (typeof value !== 'string' || /[<>;{}\\\r\n]/.test(value)) return false;
	return value
		.split(',')
		.every((part) => /^(?:'[^']+'|"[^"]+"|[\p{L}\p{M}\p{N}_ -]+)$/u.test(part.trim()));
}

export function filterOverrides(colors: unknown, fonts: unknown) {
	const colorOverrides: Partial<ThemeColors> = {};
	if (colors && typeof colors === 'object') {
		for (const key of COLOR_KEYS) {
			const value = (colors as Record<string, unknown>)[key];
			if (isHexColor(value)) colorOverrides[key] = value;
		}
	}

	const fontOverrides: Partial<ThemeTypography> = {};
	if (fonts && typeof fonts === 'object') {
		for (const key of FONT_KEYS) {
			const value = (fonts as Record<string, unknown>)[key];
			if (isFontStack(value)) fontOverrides[key] = value;
		}
	}
	return { colorOverrides, fontOverrides };
}

export function parseConfig(json: string): ParseResult {
	let data: unknown;
	try {
		data = JSON.parse(json);
	} catch (err) {
		return { ok: false, error: `Not valid JSON: ${(err as Error).message}` };
	}
	if (typeof data !== 'object' || data === null) {
		return { ok: false, error: 'Config must be an object' };
	}
	const obj = data as Record<string, unknown>;
	if (obj.version !== 1) {
		return {
			ok: false,
			error: `Unsupported version ${typeof obj.version === 'number' ? obj.version : '(expected 1)'}`
		};
	}
	if (typeof obj.theme !== 'string' || !isThemeId(obj.theme)) {
		return {
			ok: false,
			error: `Unknown theme: ${typeof obj.theme === 'string' ? obj.theme : '(expected a name)'}`
		};
	}

	return {
		ok: true,
		config: buildConfig(
			obj.theme,
			obj.colorOverrides,
			obj.fontOverrides,
			obj.mode,
			obj.alternateColorOverrides
		)
	};
}

/**
 * Trigger a browser file download with the given filename + content.
 */
export function downloadFile(filename: string, content: string, mimeType: string): void {
	const blob = new Blob([content], { type: mimeType });
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
	URL.revokeObjectURL(url);
}

/**
 * Read a user-selected file as text. Returns null on cancel.
 */
export function pickFile(accept: string): Promise<string | null> {
	return new Promise((resolve) => {
		const input = document.createElement('input');
		input.type = 'file';
		input.accept = accept;
		input.oncancel = () => resolve(null);
		input.onchange = () => {
			const file = input.files?.[0];
			if (!file) {
				resolve(null);
				return;
			}
			const reader = new FileReader();
			reader.onload = () => resolve(String(reader.result));
			reader.onerror = () => resolve(null);
			reader.readAsText(file);
		};
		input.click();
	});
}
