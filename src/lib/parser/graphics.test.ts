import { describe, expect, it } from 'vitest';
import { parse } from './index';
import { groupGraphics, parseGraphics } from './graphics';
import { rewriteRelativeLinks } from '../remote/links';
import sample from '../../../static/observatory.md?raw';

describe('agent-supplied graphics', () => {
	it('groups the sample in order, preserves the default and resolves both image variants', () => {
		const ir = parse(sample);
		const base = 'https://raw.githubusercontent.com/team/notes/main/static/';
		rewriteRelativeLinks(ir, base + 'observatory.md');
		const groups = groupGraphics(ir.frontmatter.graphics);
		expect(groups.get('')?.[0]).toMatchObject({
			src: base + 'graphics/observatory.svg',
			still: base + 'graphics/observatory-still.svg'
		});
		expect(groups.get('first-light')?.map((item) => item.alt)).toEqual([
			'Crescent moon',
			'Rising sun'
		]);
	});
	it('allows decoration and remote query strings without modifying them', () => {
		const item = { src: 'https://example.org/stamp.png?a=1&b=2', alt: '' };
		expect(parseGraphics([item])).toEqual([item]);
	});
	it.each([
		'http://example.org/a.svg',
		'//example.org/file',
		'file:///tmp/icon',
		'data:image/svg+xml,test',
		'javascript:void(0)',
		'https://user:pass@example.org/a',
		'x.png, y.png',
		'x\\y.svg',
		'',
		null
	])('rejects invalid sources in either variant (%s)', (src) => {
		expect(() => parseGraphics([{ src, alt: '' }])).toThrow('src');
		expect(() => parseGraphics([{ src: 'ok.svg', still: src, alt: '' }])).toThrow('still');
	});
	it('explains invalid frontmatter instead of silently dropping art', () => {
		expect(() => parseGraphics({})).toThrow('list');
		expect(() => parseGraphics([{ src: 'x.svg' }])).toThrow('.alt');
		expect(() => parse(sample.replace('## First light', '## Sunrise'))).toThrow('first-light');
	});
});
