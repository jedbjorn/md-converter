<script lang="ts">
	import type { ThemeColors } from '../themes/types';
	import { contrastRatio, formatContrast, NORMAL_TEXT_TARGET } from './contrast';

	let { colors }: { colors: ThemeColors } = $props();
	const fields = [
		['text', 'Text'],
		['text-soft', 'Text soft'],
		['accent', 'Accent']
	] as const;
	const rows = $derived(
		fields.flatMap(([key, label]) => {
			const ratio = contrastRatio(colors[key], colors.bg);
			return ratio === null ? [] : [{ key, label, ratio }];
		})
	);
</script>

<div class="contrast">
	<div class="title">Contrast on background</div>
	<div>Normal text target (WCAG AA) · {NORMAL_TEXT_TARGET}:1</div>
	<div aria-live="polite">
		{#each rows as { key, label, ratio } (key)}
			{@const low = ratio < NORMAL_TEXT_TARGET}
			<div class="pair">
				<span
					class="sample"
					aria-hidden="true"
					style:color={colors[key]}
					style:background={colors.bg}>Aa</span
				>
				<span>{label}</span>
				<span class="ratio">{formatContrast(ratio)}</span>
				<span class="result" class:low>{low ? 'Low' : 'Meets target'}</span>
			</div>
		{:else}
			<div class="low">Choose an opaque background to check contrast.</div>
		{/each}
	</div>
</div>

<style>
	.contrast {
		margin-bottom: 0.85rem;
		padding: 0.65rem 0.75rem;
		background: #232328;
		border: 1px solid #39393e;
		border-radius: 6px;
		color: #b7b7c3;
		font-size: 12px;
	}
	.title {
		font-weight: 600;
		color: #f0eff5;
	}
	[aria-live='polite'] {
		margin-top: 0.5rem;
		display: grid;
		gap: 0.3rem;
	}
	.pair {
		display: grid;
		grid-template-columns: auto 1fr auto 6.5em;
		gap: 0.45rem;
		align-items: center;
		color: #e6e5ec;
	}
	.sample {
		text-align: center;
		width: 2em;
		padding: 1px 0;
		border-radius: 3px;
	}
	.ratio {
		font-variant-numeric: tabular-nums;
	}
	.result {
		text-align: right;
		color: #94e0b5;
	}
	.low {
		color: #ffca82;
		font-weight: 600;
	}
</style>
