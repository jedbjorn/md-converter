<script lang="ts">
	import Graphics from './Graphics.svelte';
	import type { Graphic, Tab } from '../parser/types';

	interface Props {
		title: string;
		groups: Map<string, Graphic[]>;
		tabs: Tab[];
		activeSlug: string;
		onSelect: (slug: string) => void;
	}

	let { title, tabs, groups, activeSlug, onSelect }: Props = $props();
	const selected = $derived(groups.has(activeSlug) ? activeSlug : '');
</script>

<aside class="sidebar">
	{#each groups as [section, items] (section)}
		<Graphics {items} {section} hidden={section !== selected} />
	{/each}
	<div class="brand">
		<div class="brand-name">{title}</div>
	</div>
	<ul class="tab-nav">
		{#each tabs as tab (tab.slug)}
			<li>
				<button
					class:active={tab.slug === activeSlug}
					aria-current={tab.slug === activeSlug}
					data-tab={tab.slug}
					onclick={() => onSelect(tab.slug)}
				>
					<span class="tab-num"></span>{tab.heading || 'Overview'}
				</button>
			</li>
		{/each}
	</ul>
</aside>
