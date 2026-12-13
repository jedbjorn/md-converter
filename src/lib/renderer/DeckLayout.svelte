<script lang="ts">
	import { groupGraphics } from '../parser/graphics';
	import { dialStyle, navigationIndex, wrapSlide } from './navigation.js';
	import Graphics from './Graphics.svelte';
	import type { IR } from '../parser/types';
	import { renderTokens } from './render-html';

	interface Props {
		ir: IR;
		// Bindable so the parent can observe the active slide (parity with DocLayout's
		// activeSlug — e.g. to coordinate re-renders). Defaults to the first slide.
		active?: number;
	}

	let { ir, active = $bindable(0) }: Props = $props();

	const groups = $derived(groupGraphics(ir.frontmatter.graphics));
	const slides = $derived(
		ir.tabs.map((t, i) => ({
			slug: t.slug,
			graphics: groups.get(t.slug) ?? groups.get('') ?? [],
			heading: t.heading,
			label: t.heading || `Slide ${i + 1}`,
			body: renderTokens(t.tokens)
		}))
	);

	// Keep `active` in range if the doc (and thus slide count) changes underneath us.
	$effect(() => {
		if (active > slides.length - 1) active = Math.max(0, slides.length - 1);
	});

	function go(index: number) {
		active = wrapSlide(index, slides.length);
	}

	function onKeydown(event: KeyboardEvent) {
		const next = navigationIndex(event, true, active, slides.length);
		if (next !== undefined) active = next;
	}

	const pct = $derived(slides.length ? ((active + 1) / slides.length) * 100 : 0);
	const pad = (n: number) => String(n).padStart(2, '0');
</script>

<svelte:window onkeydown={onKeydown} />

<div class="deck-root">
	<div class="deck-progress" style:width="{pct}%"></div>

	<div class="deck">
		{#each slides as slide, i (i)}
			<section class="slide" class:active={i === active} id={slide.slug} data-slide={i}>
				<div class="slide-inner">
					<div class="deck-head">
						<Graphics items={slide.graphics} />
						{#if ir.title}<div class="deck-brand">{ir.title}</div>{/if}
						{#if slide.heading}<h2 class="deck-heading">{slide.heading}</h2>{/if}
					</div>
					<div class="deck-body">{@html slide.body}</div>
				</div>
			</section>
		{/each}
	</div>

	<button class="deck-arrow prev" onclick={() => go(active - 1)} aria-label="Previous slide"
		>‹</button
	>
	<button class="deck-arrow next" onclick={() => go(active + 1)} aria-label="Next slide">›</button>

	<div class="deck-dock-wrap">
		<div class="deck-dock" role="group" aria-label="Slide navigation">
			{#each slides as slide, i (i)}
				<button
					class="deck-dock-item"
					class:active={i === active}
					style={dialStyle(i, active, slides.length)}
					onclick={() => go(i)}
					aria-current={i === active}
					aria-label="Go to slide {i + 1}: {slide.label}"
					title={slide.label}
				>
					<span class="deck-dock-num">{i + 1}</span>
					<span class="deck-dock-label">{slide.label}</span>
				</button>
			{/each}
		</div>
	</div>

	<div class="deck-counter">{pad(active + 1)} / {pad(slides.length)}</div>
</div>
