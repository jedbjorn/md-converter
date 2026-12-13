import type MarkdownIt from 'markdown-it';

export function mermaidPlugin(md: MarkdownIt): void {
	md.core.ruler.after('block', 'mermaid-fence', (state) => {
		for (const t of state.tokens) {
			if (t.type !== 'fence') continue;
			const info = t.info.trim();
			const animate = info === 'mermaid animate';
			if (info !== 'mermaid' && !animate) continue;
			t.type = 'mermaid_block';
			t.meta = { animate, source: t.content };
		}
		return true;
	});
}
