import { afterEach, describe, it, expect, vi } from 'vitest';
import { validateRemoteUrl, getUrlParam, readUrlParam } from './index';

describe('validateRemoteUrl — accepts any GitHub source', () => {
	it('passes a raw.githubusercontent URL unchanged', () => {
		const url = 'https://raw.githubusercontent.com/jedbjorn/super-coder/main/README.md';
		expect(validateRemoteUrl(url)).toBe(url);
	});

	it('rewrites a github.com /blob/ URL to the raw host', () => {
		expect(validateRemoteUrl('https://github.com/jedbjorn/super-coder/blob/main/README.md')).toBe(
			'https://raw.githubusercontent.com/jedbjorn/super-coder/main/README.md'
		);
	});

	it('rewrites a github.com /raw/ URL to the raw host', () => {
		expect(validateRemoteUrl('https://github.com/jedbjorn/md-converter/raw/main/docs/x.md')).toBe(
			'https://raw.githubusercontent.com/jedbjorn/md-converter/main/docs/x.md'
		);
	});

	it('accepts any owner, not just one', () => {
		expect(validateRemoteUrl('https://github.com/someoneelse/repo/blob/main/README.md')).toBe(
			'https://raw.githubusercontent.com/someoneelse/repo/main/README.md'
		);
		const raw = 'https://raw.githubusercontent.com/someoneelse/repo/main/README.md';
		expect(validateRemoteUrl(raw)).toBe(raw);
	});

	it('keeps a nested file path intact', () => {
		const url = 'https://raw.githubusercontent.com/jedbjorn/repo/main/a/b/c.md';
		expect(validateRemoteUrl(url)).toBe(url);
	});
});

describe('validateRemoteUrl — refuses everything else', () => {
	it('rejects an unrelated host', () => {
		expect(() => validateRemoteUrl('https://evil.example.com/jedbjorn/x.md')).toThrow();
	});

	it('rejects non-https', () => {
		expect(() =>
			validateRemoteUrl('http://raw.githubusercontent.com/jedbjorn/repo/main/x.md')
		).toThrow(/https/);
	});

	it('rejects a github.com repo page (no /blob/ file)', () => {
		expect(() => validateRemoteUrl('https://github.com/jedbjorn/super-coder')).toThrow();
	});

	it.each([
		'https://github.com/a/b/blob/main',
		'https://github.com/a/b/raw/main/',
		'https://github.com/a/b/blob//README.md',
		'https://raw.githubusercontent.com/a/b',
		'https://raw.githubusercontent.com/a/b/main/docs/',
		'https://user@github.com/a/b/blob/main/README.md',
		'https://raw.githubusercontent.com:8080/a/b/main/README.md'
	])('rejects missing file paths and non-public URL forms (%s)', (url) => {
		expect(() => validateRemoteUrl(url)).toThrow();
	});

	it('rejects a malformed URL', () => {
		expect(() => validateRemoteUrl('not a url')).toThrow();
	});
});

describe('readUrlParam', () => {
	afterEach(() => vi.unstubAllGlobals());

	it('fetches a normalized GitHub file and returns its content', async () => {
		const fetch = vi.fn().mockResolvedValue(new Response('# Project'));
		vi.stubGlobal('fetch', fetch);
		await expect(readUrlParam('?url=https://github.com/a/b/blob/main/file.md')).resolves.toBe(
			'# Project'
		);
		expect(fetch.mock.calls[0][0]).toBe('https://raw.githubusercontent.com/a/b/main/file.md');
	});

	it('skips the network when the source is missing or invalid', async () => {
		const fetch = vi.fn();
		vi.stubGlobal('fetch', fetch);
		await expect(readUrlParam('?t=dossier')).resolves.toBeNull();
		await expect(readUrlParam('?url=https://github.com/a/b/blob/main/')).rejects.toThrow();
		expect(fetch).not.toHaveBeenCalled();
	});

	it('does not parse HTTP error pages as Markdown', async () => {
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('Missing', { status: 404 })));
		await expect(readUrlParam('?url=https://github.com/a/b/blob/main/file.md')).rejects.toThrow(
			/404/
		);
	});
});

describe('getUrlParam', () => {
	it('extracts the url param', () => {
		expect(getUrlParam('?url=https://example.com/x.md')).toBe('https://example.com/x.md');
	});

	it('returns null when absent', () => {
		expect(getUrlParam('?c=abc')).toBeNull();
		expect(getUrlParam('')).toBeNull();
	});
});
