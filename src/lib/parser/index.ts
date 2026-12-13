import MarkdownIt from 'markdown-it';
import { extractFrontmatter } from './frontmatter';
import { calloutsPlugin } from './plugins/callouts';
import { statsPlugin } from './plugins/stats';
import { linearPlugin } from './plugins/linear';
import { diagramPlugin } from './plugins/diagram';
import { mermaidPlugin } from './plugins/mermaid';
import { tasksPlugin } from './plugins/tasks';
import { videoPlugin } from './plugins/video';
import { splitTabs } from './tabs';
import type { IR } from './types';

export function createParser(): MarkdownIt {
	const md = new MarkdownIt({
		html: false,
		linkify: true,
		typographer: false,
		breaks: false
	});
	md.use(calloutsPlugin);
	md.use(statsPlugin);
	md.use(linearPlugin);
	md.use(mermaidPlugin);
	md.use(diagramPlugin);
	md.use(tasksPlugin);
	md.use(videoPlugin);
	return md;
}

const sharedParser = createParser();

export function parse(source: string): IR {
	const { frontmatter, body } = extractFrontmatter(source);
	const tokens = sharedParser.parse(body, {});
	const bodyLine = source.slice(0, source.length - body.length).split('\n').length - 1;
	const { docTitle, tabs } = splitTabs(tokens, bodyLine);
	for (const { section } of frontmatter.graphics ?? []) {
		if (section && !tabs.some((tab) => tab.slug === section)) {
			throw new Error(`No section matches graphics section "${section}"`);
		}
	}
	return {
		frontmatter,
		title: docTitle ?? frontmatter.title,
		tabs
	};
}

export { extractFrontmatter, splitTabs };
export * from './types';
