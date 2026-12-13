import { copyFileSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import MarkdownIt from 'markdown-it';

const read = (path) => readFileSync(path, 'utf8');
const dest = 'static/guide';
const app = 'https://md-converter.designs-os.com/';
const md = new MarkdownIt({ html: false });
const escape = md.utils.escapeHtml;
const template = read('site/page.html');
mkdirSync(dest + '/markdown/images', { recursive: true });
mkdirSync(dest + '/media', { recursive: true });
function copy(source, target) {
	copyFileSync(source, dest + '/' + target);
}
for (const name of ['styles.css', 'app.js', 'favicon.svg']) copy('site/' + name, name);
for (const name of ['observatory.svg', 'observatory-still.svg'])
	copy('static/graphics/' + name, 'media/' + name);
copy('docs/images/night-shift.png', 'markdown/images/night-shift.png');

function page(path, title, description, content) {
	const canonical = app + 'guide/' + path;
	const schema = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': path ? 'TechArticle' : 'WebPage',
		name: title,
		description,
		url: canonical,
		inLanguage: 'en',
		about: { '@type': 'SoftwareApplication', '@id': app + '#app', name: 'md-converter', url: app },
		publisher: {
			'@type': 'Organization',
			'@id': 'https://designs-os.com/#org',
			name: 'Designs/OS',
			url: 'https://designs-os.com/'
		}
	});
	const values = {
		canonical,
		title: escape(title),
		description: escape(description),
		schema,
		content,
		root: path ? '../' : './'
	};
	const html = template.replace(/\{\{(\w+)\}\}/g, (_, key) => values[key]);
	writeFileSync(dest + '/' + path + 'index.html', html);
}

const groups = { light: [], dark: [] };
for (const id of readdirSync('src/themes', { withFileTypes: true })
	.filter((e) => e.isDirectory())
	.map((e) => e.name)) {
	const { name, mode } = JSON.parse(read(`src/themes/${id}/tokens.json`));
	for (const layout of ['doc', 'deck']) {
		const file = `media/${id}-${layout}.webp`;
		copy('site/' + file, file);
	}
	groups[mode].push(
		`<option value="${id}"${id === 'drafting' ? ' selected' : ''}>${escape(name)}</option>`
	);
}
const options = Object.entries(groups)
	.map(
		([mode, list]) => `<optgroup label="${list.length} ${mode} themes">${list.join('')}</optgroup>`
	)
	.join('');
const prompt = md
	.parse(read('README.md'), {})
	.find((t) => t.type === 'fence' && t.info === 'text')
	.content.trim();
const landing = read('site/index.html')
	.replace('{{options}}', options)
	.replace('{{prompt}}', () => escape(prompt));
page(
	'',
	'Markdown themes for documents and slides | md-converter',
	'Compare 14 light and dark themes for Markdown documents and slide decks. Try SVG and Mermaid examples or copy a prompt for your AI agent.',
	landing
);

// Only section headings become navigation links, just like the converter.
const source = read('docs/guide.md').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
const tokens = md.parse(source, {});
const links = [];
for (const [i, t] of tokens.entries()) {
	if (t.type !== 'heading_open' || t.tag !== 'h2' || t.level !== 0) continue;
	const heading = tokens[i + 1].content;
	const id = heading
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
	t.attrSet('id', id);
	links.push(`<a href="#${id}">${escape(heading)}</a>`);
}
const article = md.renderer.render(tokens, md.options, {});
page(
	'markdown/',
	'How to turn Markdown into HTML, slides and PDF | md-converter',
	'Follow a working Markdown example from YAML header to slide deck. Add SVG graphics, animate flowcharts, open a GitHub README and export HTML or PDF.',
	`<div class="shell reader"><nav aria-label="On this page"><span class="label">On this page</span>${links.join('')}</nav><article>${article}</article></div>`
);
