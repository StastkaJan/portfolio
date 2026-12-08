<script lang="ts">
	let { dir = 'right', size = 18 }: { dir?: 'left' | 'right'; size?: number } = $props();
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="2"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
>
	<path d={dir === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} />
</svg>

<style>
	svg {
		flex-shrink: 0;
	}
</style>
