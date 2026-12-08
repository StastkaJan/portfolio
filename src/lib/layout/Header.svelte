<script lang="ts">
	import Menu from '$lib/components/icons/Menu.svelte';
	import { onMount } from 'svelte';
	import { modKey } from '$lib/platform';

	let { onCommand }: { onCommand: () => void } = $props();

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

	// Active section (scroll-spy) + hovered link drive one sliding pill.
	let current = $state('');
	let hovered = $state<HTMLElement | null>(null);
	let anchors: Record<string, HTMLElement> = $state({});
	const target = $derived(hovered ?? anchors[current] ?? null);
	const pill = $derived(
		target ? { x: target.offsetLeft, w: target.offsetWidth, on: 1 } : { x: 0, w: 0, on: 0 }
	);

	onMount(() => {
		// A section is "current" while it crosses the middle of the viewport.
		const io = new IntersectionObserver(
			(entries) => {
				for (const e of entries)
					if (e.isIntersecting) current = e.target.id === 'hero' ? '' : `#${e.target.id}`;
			},
			{ rootMargin: '-45% 0px -50% 0px' }
		);
		for (const id of ['#hero', ...links.map((l) => l.href)]) {
			const el = document.querySelector(id);
			if (el) io.observe(el);
		}
		dark = document.documentElement.dataset.theme !== 'light';
		return () => io.disconnect();
	});

	let dark = $state(true);

	// Circular reveal from the click point via View Transitions; plain swap elsewhere.
	function toggleTheme(e: MouseEvent) {
		const apply = () => {
			dark = !dark;
			const theme = dark ? 'dark' : 'light';
			document.documentElement.dataset.theme = theme;
			localStorage.setItem('theme', theme);
		};
		if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches)
			return apply();
		const { clientX: x, clientY: y } = e;
		const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
		document.startViewTransition(apply).ready.then(() =>
			document.documentElement.animate(
				{ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
				{
					duration: 550,
					easing: 'cubic-bezier(.4,0,.2,1)',
					pseudoElement: '::view-transition-new(root)'
				}
			)
		);
	}
</script>

<header>
	<nav class="container" aria-label="Primary">
		<a href="#hero" class="logo">Jan Šťástka<span class="dot">.</span></a>

		<button class="cmdk" type="button" onclick={onCommand} aria-label="Open command palette">
			<kbd>{$modKey} K</kbd>
		</button>

		<button
			class="icon-btn theme"
			type="button"
			onclick={toggleTheme}
			aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
		>
			<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" class:dark>
				<mask id="moon-mask">
					<rect width="24" height="24" fill="white" />
					<circle class="bite" cx="30" cy="0" r="7" fill="black" />
				</mask>
				<circle class="core" cx="12" cy="12" r="5" mask="url(#moon-mask)" fill="currentColor" />
				<path
					class="rays"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"
				/>
			</svg>
		</button>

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

		<ul
			id="site-menu"
			class="nav-links"
			class:open={fallbackOpen}
			popover="auto"
			bind:this={menu}
			onpointerleave={() => (hovered = null)}
		>
			<li
				class="pill"
				aria-hidden="true"
				style:--x="{pill.x}px"
				style:--w="{pill.w}px"
				style:opacity={pill.on}
			></li>
			{#each links as link}
				<li>
					<a
						href={link.href}
						onclick={close}
						bind:this={anchors[link.href]}
						onpointerenter={(e) => (hovered = e.currentTarget)}
						aria-current={current === link.href ? 'location' : undefined}
						class:current={current === link.href}
					>
						{link.label}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
	<div class="progress" aria-hidden="true"></div>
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

	.nav-links {
		position: relative;

		a {
			position: relative; // above the pill
			&.current {
				color: var(--text);
			}
		}
	}

	.pill {
		position: absolute;
		inset-block: 0;
		left: 0;
		width: var(--w);
		translate: var(--x) 0;
		border-radius: var(--radius-sm);
		background: var(--accent-soft);
		pointer-events: none;
		transition:
			translate 0.3s cubic-bezier(0.3, 1.2, 0.5, 1),
			width 0.3s cubic-bezier(0.3, 1.2, 0.5, 1),
			opacity 0.2s ease;
	}

	.icon-btn {
		order: 3;
		display: flex;
		background: transparent;
		color: var(--text-muted);
		padding: 0.4rem;
		border-radius: var(--radius-sm);
		transition: color var(--transition);

		&:hover {
			color: var(--accent);
		}
		&:focus-visible {
			outline: 2px solid var(--accent);
			outline-offset: 2px;
		}
	}

	// Sun ↔ moon morph: rays spin away, a masked circle bites into the grown core.
	.theme svg {
		.core,
		.bite,
		.rays {
			transform-origin: center;
			transition:
				r 0.45s cubic-bezier(0.3, 1.3, 0.5, 1),
				cx 0.45s ease,
				cy 0.45s ease,
				rotate 0.5s ease,
				opacity 0.3s ease;
		}
		&.dark {
			.core {
				r: 8px;
			}
			.bite {
				cx: 17px;
				cy: 7px;
			}
			.rays {
				opacity: 0;
				rotate: -90deg;
			}
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.pill,
		.theme svg * {
			transition: none !important;
		}
	}

	.cmdk {
		order: 3;
		background: transparent;
		color: var(--text-muted);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-sm);
		padding: 0.25rem 0.5rem;
		font-family: var(--font-mono);
		font-size: 0.72rem;
		transition:
			color var(--transition),
			border-color var(--transition);

		kbd {
			font: inherit;
		}
		&:hover,
		&:focus-visible {
			color: var(--accent);
			border-color: var(--accent);
		}
	}

	@media (hover: none) {
		.cmdk {
			display: none;
		}
	}

	.progress {
		position: absolute;
		inset: auto 0 -1px;
		height: 2px;
		background: var(--accent);
		transform-origin: left;
		scale: 0 1;
	}

	@supports (animation-timeline: scroll()) {
		.progress {
			animation: grow linear both;
			animation-timeline: scroll(root);
		}
	}
	@keyframes grow {
		to {
			scale: 1 1;
		}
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

			.pill {
				display: none;
			}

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
