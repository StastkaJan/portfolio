<script lang="ts">
	import Chevron from './icons/Chevron.svelte';
	import type { ProjectItem } from '$lib/types';
	import ProjectThumb from './ProjectThumb.svelte';
	import TagList from './TagList.svelte';
	import GitHub from './icons/GitHub.svelte';
	import ExternalLink from './icons/ExternalLink.svelte';
	import { tick, untrack } from 'svelte';

	let {
		projects,
		openId,
		onClose,
		onGo
	}: {
		projects: ProjectItem[];
		openId: string | undefined;
		onClose: () => void;
		onGo: (p: ProjectItem) => void;
	} = $props();

	let dialog: HTMLDialogElement;
	let body = $state<HTMLElement>();
	let media = $state<HTMLElement>();
	// Kept after close so the content stays rendered while the dialog morphs back into the card.
	let current = $state<ProjectItem>();
	const index = $derived(projects.findIndex((p) => p.id === current?.id));
	const prev = $derived(projects[index - 1]);
	const next = $derived(projects[index + 1]);

	const sections = [
		['problem', 'The problem'],
		['built', 'What I built'],
		['challenge', 'Hardest part'],
		['result', 'Result']
	] as const;

	// Card ↔ dialog morph: the card and the open dialog share view-transition names, swapped
	// inside startViewTransition so the browser animates one into the other.
	function morph(card: HTMLElement | null, update: () => Promise<void> | void, opening: boolean) {
		const canMorph =
			card &&
			'startViewTransition' in document &&
			!matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!canMorph) return void update();
		const thumb = card.querySelector<HTMLElement>('.thumb');
		// Image only morphs while it's on screen; scrolled out of view it would fly in from
		// above the panel and get clipped, so then only the box morphs.
		const withMedia = opening || (body?.scrollTop ?? 0) < (media?.offsetHeight ?? 0) / 2;
		// cardSide: names on the card (and its image) vs. on the dialog's image.
		const name = (cardSide: boolean | null) => {
			card.style.viewTransitionName = cardSide ? 'project-card' : '';
			if (thumb) thumb.style.viewTransitionName = cardSide && withMedia ? 'project-media' : '';
			if (media)
				media.style.viewTransitionName = cardSide === false && withMedia ? 'project-media' : '';
		};
		name(opening);
		const vt = document.startViewTransition(async () => {
			await update(); // renders the media element on first open, so name it after
			name(!opening);
		});
		vt.finished.finally(() => name(null));
	}

	// React to openId only. Everything else is read untracked: otherwise the media element
	// binding mid-open re-runs this effect, and a second startViewTransition skips the first.
	$effect(() => {
		const id = openId;
		untrack(() => sync(id));
	});

	function sync(id: string | undefined) {
		const project = projects.find((p) => p.id === id);
		if (project && dialog.open) {
			current = project; // prev/next inside the dialog: plain content swap, start at the top
			if (body) body.scrollTop = 0;
		} else if (project) {
			morph(
				document.getElementById(`project-${project.id}`),
				async () => {
					current = project;
					await tick();
					dialog.showModal();
					if (body) body.scrollTop = 0; // reopening keeps old scroll otherwise (must run once shown)
				},
				true
			);
		} else if (dialog.open) {
			const card = current && document.getElementById(`project-${current.id}`);
			card?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
			morph(card ?? null, () => dialog.close(), false);
		}
	}
</script>

<!-- Esc (cancel) and backdrop clicks go through history so the URL stays in sync. -->
<dialog
	bind:this={dialog}
	aria-labelledby="detail-title"
	oncancel={(e) => {
		e.preventDefault();
		onClose();
	}}
	onclick={(e) => e.target === dialog && onClose()}
>
	{#if current}
		<article>
			<header>
				<div>
					<h2 id="detail-title">{current.title}</h2>
					<p class="date">{current.date}</p>
				</div>
				<button type="button" class="close" onclick={onClose} aria-label="Close">✕</button>
			</header>

			<!-- Only this middle part scrolls; the dialog height is fixed so prev/next never resizes it. -->
			<div class="body" bind:this={body}>
				{#if current.image}
					<div class="media" bind:this={media}>
						<ProjectThumb
							src={current.image}
							alt=""
							sizes="(max-width: 912px) calc(100vw - 2rem), 880px"
							loading="eager"
						/>
					</div>
				{/if}

				<div class="content">
					{#if current.details}
						<dl>
							{#each sections as [key, label] (key)}
								<div>
									<dt>{label}</dt>
									<dd>{current.details[key]}</dd>
								</div>
							{/each}
						</dl>
					{:else}
						<p class="desc">{current.description}</p>
					{/if}

					<aside>
						<TagList tags={current.tech} label="Tech stack" />
						<div class="links">
							{#if current.url}
								<a href={current.url} target="_blank" rel="noopener noreferrer">
									<ExternalLink /> Visit site
								</a>
							{/if}
							{#if current.github}
								<a href={current.github} target="_blank" rel="noopener noreferrer">
									<GitHub /> Source
								</a>
							{/if}
						</div>
					</aside>
				</div>
			</div>

			<footer>
				<button type="button" disabled={!prev} onclick={() => prev && onGo(prev)}>
					<Chevron dir="left" size={16} /><span>{prev?.title ?? 'Previous'}</span>
				</button>
				<span>{index + 1} / {projects.length}</span>
				<button type="button" disabled={!next} onclick={() => next && onGo(next)}>
					<span>{next?.title ?? 'Next'}</span><Chevron size={16} />
				</button>
			</footer>
		</article>
	{/if}
</dialog>

<style lang="scss">
	dialog {
		margin: auto;
		width: min(880px, calc(100% - 2rem));
		height: min(860px, calc(100dvh - 2rem));
		max-height: none;
		padding: 0;
		overflow: hidden;
		background: var(--bg-card);
		color: var(--text);
		border: 1px solid var(--border-strong);
		border-radius: 14px;
		box-shadow: 0 40px 100px -30px rgb(0 0 0 / 0.6);
		overscroll-behavior: contain;

		&[open] {
			view-transition-name: project-card;
		}

		&::backdrop {
			background: rgb(0 0 0 / 0.55);
			backdrop-filter: blur(6px);
		}
	}

	// Fade the backdrop in where View Transitions aren't doing the work.
	@media (prefers-reduced-motion: no-preference) {
		dialog[open]::backdrop {
			animation: fade-in 0.3s ease;
		}
	}
	@keyframes fade-in {
		from {
			opacity: 0;
		}
	}

	article {
		display: flex;
		flex-direction: column;
		height: 100%;
	}

	.body {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-width: thin;
		scrollbar-color: var(--border-strong) transparent;
	}

	header {
		flex-shrink: 0;
		border-bottom: 1px solid var(--border);
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 1rem;
		padding: 1.5rem 1.75rem 1.25rem;
	}

	h2 {
		font-family: var(--font-display);
		font-size: clamp(1.4rem, 3vw, 1.9rem);
		font-weight: 600;
		letter-spacing: -0.02em;
	}

	.date {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--text-muted);
		margin-top: 0.35rem;
	}

	.close {
		flex-shrink: 0;
		width: 2.2rem;
		aspect-ratio: 1;
		border-radius: 50%;
		background: transparent;
		color: var(--text-muted);
		border: 1px solid var(--border-strong);
		transition:
			color var(--transition),
			border-color var(--transition);

		&:hover {
			color: var(--accent);
			border-color: var(--accent);
		}
	}

	.media {
		aspect-ratio: 16 / 9;
		overflow: hidden;
		border-bottom: 1px solid var(--border);
	}

	.content {
		display: grid;
		grid-template-columns: 1fr 220px;
		gap: 2rem;
		padding: 1.75rem;
	}

	dl {
		display: grid;
		gap: 1.25rem;
	}

	dt {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.12em;
		color: var(--accent);
		margin-bottom: 0.35rem;
	}

	dd,
	.desc {
		color: var(--text-muted);
		line-height: 1.75;
	}

	aside {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.links {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;

		a {
			display: inline-flex;
			align-items: center;
			gap: 0.5rem;
			font-size: 0.9rem;
			font-weight: 600;
		}
	}

	footer {
		flex-shrink: 0;
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		padding: 1rem 1.75rem;
		border-top: 1px solid var(--border);

		> span {
			font-family: var(--font-mono);
			font-size: 0.72rem;
			color: var(--text-muted);
		}

		button {
			display: inline-flex;
			align-items: center;
			gap: 0.35rem;
			background: none;
			color: var(--text-muted);
			font-size: 0.85rem;
			padding: 0.4rem 0;
			max-width: 40%;
			white-space: nowrap;

			span {
				overflow: hidden;
				text-overflow: ellipsis;
			}
			transition: color var(--transition);

			&:hover:not(:disabled) {
				color: var(--accent);
			}
			&:disabled {
				opacity: 0.35;
				cursor: default;
			}
		}
	}

	button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	@media (max-width: 680px) {
		.content {
			grid-template-columns: 1fr;
		}
		header,
		.content,
		footer {
			padding-inline: 1.25rem;
		}
	}
</style>
