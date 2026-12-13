import type { Graphic, ImageSource } from './types';

// A still is used as a single picture source. Whitespace or a trailing comma
// would turn it into a list of candidates with different selection rules.
function imagePath(value: unknown, field: string): string {
	if (typeof value === 'string' && value && !/[\s\u0000-\u001f\\]|,$|^[?#]|^\/\//.test(value)) {
		const absolute = /^[a-z][a-z0-9+.-]*:/i.test(value);
		if (!absolute) return value;
		if (/^https:\/\/[^/]/i.test(value) && URL.canParse(value)) {
			const url = new URL(value);
			if (!url.username && !url.password) return value;
		}
	}
	throw new Error(`${field} needs a direct HTTPS image URL or a relative file path`);
}

export function parseImage(value: unknown, field: string): ImageSource {
	if (!value || typeof value !== 'object' || Array.isArray(value))
		throw new Error(`${field} needs src and alt fields`);
	const item = value as Record<string, unknown>;
	const src = imagePath(item.src, field + '.src');
	if (typeof item.alt !== 'string')
		throw new Error(`${field}.alt must be text (use "" for decoration)`);
	const image: ImageSource = { src, alt: item.alt };
	if (item.still !== undefined) image.still = imagePath(item.still, field + '.still');
	return image;
}

export function parseGraphics(input: unknown): Graphic[] {
	if (!Array.isArray(input)) throw new Error('Frontmatter: graphics must be a list');
	return input.map((item, index) => {
		const field = `graphics[${index}]`;
		const graphic: Graphic = parseImage(item, field);
		if (item.section !== undefined) {
			if (typeof item.section !== 'string' || !/^[a-z0-9-]+$/.test(item.section))
				throw new Error(`${field}.section needs a section slug such as by-the-numbers`);
			graphic.section = item.section;
		}
		return graphic;
	});
}

// Empty key is the document default. A section replaces the full group.
export function groupGraphics(graphics: Graphic[] = []) {
	const groups = new Map<string, Graphic[]>();
	for (const image of graphics) {
		const key = image.section ?? '';
		if (!groups.has(key)) groups.set(key, []);
		groups.get(key)!.push(image);
	}
	return groups;
}
