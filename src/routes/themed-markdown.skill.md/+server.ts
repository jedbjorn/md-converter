import guide from '../../../docs/spec/themed-markdown.skill.md?raw';

// Serve the same authoring instructions to agents and the in-app download.
export const prerender = true;

export function GET() {
	return new Response(guide, { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
}
