<script lang="ts">
	import type { HeroData } from '$lib/types';
	import Button from '$lib/components/Button.svelte';
	import SocialLinks from '$lib/components/SocialLinks.svelte';
	import { modKey } from '$lib/platform';
	import avatar400 from '$lib/assets/avatar-400.webp';
	import avatar800 from '$lib/assets/avatar-800.webp';

	let { hero, onCommand }: { hero: HeroData; onCommand: () => void } = $props();
</script>

<div class="grid">
	<div class="content">
		<span class="status"><span class="pulse"></span>{hero.status}</span>

		<h1>{hero.name}</h1>
		<p class="role">{hero.title}</p>

		<p class="subtitle">{hero.subtitle}</p>
		<p class="desc">{hero.description}</p>

		<div class="ctas">
			<Button href="#contact" variant="primary">Get in touch</Button>
			<SocialLinks linkedin={hero.linkedin} github={hero.github} />
		</div>
		<p class="hint">
			Press <button type="button" onclick={onCommand}><kbd>{$modKey} K</kbd></button> to jump anywhere
		</p>
	</div>

	<picture class="portrait">
		<source
			type="image/webp"
			srcset="{avatar400} 400w, {avatar800} 800w"
			sizes="(max-width: 860px) 300px, (max-width: 1120px) calc((100vw - 128px) * 0.3913), 388px"
		/>
		<img src="/avatar.jpg" alt={hero.name} width="800" height="800" fetchpriority="high" />
	</picture>
</div>

<style lang="scss">
	.grid {
		display: grid;
		grid-template-columns: 1.4fr 0.9fr;
		align-items: center;
		gap: 4rem;
	}

	.content {
		max-width: 620px;
	}

	.status {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-family: var(--font-mono);
		font-size: 0.72rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--text-muted);
		margin-bottom: 1.75rem;
	}

	.pulse {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--accent);
		box-shadow: 0 0 0 0 var(--accent-soft);
		animation: pulse 2.4s ease-out infinite;
	}

	@keyframes pulse {
		0% {
			box-shadow: 0 0 0 0 rgba(245, 177, 61, 0.4);
		}
		70% {
			box-shadow: 0 0 0 8px rgba(245, 177, 61, 0);
		}
		100% {
			box-shadow: 0 0 0 0 rgba(245, 177, 61, 0);
		}
	}

	h1 {
		font-family: var(--font-display);
		font-size: clamp(2.8rem, 6.5vw, 4.75rem);
		font-weight: 600;
		letter-spacing: -0.04em;
		line-height: 0.98;
		margin-bottom: 1rem;
	}

	.role {
		font-family: var(--font-mono);
		font-size: clamp(0.95rem, 2vw, 1.15rem);
		color: var(--accent);
		letter-spacing: 0.02em;
		margin-bottom: 1.5rem;
	}

	.subtitle {
		color: var(--text);
		font-size: 1.1rem;
		font-weight: 500;
		margin-bottom: 0.9rem;
	}

	.desc {
		color: var(--text-muted);
		font-size: 1.02rem;
		line-height: 1.75;
		max-width: 500px;
		margin-bottom: 2.25rem;
	}

	.hint {
		font-family: var(--font-mono);
		font-size: 0.72rem;
		color: var(--text-muted);
		margin-top: 1.75rem;

		button {
			background: none;
			padding: 0;
			font: inherit;

			&:hover kbd,
			&:focus-visible kbd {
				border-color: var(--accent);
			}
			&:focus-visible {
				outline: 2px solid var(--accent);
				outline-offset: 2px;
			}
		}

		kbd {
			font: inherit;
			color: var(--accent);
			border: 1px solid var(--border-strong);
			border-radius: 4px;
			padding: 0.05rem 0.35rem;
		}
	}

	.ctas {
		display: flex;
		gap: 0.75rem;
		flex-wrap: wrap;
	}

	.portrait {
		position: relative;
		aspect-ratio: 4 / 5;
		width: 100%;
		border-radius: var(--radius);
		overflow: hidden;
		border: 1px solid var(--border-strong);
		filter: grayscale(0.35) contrast(1.02);

		img {
			width: 100%;
			height: 100%;
			object-fit: cover;
			object-position: center top;
		}
	}

	@media (max-width: 860px) {
		.grid {
			grid-template-columns: 1fr;
			gap: 2.5rem;
		}
		.portrait {
			max-width: 300px;
			order: -1;
		}
	}
</style>
