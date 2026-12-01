<script lang="ts">
	import type { ProjectItem } from '$lib/types';
	import ProjectCard from '$lib/components/ProjectCard.svelte';

	let { projects }: { projects: ProjectItem[] } = $props();
</script>

<div class="grid">
	{#each projects as project (project.id)}
		<ProjectCard {project} />
	{/each}
</div>

<style lang="scss">
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(380px, 100%), 1fr));
		gap: 2rem;
	}
</style>
