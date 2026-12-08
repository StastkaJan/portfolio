import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	kit: {
		adapter: adapter(),
		// page CSS is ~25 KB after the interactive redesign; keep it inlined (no render-blocking link)
		inlineStyleThreshold: 32000
	}
};

export default config;
