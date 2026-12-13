import { describe, expect, it } from 'vitest';
import { decodeInline, encodeInline, readInlineParam } from './index';

describe('inline share links', () => {
	it('round trips UTF-8 Markdown in a URL-safe, unpadded query value', async () => {
		const text = '---\ntitle: Café ☕\ntags: []\n---\n\n## 東京\n\nRésumé & notes #1\n';
		const encoded = await encodeInline(text);
		expect(encoded).toMatch(/^[a-zA-Z0-9_-]+$/);
		await expect(readInlineParam(`?t=terminal&c=${encoded}&l=deck`)).resolves.toBe(text);
	});

	it('reads content encoded by Python gzip.compress and urlsafe_b64encode', async () => {
		const encoded = 'H4sIAAAAAAAC_1NWVgg6vLK4NPfwSoUP8yfPBQDnnDQIEAAAAA';
		await expect(decodeInline(encoded)).resolves.toBe('## Résumé 📝');
	});

	it('falls through when there is no inline content', async () => {
		await expect(
			readInlineParam('?url=https://github.com/a/b/blob/main/file.md')
		).resolves.toBeNull();
	});

	it.each(['%%%', 'bm90IGd6aXA'])('rejects malformed or non-gzip content (%s)', async (encoded) => {
		await expect(decodeInline(encoded)).rejects.toThrow();
	});
});
