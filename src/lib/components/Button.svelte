<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		href,
		variant = 'outline',
		external = false,
		children
	}: {
		href: string;
		variant?: 'primary' | 'outline';
		external?: boolean;
		children: Snippet;
	} = $props();
</script>

<a
	{href}
	class="btn {variant}"
	target={external ? '_blank' : undefined}
	rel={external ? 'noopener noreferrer' : undefined}
>
	{@render children()}
</a>

<style lang="scss">
	.btn {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.7rem 1.4rem;
		border-radius: var(--radius-sm);
		font-size: 0.9rem;
		font-weight: 600;
		line-height: 1;
		transition:
			color var(--transition),
			background-color var(--transition),
			border-color var(--transition);

		&:focus-visible {
			outline: 2px solid var(--accent);
			outline-offset: 3px;
		}
	}

	.primary {
		background: var(--accent);
		color: var(--bg);

		&:hover {
			background: var(--text);
			color: var(--bg);
		}
	}

	.outline {
		color: var(--text);
		border: 1px solid var(--border-strong);

		&:hover {
			border-color: var(--accent);
			color: var(--accent);
		}
	}
</style>
