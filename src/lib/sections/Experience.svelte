<script lang="ts">
	import type { ExperienceItem } from '$lib/types';
	import TagList from '$lib/components/TagList.svelte';

	let { experience }: { experience: ExperienceItem[] } = $props();

	let active = $state(0);
	let tabs: HTMLButtonElement[] = $state([]);
	// Indicator follows the active tab; tabs have different heights/widths, so measure.
	const indicator = $derived.by(() => {
		const t = tabs[active];
		return t
			? { y: t.offsetTop, x: t.offsetLeft, h: t.offsetHeight, w: t.offsetWidth }
			: { y: 0, x: 0, h: 0, w: 0 };
	});

	// WAI-ARIA tabs pattern: arrows move + activate, Home/End jump.
	function onKeydown(e: KeyboardEvent) {
		const n = experience.length;
		const next = {
			ArrowDown: active + 1,
			ArrowRight: active + 1,
			ArrowUp: active - 1,
			ArrowLeft: active - 1,
			Home: 0,
			End: n - 1
		}[e.key];
		if (next === undefined) return;
		e.preventDefault();
		active = (next + n) % n;
		tabs[active].focus();
	}
</script>

<div class="exp">
	<!-- svelte-ignore a11y_interactive_supports_focus -->
	<div class="tablist" role="tablist" aria-label="Roles" tabindex="-1" onkeydown={onKeydown}>
		<span
			class="indicator"
			aria-hidden="true"
			style:--y="{indicator.y}px"
			style:--x="{indicator.x}px"
			style:--h="{indicator.h}px"
			style:--w="{indicator.w}px"
		></span>
		{#each experience as job, i (job.id)}
			<button
				bind:this={tabs[i]}
				role="tab"
				id="tab-{job.id}"
				aria-selected={i === active}
				aria-controls="panel-{job.id}"
				tabindex={i === active ? 0 : -1}
				onclick={() => (active = i)}
			>
				<span class="company">{job.company.replace(' Ad monetization partner', '')}</span>
				<span class="period">{job.period}</span>
			</button>
		{/each}
	</div>

	<!-- All panels share one grid cell, so the box is always as tall as the longest role: no layout shift on switch. -->
	<div class="panels">
		{#each experience as item, i (item.id)}
			<div
				class="panel"
				class:active={i === active}
				id="panel-{item.id}"
				role="tabpanel"
				aria-labelledby="tab-{item.id}"
				tabindex={i === active ? 0 : -1}
				inert={i !== active}
			>
				<h3>{item.role} <span>@ {item.company}</span></h3>
				<p class="meta">{item.period} · {item.location}</p>
				<p class="resp">{item.responsibilities}</p>
				<ul class="wins">
					{#each item.achievements.split(' · ') as win}
						<li>{win.replace(/\.$/, '')}</li>
					{/each}
				</ul>
				<TagList tags={item.skills} label="Skills used" />
			</div>
		{/each}
	</div>
</div>

<style lang="scss">
	.exp {
		display: grid;
		grid-template-columns: 240px 1fr;
		gap: 3rem;
		align-items: start;
	}

	.tablist {
		position: relative;
		display: flex;
		flex-direction: column;
		border-left: 1px solid var(--border-strong);
		outline: none;
	}

	.indicator {
		position: absolute;
		left: -1px;
		top: 0;
		width: 2px;
		height: var(--h);
		translate: 0 var(--y);
		background: var(--accent);
		transition:
			translate 0.35s cubic-bezier(0.3, 1.3, 0.5, 1),
			height 0.35s ease;
	}

	button[role='tab'] {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.15rem;
		text-align: left;
		background: none;
		color: var(--text-muted);
		padding: 0.85rem 1.25rem;
		border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
		transition:
			color var(--transition),
			background-color var(--transition);

		&:hover {
			color: var(--text);
			background: var(--bg-card);
		}
		&[aria-selected='true'] {
			color: var(--text);
			background: var(--accent-soft);
		}
		&:focus-visible {
			outline: 2px solid var(--accent);
			outline-offset: -2px;
		}
	}

	.company {
		font-weight: 600;
		font-size: 0.95rem;
	}

	.period {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		color: var(--text-muted);
	}

	.panels {
		display: grid;
	}

	.panel {
		grid-area: 1 / 1;
		outline: none;
		visibility: hidden;
		opacity: 0;
		translate: 0 12px;
		transition:
			opacity 0.15s ease,
			translate 0.15s ease,
			visibility 0s linear 0.15s;

		&.active {
			visibility: visible;
			opacity: 1;
			translate: none;
			transition:
				opacity 0.28s ease 0.05s,
				translate 0.28s cubic-bezier(0.2, 0.8, 0.3, 1) 0.05s;
		}
	}

	h3 {
		font-family: var(--font-display);
		font-weight: 600;
		font-size: 1.5rem;
		letter-spacing: -0.02em;
		margin-bottom: 0.35rem;

		span {
			color: var(--accent);
		}
	}

	.meta {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--text-muted);
		margin-bottom: 1.25rem;
	}

	.resp {
		color: var(--text-muted);
		line-height: 1.75;
		margin-bottom: 1.25rem;
	}

	.wins {
		list-style: none;
		display: grid;
		gap: 0.5rem;
		margin-bottom: 1.5rem;

		li {
			position: relative;
			padding-left: 1.4rem;
			font-size: 0.95rem;
			line-height: 1.6;

			&::before {
				content: '';
				position: absolute;
				left: 0;
				top: 0.6em;
				width: 0.55rem;
				height: 2px;
				background: var(--accent);
			}
		}
	}

	@media (max-width: 768px) {
		.exp {
			grid-template-columns: 1fr;
			gap: 1.75rem;
		}

		// Horizontal, scrollable tabs; indicator moves along the bottom.
		.tablist {
			flex-direction: row;
			overflow-x: auto;
			border-left: 0;
			border-bottom: 1px solid var(--border-strong);
			scrollbar-width: none;
		}

		.indicator {
			top: auto;
			bottom: -1px;
			left: 0;
			height: 2px;
			width: var(--w);
			translate: var(--x) 0;
			transition:
				translate 0.35s cubic-bezier(0.3, 1.3, 0.5, 1),
				width 0.35s ease;
		}

		button[role='tab'] {
			flex-shrink: 0;
			border-radius: var(--radius-sm) var(--radius-sm) 0 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.indicator,
		.panel {
			transition: none !important;
		}
	}
</style>
