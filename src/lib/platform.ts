import { readable } from 'svelte/store';

/** "⌘" on Apple devices, "Ctrl" elsewhere. SSR/prerender renders "Ctrl", fixed up on mount. */
export const modKey = readable('Ctrl', (set) => {
	if (typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent)) set('⌘');
});
