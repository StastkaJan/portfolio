<script lang="ts">
	import type { SkillGroup, CoreSkill } from '$lib/types';
	import SkillMeter from '$lib/components/SkillMeter.svelte';
	import TagList from '$lib/components/TagList.svelte';

	let { coreStack, skills }: { coreStack: CoreSkill[]; skills: SkillGroup[] } = $props();
</script>

<div class="skills">
	<div class="core">
		<p class="col-label">Core stack</p>
		<div class="core-list">
			{#each coreStack as skill (skill.name)}
				<SkillMeter {skill} />
			{/each}
		</div>
	</div>

	<div class="groups">
		{#each skills as group}
			<div class="group">
				<h3>{group.category}</h3>
				<TagList tags={group.items} />
			</div>
		{/each}
	</div>
</div>

<style lang="scss">
	.core {
		margin-bottom: 3.5rem;
	}

	.col-label,
	h3 {
		font-family: var(--font-mono);
		font-size: 0.72rem;
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.12em;
		color: var(--accent);
		margin-bottom: 1.5rem;
	}

	.core-list {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
		gap: 1.1rem 2.5rem;
	}

	.groups {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 2.5rem 3rem;
	}

	h3 {
		color: var(--text-muted);
	}

	@media (max-width: 768px) {
		.groups {
			grid-template-columns: 1fr;
			gap: 2rem;
		}
	}
</style>
