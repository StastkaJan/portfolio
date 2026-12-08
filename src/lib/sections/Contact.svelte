<script lang="ts">
	import type { HeroData } from '$lib/types';
	import Button from '$lib/components/Button.svelte';
	import SocialLinks from '$lib/components/SocialLinks.svelte';
	import Mail from '$lib/components/icons/Mail.svelte';
	import CopyButton from '$lib/components/CopyButton.svelte';

	let { hero }: { hero: HeroData } = $props();
</script>

<div class="inner">
	<p class="tagline">
		Whether you have a project in mind or just want to say hi — my inbox is always open.
	</p>

	<div class="links">
		<span class="email">
			<Button href="mailto:{hero.email}" variant="primary"><Mail /> {hero.email}</Button>
			<CopyButton text={hero.email} label="Copy email address" />
		</span>
		<SocialLinks linkedin={hero.linkedin} github={hero.github} />
	</div>
</div>

<style lang="scss">
	.inner {
		max-width: 640px;
	}

	.tagline {
		color: var(--text-muted);
		font-size: 1.1rem;
		line-height: 1.8;
		margin-bottom: 2.25rem;
	}

	.email {
		display: inline-flex;
		gap: 0.4rem;
	}

	.links {
		display: flex;
		gap: 0.75rem;
		flex-wrap: wrap;
	}
</style>
