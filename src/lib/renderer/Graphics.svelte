<script lang="ts">
	import type { Graphic } from '../parser/types';

	let {
		items,
		section,
		hidden = false
	}: { items: Graphic[]; section?: string; hidden?: boolean } = $props();
</script>

{#if items.length}
	<div class="md-graphics" data-section={section} {hidden}>
		{#each items as image}
			<picture>
				{#if image.still}
					<source media="print, (prefers-reduced-motion: reduce)" srcset={image.still} />
				{/if}
				<img src={image.src} alt={image.alt} referrerpolicy="no-referrer" />
			</picture>
		{/each}
	</div>
{/if}
