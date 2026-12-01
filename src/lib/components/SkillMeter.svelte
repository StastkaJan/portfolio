<script lang="ts">
	import type { CoreSkill } from '$lib/types';

	let { skill, max = 5 }: { skill: CoreSkill; max?: number } = $props();
</script>

<div class="skill">
	<span class="name">{skill.name}</span>
	<span
		class="bar"
		role="meter"
		aria-label="{skill.name} proficiency"
		aria-valuemin="0"
		aria-valuemax={max}
		aria-valuenow={skill.level}
		aria-valuetext="{skill.level} out of {max}"
	>
		<span class="fill" style:inline-size="{(skill.level / max) * 100}%"></span>
	</span>
</div>

<style lang="scss">
	.skill {
		display: grid;
		grid-template-columns: 1fr 110px;
		align-items: center;
		gap: 1rem;
	}

	.name {
		font-size: 0.9rem;
		font-weight: 500;
	}

	.bar {
		block-size: 4px;
		background: var(--border);
		border-radius: 2px;
		overflow: hidden;
	}

	.fill {
		display: block;
		block-size: 100%;
		background: var(--accent);
		border-radius: 2px;
	}

	@media (forced-colors: active) {
		.bar {
			border: 1px solid CanvasText;
		}
		.fill {
			background: CanvasText;
		}
	}
</style>
