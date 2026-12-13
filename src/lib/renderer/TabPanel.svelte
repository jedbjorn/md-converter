<script lang="ts">
	import Graphics from './Graphics.svelte';
	import type { Graphic, Tab } from '../parser/types';
	import { renderTokens } from './render-html';

	interface Props {
		graphics: Graphic[];
		tab: Tab;
		index: number;
		isActive: boolean;
		isFirst: boolean;
	}

	let { tab, index, graphics, isActive, isFirst }: Props = $props();

	const body = $derived(renderTokens(tab.tokens));
	const tabIndex = $derived(String(index + 1).padStart(2, '0'));
</script>

<article
	class="tab-panel"
	class:active={isActive}
	class:first-tab={isFirst}
	id={tab.slug}
	data-tab={tab.slug}
	data-tab-index={tabIndex}
>
	{#if tab.heading}
		<h1 class="doc-tab-heading" data-tab-index={tabIndex}>{tab.heading}</h1>
	{/if}
	<!-- On small screens and paper the art belongs with the section. -->
	<Graphics items={graphics} section={graphics[0]?.section ?? ''} />
	{@html body}
</article>
