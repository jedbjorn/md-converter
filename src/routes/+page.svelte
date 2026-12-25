<script lang="ts">
	import { beforeNavigate, goto } from '$app/navigation';
	import { onMount, tick } from 'svelte';
	import { parse } from '#lib/parser/index.ts';
	import { DocLayout, DeckLayout } from '#lib/renderer/index.ts';
	import baseCss from '#lib/renderer/base.css?raw';
	import deckCss from '#lib/renderer/deck.css?raw';
	import printCss from '#lib/renderer/print.css?raw';
	import { isLayoutId, DEFAULT_LAYOUT, type LayoutId } from '#lib/layout/index.ts';
	import demoSource from '#lib/fixtures/demo.md?raw';
	import skillSource from '../../docs/spec/themed-markdown.skill.md?raw';
	import { fontStylesheets, themes, isThemeId, type ThemeId } from '#lib/themes/index.ts';
	import {
		isThemeMode,
		type ThemeColors,
		type ThemeMode,
		type ThemeTypography
	} from '#lib/themes/types.ts';
	import MarkdownEditor from '#lib/editor/MarkdownEditor.svelte';
	import { StyleSidebar } from '#lib/sidebar/index.ts';
	import { renderMermaidAll } from '#lib/renderer/mermaid.ts';
	import { readInlineParam, encodeInline } from '#lib/inline/index.ts';
	import { readUrlParam, getUrlParam, validateRemoteUrl } from '#lib/remote/index.ts';
	import { rewriteRelativeLinks } from '#lib/remote/links.ts';
	import {
		exportConfig,
		parseConfig,
		downloadFile,
		pickFile,
		exportHtml,
		type SavedConfig
	} from '#lib/export/index.ts';

	const STORAGE_KEY = 'md-converter-config-v1';
	// Query param that carries a built-in theme id, so a shared link reproduces
	// the sharer's style. Only built-in themes ride along — custom overrides don't.
	const THEME_PARAM = 't';
	// Layout (doc | deck) rides in the URL like theme — see `?l=` handling below.
	const LAYOUT_PARAM = 'l';
	// Light or dark, written only when it is not the theme's native mode.
	const MODE_PARAM = 'm';

	const demo = parse(demoSource);
	let ir = $state.raw(demo);
	let activeSlug = $state(demo.tabs[0].slug);
	let layout = $state<LayoutId>(DEFAULT_LAYOUT);
	const activeSlide = $derived(ir.tabs.findIndex((tab) => tab.slug === activeSlug));
	function selectSlide(index: number) {
		activeSlug = ir.tabs[index].slug;
	}

	// Share-link state. `currentSource` is the raw markdown of whatever is loaded;
	// `sourceUrl` is the original `?url=` value when the doc came from GitHub (so
	// Copy link can hand back the tidy `?url=` form rather than re-embedding it).
	let currentSource = $state(demoSource);
	let originalSource = $state(demoSource);
	let savedSource = $state(demoSource);
	let draft = $state(demoSource);
	let editorOpen = $state(false);
	let originalUrl = $state<string | null>(null);
	let linkBase: string | null = null;
	const sourceUrl = $derived(currentSource === originalSource ? originalUrl : null);
	const filename = $derived(
		ir.title
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-|-$/g, '') || 'document'
	);
	const unsaved = $derived(draft !== savedSource);
	let rememberStyle = $state(false);
	let sourceLoadComplete = $state(false);

	let activeTheme = $state<ThemeId>('editorial');
	let mode = $state<ThemeMode>(themes.editorial.tokens.mode);
	const nativeMode = $derived(themes[activeTheme].tokens.mode);
	// Each mode keeps its own custom colors, stored for the native palette and the other one.
	let colorOverrides = $state<Partial<Record<keyof ThemeColors, string>>>({});
	let alternateColorOverrides = $state<Partial<Record<keyof ThemeColors, string>>>({});
	const modeColors = $derived(mode === nativeMode ? colorOverrides : alternateColorOverrides);
	function setModeColors(colors: Partial<Record<keyof ThemeColors, string>>) {
		if (mode === nativeMode) colorOverrides = colors;
		else alternateColorOverrides = colors;
	}
	let fontOverrides = $state<Partial<Record<keyof ThemeTypography, string>>>({});
	let sidebarOpen = $state(false);
	let toast = $state<string | null>(null);

	// Keep both layouts on one section, including when opening a shared link.
	beforeNavigate((navigation) => {
		if (!unsaved || navigation.shallow) return;
		if (navigation.willUnload || !confirm('Leave without downloading your Markdown edits?')) {
			navigation.cancel();
		}
	});

	function activateHash() {
		// A second inline link can target the same page with only a new fragment.
		if (window.location.hash.startsWith('#c=')) {
			window.location.reload();
			return;
		}
		let slug;
		try {
			slug = decodeURIComponent(window.location.hash.slice(1));
		} catch {
			return;
		}
		if (ir.tabs.some((tab) => tab.slug === slug)) activeSlug = slug;
	}

	function applyConfig(config: SavedConfig) {
		activeTheme = config.theme;
		mode = config.mode ?? themes[config.theme].tokens.mode;
		colorOverrides = config.colorOverrides;
		alternateColorOverrides = config.alternateColorOverrides ?? {};
		fontOverrides = config.fontOverrides;
	}

	function currentConfig() {
		return exportConfig(activeTheme, colorOverrides, fontOverrides, mode, alternateColorOverrides);
	}

	function restoreConfig() {
		try {
			const stored = localStorage.getItem(STORAGE_KEY);
			if (!stored) return;
			const result = parseConfig(stored);
			if (!result.ok) return;
			rememberStyle = true;
			applyConfig(result.config);
		} catch {
			// Some browsers throw even on access to localStorage.
		}
	}

	// Opening a shared view should not overwrite the reader's saved preferences.
	let initialStyle: string | undefined;
	let uploaded = false;
	onMount(() => {
		restoreConfig();
		const search = window.location.search;
		const params = new URLSearchParams(search);
		const fragment = new URLSearchParams(location.hash.slice(1));
		const inlineFragment = location.hash.startsWith('#c=');
		const theme = params.get(THEME_PARAM);
		if (
			isThemeId(theme) &&
			(theme !== activeTheme || inlineFragment || params.has('c') || params.has('url'))
		) {
			setTheme(theme);
		}
		if (isThemeId(theme)) mode = themes[theme].tokens.mode;
		const linkMode = params.get(MODE_PARAM);
		if (isThemeMode(linkMode)) mode = linkMode;
		const view = params.get(LAYOUT_PARAM);
		if (isLayoutId(view)) layout = view;

		initialStyle = currentConfig();
		let disposed = false;
		async function loadDocument() {
			try {
				const inline = await readInlineParam(inlineFragment ? fragment.toString() : search);
				const markdown = inline ?? (await readUrlParam(search));
				if (markdown === null || uploaded || disposed) return;
				const src = inline === null ? getUrlParam(search) : null;
				loadSource(markdown, src, inlineFragment ? fragment.get('base') : src);
				showToast(sizeWarning(ir) ?? (src ? 'Loaded from GitHub' : 'Loaded from link'));
			} catch {
				if (!uploaded && !disposed) showToast('Could not load the document from this link');
			} finally {
				if (!uploaded && !disposed) {
					if (inlineFragment) {
						const section = fragment.get('section');
						if (section && ir.tabs.some((tab) => tab.slug === section)) activeSlug = section;
					} else activateHash();
					sourceLoadComplete = true;
				}
			}
		}
		void loadDocument();
		window.addEventListener('hashchange', activateHash);
		return () => {
			disposed = true;
			window.removeEventListener('hashchange', activateHash);
		};
	});

	function setViewParams(url: URL) {
		url.searchParams.set(THEME_PARAM, activeTheme);
		if (mode === nativeMode) url.searchParams.delete(MODE_PARAM);
		else url.searchParams.set(MODE_PARAM, mode);
		if (layout === DEFAULT_LAYOUT) url.searchParams.delete(LAYOUT_PARAM);
		else url.searchParams.set(LAYOUT_PARAM, layout);
		url.hash = activeSlug;
	}

	// Wait for deep links before writing the fragment. Preserve live GitHub
	// links, and remove the bulky inline payload after reading it.
	$effect(() => {
		if (!sourceLoadComplete) return;
		const url = new URL(window.location.href);
		url.searchParams.delete('c');
		if (sourceUrl) url.searchParams.set('url', sourceUrl);
		else url.searchParams.delete('url');
		setViewParams(url);
		if (url.href !== window.location.href) void goto(url, { shallow: true, replace: true });
	});

	function toggleRemember(enabled: boolean) {
		try {
			if (enabled) localStorage.setItem(STORAGE_KEY, currentConfig());
			else localStorage.removeItem(STORAGE_KEY);
			rememberStyle = enabled;
		} catch {
			showToast('Could not update browser storage');
		}
	}

	$effect(() => {
		if (!rememberStyle) return;
		try {
			const nextStyle = currentConfig();
			if (nextStyle === initialStyle) return;
			initialStyle = undefined;
			localStorage.setItem(STORAGE_KEY, nextStyle);
		} catch {
			// Keep rendering when browser storage is disabled or full.
		}
	});

	$effect(() => {
		document.documentElement.dataset.mode = mode;
	});

	$effect(() => {
		const style = document.documentElement.style;
		const values = { ...modeColors, ...fontOverrides };
		for (const [key, value] of Object.entries(values)) style.setProperty(`--${key}`, value);
		return () => {
			for (const key of Object.keys(values)) style.removeProperty(`--${key}`);
		};
	});

	// Hidden sections need another measurement when they become visible.
	let diagramsReady = Promise.resolve();
	$effect(() => {
		if (!sourceLoadComplete) return;
		void ir;
		void activeSlug;
		void layout;
		void editorOpen;
		void fontOverrides;
		const colors = { ...themes[activeTheme].tokens.palettes[mode], ...modeColors };
		diagramsReady = renderMermaidAll(colors, colors.text, mode);
	});

	function setTheme(id: ThemeId) {
		activeTheme = id;
		resetOverrides();
	}

	function resetOverrides() {
		colorOverrides = {};
		alternateColorOverrides = {};
		fontOverrides = {};
	}

	function showToast(msg: string) {
		toast = msg;
		setTimeout(() => {
			if (toast === msg) toast = null;
		}, 2200);
	}

	function handleExportConfig(name: string) {
		const json = currentConfig();
		const slug =
			name
				.trim()
				.replace(/[^\p{L}\p{N}_-]+/gu, '-')
				.replace(/^-|-$/g, '') || activeTheme;
		downloadFile(`md-converter-${slug}.config.json`, json, 'application/json');
		showToast('Config downloaded');
	}

	async function handleImportConfig() {
		const text = await pickFile('application/json,.json');
		if (!text) return;
		const result = parseConfig(text);
		if (!result.ok) {
			showToast(`Import failed: ${result.error}`);
			return;
		}
		applyConfig(result.config);
		showToast('Config imported');
	}

	function handleDownloadSkill() {
		downloadFile('themed-markdown.skill.md', skillSource, 'text/markdown');
		showToast('Skill downloaded');
	}

	function sizeWarning(parsed: typeof ir): string | null {
		const tabs = parsed.tabs.length;
		let mermaid = 0;
		for (const tab of parsed.tabs) {
			for (const tok of tab.tokens) if (tok.type === 'mermaid_block') mermaid++;
		}
		const flags: string[] = [];
		if (tabs >= 25) flags.push(`${tabs} sections`);
		if (mermaid >= 15) flags.push(`${mermaid} diagrams`);
		if (flags.length === 0) return null;
		return `Loaded — large doc (${flags.join(', ')}). Tab switches and theme changes may lag.`;
	}

	function loadSource(text: string, remote: string | null, base: string | null) {
		const parsed = parse(text);
		if (base) {
			// A shared copy needs only a public file path to resolve relative media.
			const url = new URL(validateRemoteUrl(base));
			base = url.origin + url.pathname;
			rewriteRelativeLinks(parsed, base);
		}
		ir = parsed;
		activeSlug = parsed.tabs[0].slug;
		originalSource = currentSource = savedSource = draft = text;
		originalUrl = remote;
		linkBase = base;
	}

	function applyEdit(text: string, line: number) {
		const parsed = parse(text);
		// A GitHub edit is a local copy. Resolve relative media against the
		// original repository, but never share the unedited URL for this draft.
		if (linkBase) rewriteRelativeLinks(parsed, linkBase);
		const section = parsed.tabs.findLast((tab) => (tab.sourceLine ?? 0) <= line);
		activeSlug = section?.slug ?? parsed.tabs[0].slug;
		ir = parsed;
		currentSource = text;
	}

	async function closeEditor() {
		editorOpen = false;
		await tick();
		document.querySelector<HTMLButtonElement>('.edit-toggle')?.focus({ preventScroll: true });
	}

	async function handleUploadMd() {
		const text = await pickFile('text/markdown,.md,.markdown');
		if (!text) return;
		if (unsaved && !confirm('Replace your current Markdown without downloading the edits?')) return;
		try {
			loadSource(text, null, null);
			uploaded = true;
			sourceLoadComplete = true;
			showToast(sizeWarning(ir) ?? 'Markdown loaded');
		} catch (err) {
			showToast(`Parse failed: ${(err as Error).message}`);
		}
	}

	// Inline documents live in the fragment so their content stays out of
	// HTTP request URLs. Older ?c= links still load via readInlineParam.
	async function handleCopyShareLink() {
		try {
			const url = new URL(window.location.pathname, window.location.origin);
			setViewParams(url);
			if (sourceUrl) url.searchParams.set('url', sourceUrl);
			else {
				const fragment = new URLSearchParams({
					c: await encodeInline(currentSource),
					section: activeSlug
				});
				if (linkBase) fragment.set('base', linkBase);
				url.hash = fragment.toString();
			}
			if (url.href.length > 16000) {
				showToast(
					'Doc too large for a copy link. Host it on public GitHub and share a GitHub link.'
				);
				return;
			}
			await navigator.clipboard.writeText(url.href);
			showToast('Share link copied');
		} catch {
			showToast('Could not copy the link');
		}
	}

	async function waitForDiagrams() {
		await tick();
		let pending;
		do {
			pending = diagramsReady;
			await pending;
		} while (pending !== diagramsReady);
	}

	async function handlePrint() {
		sidebarOpen = false;
		await waitForDiagrams();
		await document.fonts.ready;
		window.print();
	}

	async function handleExportHtml() {
		await waitForDiagrams();
		const root = document.querySelector(layout === 'deck' ? '.deck-root' : '.layout');
		if (!root) {
			showToast('Nothing to export');
			return;
		}
		const html = exportHtml({
			title: ir.title,
			themeId: activeTheme,
			mode,
			colorOverrides: modeColors,
			fontOverrides,
			layoutHtml: root.outerHTML,
			layout
		});
		downloadFile(`${filename}.html`, html, 'text/html');
		showToast('HTML exported');
	}

	const SITE_TITLE = 'Markdown to HTML, slides and PDF converter | md-converter';
	const SITE_DESCRIPTION =
		'Convert Markdown into a styled document or slide deck in your browser. Choose a theme, edit text, add diagrams and export HTML or PDF for free. No account needed.';
	const SITE_JSON_LD =
		'{"@context":"https://schema.org","@type":"SoftwareApplication","@id":"https://md-converter.designs-os.com/#app","name":"md-converter","url":"https://md-converter.designs-os.com/","description":"A free, open-source Markdown converter for documents and slide decks with diagrams, HTML export and print to PDF.","applicationCategory":"DeveloperApplication","operatingSystem":"Web browser","license":"https://opensource.org/licenses/MIT","isAccessibleForFree":true,"offers":{"@type":"Offer","price":"0","priceCurrency":"USD"},"screenshot":"https://md-converter.designs-os.com/og-image.png","sameAs":"https://github.com/jedbjorn/md-converter","publisher":{"@type":"Organization","@id":"https://designs-os.com/#org","name":"Designs/OS","url":"https://designs-os.com/"}}';
</script>

<svelte:head>
	<!-- Only bundled stylesheets are inserted here. User values use setProperty. -->
	{@html `<style>@media screen { ${baseCss}\n${deckCss} }</style>`}
	{@html `<style id="md-theme">${themes[activeTheme].css[mode]}</style>`}
	{@html `<style>${printCss}</style>`}
	{#each fontStylesheets as href (href)}
		{#if sidebarOpen || themes[activeTheme].tokens.fontsHref === href || Object.keys(fontOverrides).length}
			<link rel="stylesheet" {href} />
		{/if}
	{/each}
	<!-- The demo is what search engines see, so it carries the app's own title;
	     a loaded document shows its title instead. -->
	<title>{currentSource === demoSource ? SITE_TITLE : `${ir.title} · md-converter`}</title>
	<meta name="description" content={SITE_DESCRIPTION} />
	<meta name="robots" content="index, follow, max-image-preview:large" />
	<link rel="canonical" href="https://md-converter.designs-os.com/" />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="md-converter" />
	<meta property="og:title" content={SITE_TITLE} />
	<meta property="og:description" content={SITE_DESCRIPTION} />
	<meta property="og:url" content="https://md-converter.designs-os.com/" />
	<meta property="og:image" content="https://md-converter.designs-os.com/og-image.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta
		property="og:image:alt"
		content="md-converter showing a Markdown document rendered in the dossier theme"
	/>
	<meta name="twitter:card" content="summary_large_image" />
	{@html `<script type="application/ld+json">${SITE_JSON_LD}</` + `script>`}
</svelte:head>

<div class="workspace">
	{#if editorOpen}
		<MarkdownEditor
			source={currentSource}
			sectionLine={ir.tabs[activeSlide]?.sourceLine ?? 0}
			{filename}
			apply={applyEdit}
			onClose={closeEditor}
			onDraft={(text) => (draft = text)}
			onDownload={(text) => {
				savedSource = text;
				showToast('Markdown downloaded');
			}}
		/>
	{/if}
	<!-- A local link to another GitHub document needs a fresh source load. -->
	<div
		data-sveltekit-reload
		class="preview"
		class:styling={sidebarOpen}
		class:split={editorOpen}
		class:presenting={layout === 'deck'}
	>
		{#if layout === 'deck'}
			<DeckLayout {ir} bind:active={() => activeSlide, selectSlide} />
		{:else}
			<DocLayout {ir} bind:activeSlug />
		{/if}
	</div>
</div>

<StyleSidebar
	{editorOpen}
	{sourceLoadComplete}
	{rememberStyle}
	onRemember={toggleRemember}
	onEdit={() => (editorOpen = true)}
	onPrint={handlePrint}
	bind:themeId={activeTheme}
	{mode}
	onModeToggle={() => (mode = mode === 'dark' ? 'light' : 'dark')}
	bind:layout
	onLayoutChange={(l) => (layout = l)}
	bind:colorOverrides={() => modeColors, setModeColors}
	bind:fontOverrides
	bind:open={sidebarOpen}
	onThemeChange={setTheme}
	onClose={() => (sidebarOpen = false)}
	onReset={resetOverrides}
	onExportConfig={handleExportConfig}
	onImportConfig={handleImportConfig}
	onExportHtml={handleExportHtml}
	onDownloadGuide={handleDownloadSkill}
	onUploadMd={handleUploadMd}
	onDownloadSample={() => downloadFile('starter.md', demoSource, 'text/markdown')}
	remote={!!sourceUrl}
	onCopyShareLink={handleCopyShareLink}
/>

{#if toast}
	<div class="toast" role="status">{toast}</div>
{/if}

<style>
	@media screen and (min-width: 1200px) {
		.styling {
			margin-right: 360px;
		}
	}
	@media screen and (max-width: 900px) {
		.preview :global(.layout > .sidebar .brand) {
			padding-right: 10.5rem;
			min-height: 3.5rem;
			overflow-wrap: anywhere;
		}
		.preview :global(.deck .deck-brand) {
			align-self: flex-start;
			text-align: left;
			max-width: calc(100% - 10rem);
			overflow-wrap: anywhere;
		}
	}
	@media screen {
		.workspace {
			--editor-width: clamp(380px, 36vw, 600px);
			--editor-height: 48dvh;
		}
		.split {
			margin-left: var(--editor-width);
		}
		.split.presenting {
			position: relative;
			height: 100dvh;
			overflow: hidden;
			/* Contain fixed deck controls and slides in the preview pane. */
			transform: translateZ(0);
		}
		.split :global(.deck .deck-brand) {
			align-self: center;
			text-align: center;
			max-width: 100%;
		}
		.split :global(.sidebar > .md-graphics) {
			display: none;
		}
		.split :global(.tab-panel > .md-graphics) {
			display: flex;
			margin: 0 auto 1.4rem;
			max-width: 32rem;
		}
		.split :global(.layout.layout) {
			display: flex;
			flex-direction: column;
		}
		.split :global(.layout > .sidebar) {
			position: sticky;
			top: 0;
			z-index: 10;
			height: auto;
			overflow: visible;
			padding: 0;
			border-right: 0;
			border-bottom: 1px solid var(--rule-soft);
		}
		.split :global(.layout > .sidebar .brand) {
			padding: 0.85rem 1.25rem;
			min-height: 0;
			margin: 0;
		}
		.split :global(.brand-name) {
			font-size: 1.35rem;
		}
		.split :global(.brand-name::before) {
			display: none;
		}
		.split :global(.layout > .sidebar .tab-nav) {
			display: flex;
			overflow-x: auto;
			margin: 0;
		}
		.split :global(.layout > .sidebar .tab-nav li) {
			flex-shrink: 0;
			margin: 0;
		}
		.split :global(.layout > .sidebar .tab-nav button) {
			white-space: nowrap;
			padding: 0.75rem 1.1rem;
		}
		.split :global(.layout .main) {
			padding: 2rem clamp(1.25rem, 3vw, 3rem);
		}
		.split :global(.doc-tab-heading) {
			font-size: clamp(2rem, 4vw, 3.2rem);
		}
	}
	@media screen and (max-width: 760px) {
		.preview:not(.split) :global(.deck .deck-head) {
			justify-content: flex-start;
			padding-top: 1.15rem;
			gap: 1.45rem;
		}
		.preview:not(.split) :global(.deck .deck-brand) {
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
			margin: 0;
		}
		.split,
		.split.presenting {
			margin-left: 0;
			height: calc(100dvh - var(--editor-height));
			overflow: auto;
		}
		.split :global(.layout.layout) {
			min-height: 100%;
		}
		.split :global(.layout .main) {
			padding-top: 1.1rem;
		}
		.split :global(.layout > .sidebar .brand) {
			display: none;
		}
		.split :global(.deck .deck-brand) {
			display: none;
		}
		.preview :global(.deck .deck-head:has(.md-graphics)) {
			gap: 0;
		}
		.split :global(.deck .slide:has(.md-graphics)) {
			--deck-title-h: 6rem;
		}
		.split :global(.deck .md-graphics picture img) {
			max-height: 2.4rem;
		}
		.split :global(.deck .slide) {
			--deck-title-h: 4.5rem;
		}
		.split :global(.deck .deck-heading) {
			margin: 0;
		}
	}
	.toast {
		position: fixed;
		bottom: calc(1.5rem + env(safe-area-inset-bottom, 0px));
		left: 50%;
		transform: translateX(-50%);
		background: rgba(20, 20, 25, 0.92);
		color: #fff;
		padding: 0.6rem 1.2rem;
		border-radius: 4px;
		z-index: 300;
		max-width: min(90vw, 36rem);
		width: max-content;
		overflow-wrap: anywhere;
		pointer-events: none;
		font:
			500 13px ui-sans-serif,
			system-ui,
			sans-serif;
		box-shadow: 0 4px 18px rgba(0, 0, 0, 0.3);
	}
</style>
