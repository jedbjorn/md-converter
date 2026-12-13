// Relative-link resolution for remote (`?url=`) docs. A doc fetched from
// GitHub renders here, but its relative links were authored against the repo
// tree — left untouched they resolve against THIS app's origin and 404
// (e.g. md-converter.designs-os.com/docs/install.md). The doc's source URL is
// known, so resolve at the render layer instead of forcing authors to write
// absolute URLs:
//
//   .md targets      → stay in the app: /?url=<resolved raw URL> (+hash)
//   other targets    → the human-facing GitHub blob page (LICENSE, source)
//   image/video sources → the resolved raw URL
//   #anchors, absolute http(s)/mailto links → untouched
//
// The walk mutates the parsed token stream once, right after a remote load —
// generated app links and absolute URLs are left alone on subsequent passes.
import type Token from 'markdown-it/lib/token.mjs';
import type { IR, ImageSource } from '../parser/types';
import { validateRemoteUrl } from './index';

const RAW_HOST = 'raw.githubusercontent.com';

/** raw.githubusercontent.com/<owner>/<repo>/<ref>/<path> → github.com blob page. */
export function rawToBlob(raw: string): string {
	const url = new URL(raw);
	const [owner, repo, ref, ...path] = url.pathname.replace(/^\/+/, '').split('/');
	return `https://github.com/${owner}/${repo}/blob/${ref}/${path.join('/')}${url.search}`;
}

/** A target this module should resolve: relative, and not an anchor/scheme link. */
function isRelative(target: string): boolean {
	if (!target) return false;
	if (target.startsWith('#') || target.startsWith('//') || target.startsWith('/?url='))
		return false;
	return !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(target); // any scheme: https, mailto, data…
}

// Resolve within the repository, so /images/... starts at the repo root
// and excess ../ segments cannot accidentally replace the branch or owner.
function resolveInRepo(target: string, baseRaw: string): URL {
	const base = new URL(baseRaw);
	const segments = base.pathname.split('/');
	const explicitRef = segments[3] === 'refs' && ['heads', 'tags'].includes(segments[4]);
	const root = segments.splice(0, explicitRef ? 6 : 4).join('/');
	base.pathname = '/' + segments.join('/');
	const resolved = new URL(target, base);
	resolved.pathname = root + resolved.pathname;
	return resolved;
}

/** Resolve a relative href against the doc's raw source URL. */
export function resolveDocLink(href: string, baseRaw: string): string {
	const resolved = resolveInRepo(href, baseRaw);
	if (resolved.hostname !== RAW_HOST) return href;
	const hash = resolved.hash;
	resolved.hash = '';
	if (/\.(md|markdown)$/i.test(resolved.pathname)) {
		return `/?url=${encodeURIComponent(resolved.toString())}${hash}`;
	}
	return rawToBlob(resolved.toString()) + hash;
}

/** Resolve a relative image src against the doc's raw source URL. */
export function resolveDocImage(src: string, baseRaw: string): string {
	const resolved = resolveInRepo(src, baseRaw);
	return resolved.hostname === RAW_HOST ? resolved.toString() : src;
}

function resolveImage(image: ImageSource, baseRaw: string) {
	if (isRelative(image.src)) image.src = resolveDocImage(image.src, baseRaw);
	if (image.still && isRelative(image.still)) image.still = resolveDocImage(image.still, baseRaw);
}

function walk(tokens: Token[], baseRaw: string): void {
	for (const t of tokens) {
		if (t.type === 'link_open') {
			const href = t.attrGet('href');
			if (href && isRelative(href)) t.attrSet('href', resolveDocLink(href, baseRaw));
		} else if (t.type === 'image') {
			const src = t.attrGet('src');
			if (src && isRelative(src)) t.attrSet('src', resolveDocImage(src, baseRaw));
		} else if (t.type === 'diagram_block') {
			resolveImage(t.meta, baseRaw);
		} else if (t.type === 'video_block') {
			const video = t.meta as { src: string };
			if (isRelative(video.src)) video.src = resolveDocImage(video.src, baseRaw);
		}
		if (t.children) walk(t.children, baseRaw);
	}
}

/**
 * Rewrite every relative link/image in a parsed remote doc against its source
 * URL (any accepted GitHub form — normalized to raw here). No-op on an
 * invalid base rather than breaking the render.
 */
export function rewriteRelativeLinks(ir: IR, sourceUrl: string): void {
	let baseRaw: string;
	try {
		baseRaw = validateRemoteUrl(sourceUrl);
	} catch {
		return;
	}
	for (const graphic of ir.frontmatter.graphics ?? []) resolveImage(graphic, baseRaw);
	for (const tab of ir.tabs) walk(tab.tokens, baseRaw);
}
