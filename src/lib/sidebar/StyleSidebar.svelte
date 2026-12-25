<script lang="ts">
	import ContrastCheck from './ContrastCheck.svelte';
	import { tick } from 'svelte';
	import { isHexColor, isFontStack } from '../export/json-config';
	import { themes, themeIds, type ThemeId } from '../themes';
	import type { ThemeColors, ThemeMode, ThemeTypography } from '../themes/types';
	import { layouts, type LayoutId } from '../layout';
	import { FONT_OPTIONS, GROUP_LABELS, type FontOption } from './fonts';

	type ColorKey = keyof ThemeColors;
	type FontKey = keyof ThemeTypography;

	interface Props {
		themeId: ThemeId;
		mode: ThemeMode;
		layout: LayoutId;
		colorOverrides: Partial<Record<ColorKey, string>>;
		fontOverrides: Partial<Record<FontKey, string>>;
		open: boolean;
		onThemeChange: (id: ThemeId) => void;
		onModeToggle: () => void;
		onLayoutChange: (id: LayoutId) => void;
		onClose: () => void;
		onReset: () => void;
		editorOpen: boolean;
		sourceLoadComplete: boolean;
		rememberStyle: boolean;
		onEdit: () => void;
		onPrint: () => void;
		onRemember: (enabled: boolean) => void;
		onExportConfig: (name: string) => void;
		onImportConfig: () => Promise<void>;
		onExportHtml: () => void;
		onDownloadGuide: () => void;
		onUploadMd: () => void;
		onDownloadSample: () => void;
		remote: boolean;
		onCopyShareLink: () => void;
	}

	let {
		themeId = $bindable(),
		mode,
		layout = $bindable(),
		colorOverrides = $bindable(),
		fontOverrides = $bindable(),
		open = $bindable(),
		onThemeChange,
		onModeToggle,
		onLayoutChange,
		onClose,
		onReset,
		editorOpen,
		sourceLoadComplete,
		rememberStyle,
		onEdit,
		onPrint,
		onRemember,
		onExportConfig,
		onImportConfig,
		onExportHtml,
		onDownloadGuide,
		onUploadMd,
		onDownloadSample,
		remote,
		onCopyShareLink
	}: Props = $props();

	const COLOR_FIELDS: { key: ColorKey; label: string }[] = [
		{ key: 'bg', label: 'Background' },
		{ key: 'bg-2', label: 'Background alt' },
		{ key: 'bg-3', label: 'Background elev' },
		{ key: 'text', label: 'Text' },
		{ key: 'text-soft', label: 'Text soft' },
		{ key: 'rule', label: 'Rule' },
		{ key: 'rule-soft', label: 'Rule soft' },
		{ key: 'accent', label: 'Accent' },
		{ key: 'class1', label: 'Class 1' },
		{ key: 'class2', label: 'Class 2' },
		{ key: 'class3', label: 'Class 3' },
		{ key: 'class4', label: 'Class 4' }
	];

	const FONT_FIELDS: { key: FontKey; label: string }[] = [
		{ key: 'font-display', label: 'Display font' },
		{ key: 'font-body', label: 'Body font' },
		{ key: 'font-mono', label: 'Monospace font' }
	];

	const activeTokens = $derived(themes[themeId].tokens);
	const activeColors = $derived(activeTokens.palettes[mode]);

	// Resolved value per token: override if set, else theme default
	function colorOf(key: ColorKey): string {
		return colorOverrides[key] ?? activeColors[key];
	}

	function fontOf(key: FontKey): string {
		return fontOverrides[key] ?? activeTokens.typography[key];
	}

	function setColor(key: ColorKey, value: string) {
		if (isHexColor(value)) colorOverrides = { ...colorOverrides, [key]: value };
	}

	function setFont(key: FontKey, value: string) {
		if (isFontStack(value)) fontOverrides = { ...fontOverrides, [key]: value };
	}

	function clearColor(key: ColorKey) {
		const { [key]: _drop, ...rest } = colorOverrides;
		colorOverrides = rest;
	}

	function clearFont(key: FontKey) {
		customFields[key] = false;
		const { [key]: _drop, ...rest } = fontOverrides;
		fontOverrides = rest;
	}

	// The native color input only accepts opaque six-digit colors.
	function pickerColor(value: string) {
		if (value.length < 6) return '#' + [...value.slice(1, 4)].map((ch) => ch + ch).join('');
		return value.slice(0, 7);
	}

	let customFields = $state<Partial<Record<FontKey, boolean>>>({});
	function fontSelection(key: FontKey) {
		if (customFields[key]) return '__custom';
		const override = fontOverrides[key];
		if (override === undefined) return '__default';
		return FONT_OPTIONS.some((opt) => opt.value === override) ? override : '__custom';
	}

	function selectChange(key: FontKey, value: string) {
		customFields[key] = value === '__custom';
		if (value === '__default') clearFont(key);
		else if (value !== '__custom') setFont(key, value);
	}

	// Mount controls on first use to avoid hydrating hidden native pickers.
	let initialized = $state(false);
	let configName = $state('');
	let toggle: HTMLButtonElement;
	let closeButton = $state<HTMLButtonElement>();
	async function openPanel() {
		initialized = true;
		open = true;
		await tick();
		closeButton?.focus({ preventScroll: true });
	}
	async function closePanel() {
		onClose();
		await tick();
		toggle.focus({ preventScroll: true });
	}
	// Group font options for the <optgroup> structure
	const groupedFonts = (() => {
		const groups: Record<string, FontOption[]> = {};
		for (const opt of FONT_OPTIONS) {
			(groups[opt.group] ||= []).push(opt);
		}
		return groups;
	})();
</script>

<svelte:window
	onkeydown={(e) => {
		if (open && e.key === 'Escape') void closePanel();
	}}
/>
{#snippet modeToggle(className: string)}
	<button
		class={className}
		aria-label="Dark mode"
		aria-pressed={mode === 'dark'}
		title={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
		onclick={onModeToggle}
	>
		<svg
			width="16"
			height="16"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			{#if mode === 'dark'}
				<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
			{:else}
				<circle cx="12" cy="12" r="4" />
				<path
					d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"
				/>
			{/if}
		</svg>
	</button>
{/snippet}

<div class="ss-bar">
	{#if !open && !editorOpen}
		{@render modeToggle('ss-toggle ss-mode')}
		<button class="ss-toggle edit-toggle" onclick={onEdit} disabled={!sourceLoadComplete}
			>Edit</button
		>
	{/if}
	<button
		class="ss-toggle"
		bind:this={toggle}
		aria-expanded={open}
		aria-controls="style-panel"
		class:ss-toggle--hidden={open || editorOpen}
		onclick={openPanel}
	>
		Style
	</button>
</div>

{#if open}
	<!-- Phone-only scrim (display:none on desktop, where the page stays
	     interactive for live style preview). Tap = close, replacing Esc. -->
	<button class="ss-scrim" aria-label="Close style panel" onclick={closePanel}></button>
{/if}

<aside
	id="style-panel"
	inert={!open}
	class="ss-panel"
	aria-label="Style"
	class:ss-panel--open={open}
	aria-hidden={!open}
>
	{#if initialized}
		<header class="ss-header">
			<h2>Style</h2>
			{@render modeToggle('ss-close ss-mode')}
			<button
				bind:this={closeButton}
				class="ss-close"
				onclick={closePanel}
				aria-label="Close style panel">×</button
			>
		</header>

		<div class="ss-actions">
			<div class="ss-btn-row">
				<button class="ss-btn ss-btn--primary ss-btn--half" onclick={onUploadMd}
					>Upload markdown</button
				>
				<button class="ss-btn ss-btn--half" onclick={onDownloadSample}
					>Download starter Markdown</button
				>
			</div>
			<div class="ss-btn-row">
				<button class="ss-btn ss-btn--half" disabled={!sourceLoadComplete} onclick={onCopyShareLink}
					>Copy share link</button
				>
				<button class="ss-btn ss-btn--half" disabled={!sourceLoadComplete} onclick={onExportHtml}
					>Export HTML</button
				>
			</div>
			<button class="ss-btn" onclick={onPrint} disabled={!sourceLoadComplete}>Print / PDF</button>
			<div class="ss-hint">
				{remote
					? 'Links open the live GitHub file.'
					: 'Share links contain the full document. Anyone with the link can read it.'}
			</div>
		</div>

		<section class="ss-section">
			<h3>Layout</h3>
			<div class="ss-layout">
				{#each layouts as opt (opt.id)}
					<button
						class="ss-layout-btn"
						aria-pressed={layout === opt.id}
						class:ss-layout-btn--active={layout === opt.id}
						onclick={() => onLayoutChange(opt.id)}
					>
						{opt.label}
					</button>
				{/each}
			</div>
		</section>

		<section class="ss-section">
			<h3>Theme</h3>
			<div class="ss-themes">
				{#each themeIds as id (id)}
					{@const theme = themes[id]}
					{@const palette = theme.tokens.palettes[mode]}
					<button
						class="ss-theme"
						aria-pressed={themeId === id}
						onclick={() => {
							customFields = {};
							onThemeChange(id);
						}}
					>
						<span
							class="ss-theme-swatch"
							aria-hidden="true"
							style:background={palette.bg}
							style:color={palette.text}
							style:font-family={theme.tokens.typography['font-display']}>Aa</span
						>
						<span class="ss-theme-label"
							>{theme.label}
							<span class="ss-inks" aria-hidden="true">
								{#each [palette.class1, palette.class2, palette.class3, palette.class4] as ink}
									<span style:background={ink}></span>
								{/each}
							</span>
						</span>
					</button>
				{/each}
			</div>
		</section>

		<section class="ss-section">
			<h3>Colors</h3>
			<ContrastCheck colors={{ ...activeColors, ...colorOverrides }} />
			<div class="ss-fields">
				{#each COLOR_FIELDS as field (field.key)}
					{@const overridden = colorOverrides[field.key] !== undefined}
					<div class="ss-row">
						<label class="ss-label" for="ss-color-{field.key}">{field.label}</label>
						<div class="ss-input-group">
							<input
								id="ss-color-{field.key}"
								type="color"
								value={pickerColor(colorOf(field.key))}
								oninput={(e) => setColor(field.key, e.currentTarget.value)}
							/>
							<input
								type="text"
								class="ss-hex"
								aria-label="{field.label} hex"
								maxlength="9"
								onblur={(e) => (e.currentTarget.value = colorOf(field.key))}
								value={colorOf(field.key)}
								oninput={(e) => setColor(field.key, e.currentTarget.value)}
							/>
							<button
								class="ss-reset"
								class:ss-reset--shown={overridden}
								onclick={() => clearColor(field.key)}
								aria-label="Reset {field.label}"
								title="Reset to theme default">↻</button
							>
						</div>
					</div>
				{/each}
			</div>
		</section>

		<section class="ss-section">
			<h3>Typography</h3>
			<div class="ss-fields">
				{#each FONT_FIELDS as field (field.key)}
					{@const overridden = fontOverrides[field.key] !== undefined}
					{@const selection = fontSelection(field.key)}
					<div class="ss-row ss-row--stack">
						<label class="ss-label" for="ss-font-{field.key}">{field.label}</label>
						<div class="ss-input-group">
							<select
								id="ss-font-{field.key}"
								value={selection}
								onchange={(e) => selectChange(field.key, e.currentTarget.value)}
							>
								<option value="__default"
									>{activeTokens.typography[field.key].split(',')[0].replaceAll("'", '')} (theme)</option
								>
								{#each Object.entries(groupedFonts) as [group, opts] (group)}
									<optgroup label={GROUP_LABELS[group as FontOption['group']]}>
										{#each opts as opt (opt.value)}
											<option value={opt.value}>{opt.label}</option>
										{/each}
									</optgroup>
								{/each}
								<option value="__custom">Custom…</option>
							</select>
							<button
								class="ss-reset"
								class:ss-reset--shown={overridden}
								onclick={() => clearFont(field.key)}
								aria-label="Reset {field.label}"
								title="Reset to theme default">↻</button
							>
						</div>
						{#if selection === '__custom'}
							<input
								type="text"
								class="ss-font-custom"
								aria-label="Custom {field.label}"
								onblur={(e) => (e.currentTarget.value = fontOf(field.key))}
								value={fontOf(field.key)}
								placeholder="e.g. 'My Font', serif"
								oninput={(e) => setFont(field.key, e.currentTarget.value)}
							/>
						{/if}
					</div>
				{/each}
			</div>
		</section>

		<footer class="ss-footer">
			<button
				class="ss-btn ss-btn--ghost"
				onclick={() => {
					customFields = {};
					onReset();
				}}>Reset overrides</button
			>
			<label class="ss-remember">
				<input
					type="checkbox"
					checked={rememberStyle}
					onchange={(e) => {
						onRemember(e.currentTarget.checked);
						e.currentTarget.checked = rememberStyle;
					}}
				/>
				Remember this style on this device
			</label>
			<label for="config-name" class="ss-label">Theme file name</label>
			<input
				id="config-name"
				class="ss-font-custom"
				bind:value={configName}
				placeholder={themeId}
				autocomplete="off"
				maxlength="64"
			/>
			<div class="ss-hint">
				Export colors and fonts to a JSON file. Import it whenever you want to reuse this style.
			</div>
			<div class="ss-btn-row">
				<button class="ss-btn ss-btn--half" onclick={() => onExportConfig(configName)}
					>Export config</button
				>
				<button
					class="ss-btn ss-btn--half"
					onclick={async () => {
						await onImportConfig();
						customFields = {};
					}}>Import config</button
				>
			</div>
			<button class="ss-btn ss-btn--ghost" onclick={onDownloadGuide}>Download Skill for AI</button>
			<nav class="ss-legal" aria-label="Legal">
				<a href="/privacy">Privacy</a>
				<span aria-hidden="true">·</span>
				<a href="/terms">Terms</a>
				<span aria-hidden="true">·</span>
				<a href="https://designs-os.com/">Designs/OS</a>
			</nav>
		</footer>
	{/if}
</aside>

<style>
	.ss-bar {
		position: fixed;
		top: 1rem;
		right: 1rem;
		z-index: 200;
		display: flex;
		gap: 0.5rem;
	}
	.ss-toggle {
		background: rgba(0, 0, 0, 0.75);
		color: #fff;
		border: 1px solid rgba(255, 255, 255, 0.25);
		padding: 0.5rem 1rem;
		border-radius: 3px;
		cursor: pointer;
		font:
			500 0.8rem ui-sans-serif,
			system-ui,
			sans-serif;
		letter-spacing: 0.05em;
	}
	.ss-mode {
		display: grid;
		place-items: center;
	}
	.ss-toggle.ss-mode {
		padding-inline: 0.6rem;
	}
	.ss-header .ss-mode {
		margin-left: auto;
		padding: 0.25rem 0.6rem;
	}
	.ss-remember {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-block: 0.5rem;
		cursor: pointer;
	}
	.ss-remember input {
		accent-color: #9dc5ff;
	}
	.ss-toggle--hidden {
		display: none;
	}
	.ss-toggle:hover {
		background: rgba(0, 0, 0, 0.9);
	}

	.ss-scrim {
		display: none;
	}

	.ss-panel {
		position: fixed;
		top: 0;
		right: 0;
		width: min(360px, 100vw);
		color-scheme: dark;
		overscroll-behavior: contain;
		scrollbar-color: #676775 transparent;
		max-width: 100vw;
		/* dvh tracks mobile browsers' collapsing URL bar; vh is the fallback. */
		height: 100vh;
		height: 100dvh;
		z-index: 250;
		background: #1a1a1f;
		color: #e8e4d8;
		font:
			400 13px/1.5 ui-sans-serif,
			system-ui,
			sans-serif;
		border-left: 1px solid #303034;

		transform: translateX(100%);
		transition: transform 200ms ease;
		overflow-y: auto;
		display: flex;
		flex-direction: column;
	}
	.ss-panel--open {
		transform: translateX(0);
		box-shadow: -8px 0 24px rgba(0, 0, 0, 0.25);
	}

	.ss-header {
		position: sticky;
		top: 0;
		padding: 1rem 1.25rem;
		background: #1a1a1f;
		border-bottom: 1px solid #303034;
		display: flex;
		align-items: center;
		justify-content: space-between;
		z-index: 1;
	}
	.ss-header h2 {
		margin: 0;
		font-size: 14px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: #b0b0b8;
	}
	.ss-close {
		background: none;
		border: 0;
		color: #8a8a96;
		font-size: 22px;
		line-height: 1;
		cursor: pointer;
		padding: 0 0.25rem;
	}
	.ss-close:hover {
		color: #fff;
	}

	.ss-actions {
		padding: 1rem 1.25rem 1.25rem;
		border-bottom: 1px solid #2a2a30;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.ss-section {
		padding: 1rem 1.25rem 1.25rem;
		border-bottom: 1px solid #2a2a30;
	}
	.ss-section h3 {
		margin: 0 0 0.75rem;
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: #aaaab7;
	}

	.ss-layout {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.5rem;
	}
	.ss-layout-btn {
		background: #232328;
		border: 1px solid #303034;
		border-radius: 3px;
		padding: 0.5rem;
		cursor: pointer;
		color: inherit;
		font:
			500 12px ui-sans-serif,
			system-ui,
			sans-serif;
		letter-spacing: 0.05em;
	}
	.ss-layout-btn:hover {
		background: #2a2a30;
	}
	.ss-layout-btn--active {
		border-color: #9dc5ff;
		background: #2a2a30;
		color: #fff;
	}

	.ss-panel h3::before,
	.ss-panel h3::after,
	.ss-panel a::before,
	.ss-panel a::after {
		content: none;
	}
	.ss-panel h3 {
		font-family: inherit;
		line-height: 1.5;
		padding: 0;
		border: 0;
	}
	.ss-panel a {
		border: 0;
	}
	.ss-hint {
		font-size: 12px;
		color: #b7b7c3;
	}
	.ss-themes {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.5rem;
	}
	.ss-theme {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		background: #232328;
		border: 1px solid #39393e;
		border-radius: 6px;
		padding: 0.45rem;
		cursor: pointer;
		color: inherit;
		font: inherit;
		text-align: left;
	}
	.ss-theme:hover {
		background: #303037;
	}
	.ss-theme[aria-pressed='true'] {
		border-color: #9dc5ff;
		background: #273346;
		box-shadow: inset 0 0 0 1px #9dc5ff;
	}
	.ss-theme-swatch {
		width: 2.45rem;
		height: 2.45rem;
		border-radius: 3px;
		flex-shrink: 0;
		display: grid;
		place-items: center;
		font-size: 1.15rem;
		letter-spacing: -0.05em;
	}
	.ss-theme-label {
		font-size: 12px;
		font-weight: 500;
		overflow-wrap: anywhere;
	}
	.ss-inks {
		display: flex;
		gap: 3px;
		margin-top: 4px;
	}
	.ss-inks span {
		height: 5px;
		width: 12px;
		border-radius: 2px;
	}
	@media (prefers-reduced-motion: reduce) {
		.ss-panel {
			transition: none;
		}
	}
	.ss-fields {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.ss-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.ss-row--stack {
		flex-direction: column;
		align-items: stretch;
		gap: 0.35rem;
	}
	.ss-label {
		flex: 1;
		font-size: 12px;
		color: #b0b0b8;
	}
	.ss-input-group {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		flex-shrink: 0;
	}
	.ss-row--stack .ss-input-group {
		width: 100%;
	}

	input[type='color'] {
		width: 28px;
		height: 24px;
		padding: 0;
		border: 1px solid #303034;
		border-radius: 3px;
		background: #232328;
		cursor: pointer;
	}
	.ss-hex {
		width: 80px;
		font:
			400 11px ui-monospace,
			monospace;
		padding: 0.25rem 0.4rem;
		background: #232328;
		color: inherit;
		border: 1px solid #303034;
		border-radius: 3px;
	}
	select {
		flex: 1;
		min-width: 0;
		font:
			400 12px ui-sans-serif,
			system-ui,
			sans-serif;
		padding: 0.3rem 0.4rem;
		background: #232328;
		color: inherit;
		border: 1px solid #303034;
		border-radius: 3px;
	}
	.ss-font-custom {
		width: 100%;
		font:
			400 12px ui-monospace,
			monospace;
		padding: 0.3rem 0.4rem;
		background: #232328;
		color: inherit;
		border: 1px solid #303034;
		border-radius: 3px;
	}
	.ss-reset {
		visibility: hidden;
		background: none;
		border: 0;
		color: #aaaab7;
		cursor: pointer;
		font-size: 14px;
		padding: 0 0.25rem;
	}
	.ss-reset--shown {
		visibility: visible;
	}
	.ss-reset:hover {
		color: #fff;
	}

	.ss-footer {
		padding: 1rem 1.25rem;
		margin-top: auto;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.ss-btn-row {
		display: flex;
		gap: 0.5rem;
	}
	.ss-btn {
		width: 100%;
		background: #2a2a30;
		color: inherit;
		border: 1px solid #303034;
		padding: 0.5rem;
		border-radius: 3px;
		cursor: pointer;
		font:
			500 12px ui-sans-serif,
			system-ui,
			sans-serif;
		letter-spacing: 0.05em;
	}
	.ss-btn:hover {
		background: #34343a;
	}
	.ss-btn--half {
		flex: 1;
	}
	.ss-btn--ghost {
		background: transparent;
		color: #aaaab7;
	}
	.ss-btn--ghost:hover {
		background: #232328;
		color: #b0b0b8;
	}

	.ss-legal {
		display: flex;
		justify-content: center;
		gap: 0.4rem;
		font:
			11px ui-sans-serif,
			system-ui,
			sans-serif;
		color: #5a5a64;
		padding-top: 0.25rem;
	}
	.ss-legal a {
		color: #aaaab7;
		text-decoration: none;
	}
	.ss-legal a:hover {
		color: #b0b0b8;
		text-decoration: underline;
	}
	.ss-btn--primary {
		background: #3c6096;
		border-color: #436da9;
		color: #fff;
	}
	.ss-btn--primary:hover {
		background: #436da9;
	}

	/* ---- phone ---- */
	@media (max-width: 900px) {
		.ss-bar {
			top: 0.55rem;
			right: 0.65rem;
			gap: 0.35rem;
		}
		.ss-toggle {
			padding-inline: 0.65rem;
		}
	}
	@media (max-width: 760px) {
		/* Tap-outside closes the panel — Esc doesn't exist on touch. */
		.ss-scrim {
			display: block;
			position: fixed;
			inset: 0;
			z-index: 240;
			background: rgba(0, 0, 0, 0.35);
			border: 0;
			padding: 0;
			cursor: pointer;
		}
		/* iOS Safari zooms the page into any focused input under 16px — keep
		   every text-entry control at 16px on phones so focus never zooms. */
		.ss-hex,
		.ss-font-custom,
		select {
			font-size: 16px;
		}
		/* Keep the footer clear of the iPhone home indicator. */
		.ss-footer {
			padding-bottom: calc(1rem + env(safe-area-inset-bottom, 0px));
		}
	}
</style>
