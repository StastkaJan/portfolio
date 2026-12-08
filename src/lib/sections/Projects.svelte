<script lang="ts">
	import Chevron from '$lib/components/icons/Chevron.svelte';
	import type { ProjectItem } from '$lib/types';
	import ProjectCard from '$lib/components/ProjectCard.svelte';
	import ProjectDetail from '$lib/components/ProjectDetail.svelte';
	import { flip } from 'svelte/animate';
	import { fade, scale } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { tick, onMount } from 'svelte';
	import { pushState, replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import { reducedMotion } from '$lib/motion';

	let { projects }: { projects: ProjectItem[] } = $props();

	// Only offer filters that match 2+ projects; single-use tags would just empty the rail.
	const filters = $derived.by(() => {
		const count = new Map<string, number>();
		for (const p of projects) for (const t of p.tech) count.set(t, (count.get(t) ?? 0) + 1);
		return [...count].filter(([, n]) => n > 1).map(([t]) => t);
	});

	let filter = $state<string | null>(null);
	const shown = $derived(filter ? projects.filter((p) => p.tech.includes(filter!)) : projects);
	const d = $derived($reducedMotion ? 0 : 1);

	// --- Rail: native horizontal scroll + snap; buttons are a convenience, not the only way. ---
	let rail: HTMLDivElement;
	let atStart = $state(true);
	let atEnd = $state(true);

	function updateEnds() {
		atStart = rail.scrollLeft < 8;
		atEnd = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8;
	}

	function step(dir: 1 | -1) {
		const card = rail.querySelector<HTMLElement>('.cell');
		const by = card ? card.offsetWidth + parseFloat(getComputedStyle(rail).columnGap) : 400;
		rail.scrollBy({ left: dir * by, behavior: $reducedMotion ? 'auto' : 'smooth' });
	}

	$effect(() => {
		void shown; // re-check ends after filtering changes the content width
		tick().then(() => setTimeout(updateEnds, 500 * d));
	});

	// --- Detail dialog, driven by shallow routing so Back closes it and the URL is shareable. ---
	// A landing URL like /#project-dat opens from local state: the router isn't ready on first load,
	// and there is no history entry of ours to go Back to, so closing just clears the hash.
	let linkedId = $state<string>();
	const openId = $derived(page.state.project ?? linkedId);

	function open(project: ProjectItem) {
		pushState(`#project-${project.id}`, { project: project.id });
	}

	function close() {
		if (!linkedId) return history.back();
		linkedId = undefined;
		replaceState(location.pathname + location.search, {});
	}

	function go(project: ProjectItem) {
		if (linkedId) linkedId = project.id;
		replaceState(`#project-${project.id}`, linkedId ? {} : { project: project.id });
	}

	onMount(() => {
		updateEnds();
		const id = location.hash.match(/^#project-(.+)$/)?.[1];
		if (id && projects.some((p) => p.id === id)) linkedId = id;
	});
</script>

<div class="toolbar">
	<div class="filters" role="group" aria-label="Filter projects by technology">
		{#each [null, ...filters] as f (f)}
			<button
				type="button"
				aria-pressed={filter === f}
				onclick={() => (filter = f)}
				class:active={filter === f}
			>
				{f ?? 'All'}
				<span class="count">
					{f ? projects.filter((p) => p.tech.includes(f)).length : projects.length}
				</span>
			</button>
		{/each}
	</div>

	<div class="nav" class:hidden={atStart && atEnd}>
		<button
			type="button"
			class="arrow"
			onclick={() => step(-1)}
			disabled={atStart}
			aria-label="Previous projects"
		>
			<Chevron dir="left" />
		</button>
		<button
			type="button"
			class="arrow"
			onclick={() => step(1)}
			disabled={atEnd}
			aria-label="Next projects"
		>
			<Chevron />
		</button>
	</div>
</div>

<p class="sr-only" aria-live="polite">
	{shown.length} project{shown.length === 1 ? '' : 's'} shown
</p>

<!-- svelte-ignore a11y_no_noninteractive_tabindex (scroll region must be keyboard-scrollable) -->
<div
	class="rail"
	class:fade-start={!atStart}
	class:fade-end={!atEnd}
	bind:this={rail}
	onscroll={updateEnds}
	role="region"
	aria-label="Projects"
	tabindex="0"
>
	{#each shown as project (project.id)}
		<div
			class="cell"
			animate:flip={{ duration: 450 * d, easing: cubicOut }}
			in:scale={{ start: 0.94, duration: 300 * d, delay: 120 * d }}
			out:fade={{ duration: 150 * d }}
		>
			<ProjectCard {project} onOpen={() => open(project)} />
		</div>
	{/each}
</div>

<ProjectDetail {projects} {openId} onClose={close} onGo={go} />

<style lang="scss">
	.toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 1.5rem;
		flex-wrap: wrap;
	}

	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.filters button {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		background: transparent;
		color: var(--text-muted);
		border: 1px solid var(--border-strong);
		border-radius: 999px;
		padding: 0.4rem 0.9rem;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		transition:
			color var(--transition),
			background-color var(--transition),
			border-color var(--transition),
			scale 0.15s ease;

		&:hover {
			color: var(--text);
			border-color: var(--text-muted);
		}
		&:active {
			scale: 0.96;
		}
		&.active {
			background: var(--accent);
			border-color: var(--accent);
			color: var(--bg);
		}
	}

	.count {
		font-size: 0.65rem;
		opacity: 0.7;
	}

	.nav {
		display: flex;
		gap: 0.5rem;
		transition: opacity var(--transition);

		&.hidden {
			opacity: 0;
			pointer-events: none;
		}
	}

	.arrow {
		display: grid;
		place-items: center;
		padding: 0;
		width: 2.4rem;
		aspect-ratio: 1;
		border-radius: 50%;
		background: transparent;
		color: var(--text);
		border: 1px solid var(--border-strong);
		transition:
			border-color var(--transition),
			color var(--transition),
			opacity var(--transition),
			scale 0.12s ease;

		&:hover:not(:disabled) {
			border-color: var(--accent);
			color: var(--accent);
		}
		&:active:not(:disabled) {
			scale: 0.92;
		}
		&:disabled {
			opacity: 0.3;
			cursor: default;
		}
	}

	button:focus-visible,
	.rail:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.rail {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: min(400px, 84%);
		column-gap: 1.5rem;
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scroll-snap-type: x mandatory;
		scroll-padding-inline: 2px;
		padding: 2px 2px 1.25rem; // room for focus rings and the scrollbar
		scrollbar-width: thin;
		scrollbar-color: var(--border-strong) transparent;
		border-radius: var(--radius);

		// Edge fades hint there's more to scroll to.
		--fs: 0px;
		--fe: 0px;
		mask-image: linear-gradient(
			to right,
			transparent,
			#000 var(--fs),
			#000 calc(100% - var(--fe)),
			transparent
		);
		&.fade-start {
			--fs: 48px;
		}
		&.fade-end {
			--fe: 48px;
		}
	}

	.cell {
		display: grid;
		scroll-snap-align: start;
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
