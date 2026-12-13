import { describe, expect, it } from 'vitest';
import { parse } from './index';
import { parseDiagram } from './plugins/diagram';
import { renderTokens } from '../renderer/render-html';
import { rewriteRelativeLinks } from '../remote/links';
import example from '../../../static/diagrams.md?raw';

describe('linked diagrams', () => {
	it('resolves both variants and keeps the image separate from Mermaid', () => {
		const ir = parse(example);
		const root = 'https://raw.githubusercontent.com/user/project/main/docs/';
		rewriteRelativeLinks(ir, root + 'diagrams.md');
		const html = renderTokens(ir.tabs[0].tokens);
		expect(html).toContain('src="' + root + 'graphics/spectrum.svg"');
		expect(html).toContain('srcset="' + root + 'graphics/spectrum-still.svg"');
		expect(html).toContain('referrerpolicy="no-referrer"');
		expect(html).toContain('<figcaption>The detector measures');
		expect(html).not.toContain('class="mermaid"');
	});
	it('escapes text fields, preserves URL parameters and allows a static image', () => {
		const ir = parse(
			'---\ntitle: T\ntags: []\n---\n## S\n\n```diagram\nsrc: https://images.example/file?a=1&b=2\nalt: A "quoted" label\ncaption: <em>Caption</em>\n```'
		);
		const html = renderTokens(ir.tabs[0].tokens);
		expect(html).toContain('src="https://images.example/file?a=1&amp;b=2"');
		expect(html).toContain('alt="A &quot;quoted&quot; label"');
		expect(html).toContain('&lt;em&gt;Caption&lt;/em&gt;');
		expect(html).not.toContain('<source');
	});
	it.each([
		'',
		'src: a.svg',
		'src: a.svg\nalt: ""',
		'src: a.svg\nalt: A\ncaption: [bad]',
		'src: a.svg\nalt: A\nstill: file:///bad',
		'src: data:image/svg+xml,bad\nalt: A'
	])('rejects invalid fields (%s)', (data) => {
		expect(() => parseDiagram(data)).toThrow('diagram');
	});
	it('adds animation only to explicitly marked native blocks', () => {
		for (const source of [example, example.replaceAll(' animate\n', '\n')]) {
			const ir = parse(source);
			for (const tab of ir.tabs.slice(1)) {
				expect(renderTokens(tab.tokens).includes('md-animate')).toBe(source === example);
			}
		}
	});
});
