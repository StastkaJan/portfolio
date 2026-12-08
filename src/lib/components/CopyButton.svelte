<script lang="ts">
	let { text, label = 'Copy' }: { text: string; label?: string } = $props();

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout>;

	async function copy() {
		try {
			await navigator.clipboard.writeText(text);
		} catch {
			return; // clipboard blocked (insecure context / permissions) — the mailto link still works
		}
		copied = true;
		clearTimeout(timer);
		timer = setTimeout(() => (copied = false), 1800);
	}
</script>

<button type="button" class:copied onclick={copy} aria-label={label}>
	<svg
		viewBox="0 0 24 24"
		width="16"
		height="16"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<g class="copy">
			<rect x="9" y="9" width="12" height="12" rx="2" />
			<path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
		</g>
		<path class="check" d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" />
	</svg>
	<span class="tip" role="status">{copied ? 'Copied!' : ''}</span>
</button>

<style lang="scss">
	button {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2.6rem;
		aspect-ratio: 1;
		background: transparent;
		color: var(--text);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-sm);
		transition:
			color var(--transition),
			border-color var(--transition),
			scale 0.12s ease;

		&:hover {
			border-color: var(--accent);
			color: var(--accent);
		}
		&:active {
			scale: 0.92;
		}
		&:focus-visible {
			outline: 2px solid var(--accent);
			outline-offset: 3px;
		}
		&.copied {
			color: var(--live);
			border-color: var(--live);
		}
	}

	.copy,
	.check {
		transform-origin: center;
		transition:
			opacity 0.2s ease,
			scale 0.25s cubic-bezier(0.3, 1.4, 0.5, 1),
			stroke-dashoffset 0.35s ease 0.08s;
	}

	.check {
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		opacity: 0;
	}

	.copied {
		.copy {
			opacity: 0;
			scale: 0.6;
		}
		.check {
			opacity: 1;
			stroke-dashoffset: 0;
		}
	}

	.tip {
		position: absolute;
		bottom: calc(100% + 0.5rem);
		left: 50%;
		translate: -50% 4px;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		white-space: nowrap;
		color: var(--bg);
		background: var(--text);
		padding: 0.25rem 0.5rem;
		border-radius: 4px;
		opacity: 0;
		pointer-events: none;
		transition:
			opacity 0.2s ease,
			translate 0.2s ease;
	}

	.copied .tip {
		opacity: 1;
		translate: -50% 0;
	}

	@media (prefers-reduced-motion: reduce) {
		* {
			transition-duration: 0s !important;
		}
	}
</style>
