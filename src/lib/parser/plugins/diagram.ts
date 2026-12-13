import yaml from 'js-yaml';
import type MarkdownIt from 'markdown-it';
import { parseImage } from '../graphics';
import type { Diagram } from '../types';

export function parseDiagram(source: string): Diagram {
	const data = yaml.load(source) as Record<string, unknown>;
	const image = parseImage(data, 'diagram');
	if (!image.alt.trim()) throw new Error('diagram.alt must describe the diagram');
	if (data.caption !== undefined && typeof data.caption !== 'string')
		throw new Error('diagram.caption must be text');
	return { ...image, caption: data.caption };
}

export function diagramPlugin(md: MarkdownIt): void {
	md.core.ruler.after('block', 'diagram-fence', (state) => {
		for (const token of state.tokens) {
			if (token.type !== 'fence' || token.info.trim() !== 'diagram') continue;
			token.meta = parseDiagram(token.content);
			token.type = 'diagram_block';
		}
	});
}
