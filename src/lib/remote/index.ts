// Remote-content deep links — open a markdown doc straight into the app via a
// `?url=` query param. Sibling to the `#c=` inline deep link, but for docs that
// are too large to ride in the URL or that should always reflect their live
// source (e.g. a project README on `main`).
//
// The app is a static site, so the fetch runs in the *browser* — there is no
// server leg and no SSRF surface. It only works against CORS-permissive hosts:
// raw.githubusercontent.com sends `Access-Control-Allow-Origin: *`.
//
// Allowlist: any public GitHub repo. Both URL shapes are accepted and
// normalized to the raw host (the only one with permissive CORS):
//   https://raw.githubusercontent.com/<owner>/<repo>/<ref>/<path>
//   https://github.com/<owner>/<repo>/blob/<ref>/<path>   (→ converted to raw)
// Anything else — another host, a non-https URL, a repo page with no file — is
// refused. For docs outside GitHub, upload the .md file in the Style sidebar.

const PARAM = 'url';
const RAW_HOST = 'raw.githubusercontent.com';
const GH_HOSTS = new Set(['github.com', 'www.github.com']);

/**
 * Validate + normalize a candidate remote-doc URL to a CORS-fetchable raw URL.
 *
 * Accepts any `https:` GitHub URL — on raw.githubusercontent.com (used as-is)
 * or github.com (a `/blob/` or `/raw/` file link, rewritten to the raw host).
 * Throws on a non-GitHub host, a non-https URL, or a repo page with no file.
 */
export function validateRemoteUrl(raw: string): string {
	let url: URL;
	try {
		url = new URL(raw);
	} catch {
		throw new Error('Not a valid URL');
	}
	if (url.protocol !== 'https:') {
		throw new Error('Only https URLs are supported');
	}

	if (url.username || url.password || url.port) {
		throw new Error('Use a public GitHub URL without credentials or a custom port');
	}
	const isRaw = url.hostname === RAW_HOST;
	if (!isRaw && !GH_HOSTS.has(url.hostname)) {
		throw new Error('Only GitHub (github.com / raw.githubusercontent.com) documents are allowed');
	}

	const [owner, repo, ...path] = url.pathname.slice(1).split('/');
	const kind = isRaw ? 'raw' : path.shift();
	// Both forms must name a ref followed by a nonempty file path.
	if (
		!owner ||
		!repo ||
		(kind !== 'blob' && kind !== 'raw') ||
		path.length < 2 ||
		path.includes('')
	) {
		throw new Error('Link a file (a /blob/ or /raw/ URL), not a repo page');
	}
	return isRaw ? url.toString() : `https://${RAW_HOST}/${owner}/${repo}/${path.join('/')}`;
}

/** Read the `url` param from a query string, or null when absent. */
export function getUrlParam(search: string): string | null {
	return new URLSearchParams(search).get(PARAM) || null;
}

/**
 * Read the remote-content param from a URL's query string, fetch it, and return
 * the markdown. Returns null when the param is absent. Throws when the param is
 * present but the URL is disallowed or the fetch fails (bad status, CORS, network).
 */
export async function readUrlParam(search: string): Promise<string | null> {
	const raw = getUrlParam(search);
	if (!raw) return null;
	const url = validateRemoteUrl(raw);
	const res = await fetch(url, { redirect: 'follow' });
	if (!res.ok) throw new Error(`Fetch failed (${res.status})`);
	return await res.text();
}
