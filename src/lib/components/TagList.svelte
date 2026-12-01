<script lang="ts">
	let { tags, label }: { tags: string[]; label?: string } = $props();
</script>

<ul aria-label={label}>
	{#each tags as tag}
		<li>{tag}</li>
	{/each}
</ul>

<style lang="scss">
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
		list-style: none;
	}

	li {
		padding: 0.28rem 0.6rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-sm);
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: 0.72rem;
		letter-spacing: 0.02em;
		white-space: nowrap;
	}
</style>
