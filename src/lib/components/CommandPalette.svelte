<script lang="ts">
	let { email, github, linkedin }: { email: string; github: string; linkedin: string } = $props();

	let dialog: HTMLDialogElement;
	let query = $state('');
	let active = $state(0);
	let toast = $state('');

	const go = (id: string) => () => document.getElementById(id)?.scrollIntoView();
	const commands = [
		...['about', 'experience', 'projects', 'skills', 'languages', 'contact'].map((id) => ({
			label: `Go to ${id}`,
			hint: '#',
			run: go(id)
		})),
		{
			label: 'Copy email',
			hint: '⧉',
			run: async () => {
				await navigator.clipboard.writeText(email);
				toast = `Copied ${email}`;
				setTimeout(() => (toast = ''), 2000);
			}
		},
		{ label: 'Open GitHub', hint: '↗', run: () => open(github, '_blank', 'noopener') },
		{ label: 'Open LinkedIn', hint: '↗', run: () => open(linkedin, '_blank', 'noopener') }
	];

	const results = $derived(
		commands.filter((c) => c.label.toLowerCase().includes(query.trim().toLowerCase()))
	);

	export function show() {
		query = '';
		active = 0;
		dialog.showModal();
	}

	function run(i: number) {
		const cmd = results[i];
		if (!cmd) return;
		dialog.close();
		cmd.run();
	}

	function onKeydown(e: KeyboardEvent) {
		if (e.key === 'ArrowDown') active = (active + 1) % results.length;
		else if (e.key === 'ArrowUp') active = (active - 1 + results.length) % results.length;
		else if (e.key === 'Enter') run(active);
		else return;
		e.preventDefault();
	}

	function onGlobalKey(e: KeyboardEvent) {
		if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
			e.preventDefault();
			dialog.open ? dialog.close() : show();
		}
	}
</script>

<svelte:window onkeydown={onGlobalKey} />

<dialog bind:this={dialog} aria-label="Command palette" closedby="any">
	<input
		type="text"
		placeholder="Type a command…"
		bind:value={query}
		oninput={() => (active = 0)}
		onkeydown={onKeydown}
		role="combobox"
		aria-expanded="true"
		aria-controls="cmd-list"
		aria-activedescendant="cmd-{active}"
	/>
	<ul id="cmd-list" role="listbox">
		{#each results as cmd, i (cmd.label)}
			<li
				id="cmd-{i}"
				role="option"
				aria-selected={i === active}
				onclick={() => run(i)}
				onpointermove={() => (active = i)}
				onkeydown={() => {}}
			>
				<span>{cmd.label}</span><kbd>{cmd.hint}</kbd>
			</li>
		{:else}
			<li class="empty">No matches</li>
		{/each}
	</ul>
</dialog>

<p class="toast" role="status">{toast}</p>

<style lang="scss">
	dialog {
		margin: 18vh auto auto;
		width: min(520px, calc(100% - 2rem));
		background: var(--bg-card);
		color: var(--text);
		border: 1px solid var(--border-strong);
		border-radius: 12px;
		padding: 0;
		box-shadow: 0 30px 80px -20px rgb(0 0 0 / 0.7);

		&::backdrop {
			background: rgb(0 0 0 / 0.5);
			backdrop-filter: blur(4px);
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		dialog[open] {
			animation: pop 0.18s cubic-bezier(0.2, 0.9, 0.3, 1);
		}
	}
	@keyframes pop {
		from {
			opacity: 0;
			scale: 0.97;
			translate: 0 -6px;
		}
	}

	input {
		width: 100%;
		background: transparent;
		border: 0;
		border-bottom: 1px solid var(--border);
		color: var(--text);
		font-size: 1rem;
		padding: 1rem 1.1rem;
		outline: none;
	}

	ul {
		list-style: none;
		padding: 0.4rem;
		max-height: 50vh;
		overflow: auto;
	}

	li {
		display: flex;
		justify-content: space-between;
		padding: 0.6rem 0.75rem;
		border-radius: 8px;
		cursor: pointer;
		font-size: 0.92rem;
		color: var(--text-muted);

		&[aria-selected='true'] {
			background: var(--accent-soft);
			color: var(--text);
		}
	}

	.empty {
		cursor: default;
	}

	kbd {
		font-family: var(--font-mono);
		color: var(--text-muted);
	}

	.toast {
		position: fixed;
		bottom: 1.5rem;
		left: 50%;
		translate: -50% 0;
		z-index: 200;
		font-family: var(--font-mono);
		font-size: 0.8rem;
		background: var(--bg-card);
		border: 1px solid var(--border-strong);
		border-radius: 999px;
		padding: 0.5rem 1rem;

		&:empty {
			display: none;
		}
	}
</style>
