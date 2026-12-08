<script lang="ts">
	import Chevron from './icons/Chevron.svelte';
	import type { ProjectItem } from '$lib/types';
	import ProjectThumb from './ProjectThumb.svelte';
	import TagList from './TagList.svelte';
	import GitHub from './icons/GitHub.svelte';
	import ExternalLink from './icons/ExternalLink.svelte';

	let { project, onOpen }: { project: ProjectItem; onOpen: () => void } = $props();

	// Card-local pointer position for the spotlight border.
	function spot(e: PointerEvent) {
		const el = e.currentTarget as HTMLElement;
		const r = el.getBoundingClientRect();
		el.style.setProperty('--x', `${e.clientX - r.left}px`);
		el.style.setProperty('--y', `${e.clientY - r.top}px`);
	}
</script>

<article class="project" id="project-{project.id}" onpointermove={spot}>
	{#if project.image}
		<button
			type="button"
			class="thumb"
			onclick={onOpen}
			aria-label="Open {project.title} case study"
		>
			<ProjectThumb src={project.image} alt="" />
		</button>
	{/if}

	<div class="body">
		<div class="top">
			<h3>{project.title}</h3>
			<div class="links">
				{#if project.github}
					<a
						href={project.github}
						target="_blank"
						rel="noopener noreferrer"
						aria-label="{project.title} on GitHub"
					>
						<GitHub />
					</a>
				{/if}
				{#if project.url}
					<a
						href={project.url}
						target="_blank"
						rel="noopener noreferrer"
						aria-label="{project.title} live site"
					>
						<ExternalLink />
					</a>
				{/if}
			</div>
		</div>

		<span class="date">{project.date}</span>

		<p>{project.description}</p>

		<TagList tags={project.tech} label="Tech stack" />

		<button type="button" class="more" onclick={onOpen}>
			Case study <span class="chev"><Chevron size={16} /></span>
		</button>
	</div>
</article>

<style lang="scss">
	.project {
		display: flex;
		flex-direction: column;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		overflow: hidden;
		position: relative;
		background: var(--bg-card);
		transition:
			border-color var(--transition),
			translate 0.3s ease;

		// Spotlight: glow on the border + faint fill following the pointer
		&::before,
		&::after {
			content: '';
			position: absolute;
			inset: 0;
			border-radius: inherit;
			pointer-events: none;
			opacity: 0;
			transition: opacity 0.3s ease;
		}
		&::before {
			padding: 1px;
			background: radial-gradient(
				300px circle at var(--x) var(--y),
				var(--accent),
				transparent 60%
			);
			mask:
				linear-gradient(#000 0 0) content-box exclude,
				linear-gradient(#000 0 0);
		}
		&::after {
			background: radial-gradient(
				500px circle at var(--x) var(--y),
				var(--accent-soft),
				transparent 50%
			);
		}

		&:hover {
			border-color: var(--border-strong);
			&::before,
			&::after {
				opacity: 1;
			}
			.thumb :global(img) {
				transform: scale(1.03);
				filter: grayscale(0);
			}
		}
	}

	.thumb {
		display: block;
		width: 100%;
		padding: 0;
		background: none;
		overflow: hidden;
		aspect-ratio: 16 / 10;
		border-bottom: 1px solid var(--border);
	}

	.more {
		display: inline-flex;
		align-items: center;
		gap: 0.2rem;
		margin-top: auto;
		align-self: flex-start;
		background: none;
		padding: 0.25rem 0;
		color: var(--accent);
		font-size: 0.85rem;
		font-weight: 600;

		.chev {
			display: inline-flex;
			transition: translate 0.2s ease;
		}
		&:hover .chev {
			translate: 4px 0;
		}
	}

	.thumb:focus-visible,
	.more:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
	}

	.body {
		flex: 1;
		padding: 1.75rem;
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
	}

	.top {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 1rem;
	}

	h3 {
		font-family: var(--font-display);
		font-weight: 600;
		font-size: 1.35rem;
		letter-spacing: -0.02em;
	}

	.date {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--text-muted);
		letter-spacing: 0.02em;
	}

	.links {
		display: flex;
		gap: 0.7rem;
		flex-shrink: 0;

		a {
			color: var(--text-muted);
			display: flex;
			&:hover {
				color: var(--accent);
			}
		}
	}

	p {
		color: var(--text-muted);
		font-size: 0.92rem;
		line-height: 1.75;
		margin-bottom: 0.25rem;
	}
</style>
