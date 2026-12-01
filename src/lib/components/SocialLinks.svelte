<script lang="ts">
	import Button from './Button.svelte';
	import LinkedIn from './icons/LinkedIn.svelte';
	import GitHub from './icons/GitHub.svelte';

	let { linkedin, github }: { linkedin: string; github: string } = $props();
</script>

<Button href={linkedin} external><LinkedIn /> LinkedIn</Button>
<Button href={github} external><GitHub /> GitHub</Button>
