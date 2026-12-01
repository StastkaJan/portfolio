<script lang="ts">
	import type { ExperienceItem } from '$lib/types';
	import ExperienceEntry from '$lib/components/ExperienceEntry.svelte';

	let { experience }: { experience: ExperienceItem[] } = $props();
</script>

<div class="list">
	{#each experience as item (item.id)}
		<ExperienceEntry {item} />
	{/each}
</div>

<style lang="scss">
	.list {
		border-top: 1px solid var(--border);
	}
</style>
