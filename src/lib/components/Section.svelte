<script lang="ts">
	import { reveal as revealOnScroll } from '$lib/actions/reveal';
	import type { Snippet } from 'svelte';

	let {
		id,
		index,
		label,
		title,
		large = false,
		reveal = true,
		children
	}: {
		id: string;
		index?: string;
		label?: string;
		title?: string;
		large?: boolean;
		reveal?: boolean;
		children: Snippet;
	} = $props();
</script>

<section {id} tabindex="-1" use:revealOnScroll={reveal}>
	<div class="container">
		{#if label && title}
			<div class="header" class:large>
				<span class="label">{index} — {label}</span>
				<h2 class="title">{title}</h2>
			</div>
		{/if}

		{@render children()}
	</div>
</section>

<style lang="scss">
	section:focus {
		outline: none;
	}

	.header {
		margin-bottom: 3.5rem;
		max-width: 42rem;
	}

	.label {
		display: block;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 500;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--accent);
		margin-bottom: 1rem;
	}

	.title {
		font-family: var(--font-display);
		font-size: clamp(2rem, 4vw, 2.9rem);
		font-weight: 600;
		letter-spacing: -0.03em;
		line-height: 1.05;
	}

	.large .title {
		font-size: clamp(2.2rem, 5vw, 3.4rem);
		max-width: 640px;
	}
</style>
