<script lang="ts">
	import Menu from '$lib/components/icons/Menu.svelte';

	let menu: HTMLUListElement;
	// Only used where the Popover API is missing (pre-2025 Safari iOS).
	let fallbackOpen = $state(false);
	const hasPopover = () => Object.hasOwn(HTMLElement.prototype, 'popover');

	function toggleFallback() {
		if (!hasPopover()) fallbackOpen = !fallbackOpen;
	}

	function close() {
		fallbackOpen = false;
		if (hasPopover() && menu.matches(':popover-open')) menu.hidePopover();
	}

	const links = [
		{ href: '#about', label: 'About' },
		{ href: '#experience', label: 'Experience' },
		{ href: '#projects', label: 'Projects' },
		{ href: '#skills', label: 'Skills' },
		{ href: '#languages', label: 'Languages' },
		{ href: '#contact', label: 'Contact' }
	];
</script>

<header>
	<nav class="container" aria-label="Primary">
		<a href="#hero" class="logo">Jan Šťástka<span class="dot">.</span></a>

		<button
			class="burger"
			type="button"
			popovertarget="site-menu"
			aria-controls="site-menu"
			aria-label="Menu"
			onclick={toggleFallback}
		>
			<Menu />
		</button>

		<ul id="site-menu" class="nav-links" class:open={fallbackOpen} popover="auto" bind:this={menu}>
			{#each links as link}
				<li>
					<a href={link.href} onclick={close}>{link.label}</a>
				</li>
			{/each}
		</ul>
	</nav>
</header>

<style lang="scss">
	header {
		position: fixed;
		inset: 0 0 auto;
		z-index: 100;
		background: var(--bg-nav);
		backdrop-filter: blur(16px);
		border-bottom: 1px solid var(--border);
	}

	nav {
		display: flex;
		align-items: center;
		height: var(--nav-height);
		gap: 1rem;
	}

	.logo {
		font-family: var(--font-display);
		font-size: 1.2rem;
		font-weight: 600;
		color: var(--text);
		letter-spacing: -0.03em;
		margin-right: auto;
		transition: color var(--transition);

		.dot {
			color: var(--accent);
		}
		&:hover {
			color: var(--accent);
		}
	}

	// Inline layout: reset the UA popover styles so the list sits in the header row.
	.nav-links {
		display: flex;
		position: static;
		inset: auto;
		margin: 0;
		padding: 0;
		border: 0;
		background: transparent;
		color: inherit;
		overflow: visible;
		list-style: none;
		gap: 0.15rem;

		a {
			color: var(--text-muted);
			font-size: 0.85rem;
			font-weight: 500;
			padding: 0.4rem 0.7rem;
			border-radius: var(--radius-sm);
			transition: color var(--transition);
			&:hover {
				color: var(--text);
			}
		}

		&::backdrop {
			display: none;
		}
	}

	.burger {
		display: none;
		align-items: center;
		justify-content: center;
		background: none;
		padding: 0.45rem;
		color: var(--text);
	}

	a:focus-visible,
	.burger:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	@media (max-width: 768px) {
		.burger {
			display: flex;
		}

		.nav-links {
			position: fixed;
			inset: var(--nav-height) 0 auto;
			max-block-size: calc(100dvh - var(--nav-height));
			overflow: auto;
			background: var(--bg-nav);
			backdrop-filter: blur(16px);
			border-bottom: 1px solid var(--border);
			flex-direction: column;
			padding: 1rem;
			gap: 0.25rem;

			// :is() is forgiving, so browsers without :popover-open still honour .open
			&:not(:is(:popover-open, .open)) {
				display: none;
			}
			a {
				padding: 0.7rem 1rem;
				display: block;
			}
		}
	}
</style>
