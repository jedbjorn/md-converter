<script lang="ts">
	import { onMount } from 'svelte';
	import { downloadFile } from '../export/json-config';

	interface Props {
		source: string;
		sectionLine: number;
		filename: string;
		apply: (source: string, line: number) => void;
		onClose: () => void;
		onDownload: (text: string) => void;
		onDraft: (text: string) => void;
	}

	let { source, sectionLine, filename, apply, onClose, onDownload, onDraft }: Props = $props();

	// Keep the opening snapshot so Revert still works after a successful live update.
	// svelte-ignore state_referenced_locally
	const original = source;
	let draft = $state(original);
	let field: HTMLTextAreaElement;
	let error = $state('');
	let pending = $state(false);
	let timer: ReturnType<typeof setTimeout>;
	const words = $derived(draft.match(/\S+/g)?.length ?? 0);

	onMount(() => {
		const start = sectionLine
			? field.value.split('\n').slice(0, sectionLine).join('\n').length + 1
			: 0;
		field.focus({ preventScroll: true });
		field.setSelectionRange(start, start);
		return () => clearTimeout(timer);
	});

	function render() {
		clearTimeout(timer);
		pending = false;
		try {
			const line = field.value.slice(0, field.selectionStart).split('\n').length - 1;
			apply(draft, line);
			error = '';
		} catch (err) {
			error = (err as Error).message.split('\n')[0];
		}
	}

	function update(value: string) {
		draft = value;
		onDraft(value);
		pending = true;
		clearTimeout(timer);
		timer = setTimeout(render, 180);
	}

	function revert() {
		if (!confirm('Discard edits made since opening the editor?')) return;
		field.value = original;
		update(original);
		render();
	}

	function insertHeader() {
		field.setRangeText('---\ntitle: Untitled\ntags: []\n---\n\n', 0, 0, 'end');
		update(field.value);
		field.focus();
	}

	function finish() {
		if (pending) render();
		if (!error) onClose();
		else field.focus();
	}

	function download() {
		downloadFile(filename + '.md', draft, 'text/markdown');
		onDownload(draft);
	}
</script>

<aside class="md-editor" aria-label="Markdown editor">
	<header>
		<label for="md-source">Markdown</label>
		<button disabled={draft === original} onclick={revert}>Revert</button>
		<button onclick={download} title="Download Markdown (Ctrl or Cmd + S)">Download .md</button>
		<button class="done" onclick={finish}>Done</button>
	</header>
	<textarea
		id="md-source"
		bind:this={field}
		value={draft}
		oninput={(event) => update(event.currentTarget.value)}
		onkeydown={(event) => {
			if (event.isComposing) return;
			if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
				event.preventDefault();
				download();
			} else if (event.key === 'Escape') finish();
		}}
		aria-invalid={!!error}
		aria-describedby="md-feedback"
		autocomplete="off"
		autocapitalize="off"
		autocorrect="off"
		spellcheck="false"
	></textarea>
	<div id="md-feedback" role="status" class:issue={error}>
		{#if error}
			<div>{error}. Showing the last valid preview. Fix or revert to finish.</div>
			{#if !draft.trimStart().startsWith('---')}
				<button onclick={insertHeader}>Add header</button>
			{/if}
		{:else}
			<span class="status">{pending ? 'Updating…' : 'Live preview'}</span>
			<span>{words} {words === 1 ? 'word' : 'words'}</span>
		{/if}
	</div>
	<div class="notice">Edits stay in this tab. Download a copy before leaving.</div>
</aside>

<style>
	.md-editor {
		position: fixed;
		inset: 0 auto 0 0;
		width: var(--editor-width);
		z-index: 210;
		background: #181a21;
		color: #edeef4;
		border-right: 1px solid #373b46;
		display: flex;
		flex-direction: column;
		font:
			13px/1.5 system-ui,
			sans-serif;
		color-scheme: dark;
	}
	header,
	#md-feedback {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.85rem 1rem;
		background: #20232c;
	}
	label {
		font-weight: 650;
		margin-right: auto;
	}
	button {
		color: #e6e9f1;
		font:
			500 12px system-ui,
			sans-serif;
		background: #2f3340;
		border: 1px solid #474d5c;
		border-radius: 5px;
		padding: 0.5rem 0.65rem;
		cursor: pointer;
	}
	button:hover {
		background: #414656;
	}
	button:disabled {
		opacity: 0.5;
		cursor: default;
	}
	.done {
		background: #bad7ff;
		color: #142746;
		border-color: transparent;
	}
	.done:hover {
		background: #d2e6ff;
	}
	textarea {
		width: 100%;
		min-height: 0;
		flex: 1;
		border: 0;
		border-block: 1px solid #373b46;
		padding: 1.25rem 1.15rem;
		background: transparent;
		color: #e1e4ee;
		font:
			14px/1.7 ui-monospace,
			monospace;
		resize: none;
		tab-size: 2;
		overscroll-behavior: contain;
		scrollbar-color: #676f82 transparent;
	}
	textarea:focus {
		outline: 1px solid #81a4d5;
		outline-offset: -1px;
	}
	#md-feedback {
		justify-content: space-between;
		color: #c0c6d6;
		padding-block: 0.65rem;
	}
	.status {
		color: #9fe0c8;
	}
	.status::before {
		content: '';
		display: inline-block;
		width: 0.5rem;
		height: 0.5rem;
		background: currentColor;
		border-radius: 50%;
		margin-right: 0.45rem;
	}
	#md-feedback.issue {
		color: #ffddac;
		background: #392b21;
		overflow-wrap: anywhere;
		max-height: 36%;
		overflow: auto;
	}
	.issue button {
		flex-shrink: 0;
	}
	.notice {
		font-size: 12px;
		color: #c0c6d6;
		padding: 0 1rem 0.75rem;
		background: #20232c;
	}
	@media (max-width: 760px) {
		.md-editor {
			inset: auto 0 0;
			width: 100%;
			height: var(--editor-height);
			padding-bottom: env(safe-area-inset-bottom, 0px);
		}
		header,
		#md-feedback {
			padding: 0.45rem 0.65rem;
			gap: 0.3rem;
		}
		header {
			flex-wrap: wrap;
		}
		button {
			padding: 0.45rem;
		}
		textarea {
			font-size: 16px;
			padding: 0.7rem;
		}
		.notice {
			padding: 0 0.65rem 0.45rem;
		}
	}
	@media (max-height: 520px) {
		.notice {
			display: none;
		}
	}
</style>
