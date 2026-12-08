import { readable } from 'svelte/store';

/** Live `prefers-reduced-motion` flag, for JS-driven (Svelte) transitions. */
export const reducedMotion = readable(false, (set) => {
	if (typeof matchMedia === 'undefined') return;
	const mq = matchMedia('(prefers-reduced-motion: reduce)');
	set(mq.matches);
	const update = () => set(mq.matches);
	mq.addEventListener('change', update);
	return () => mq.removeEventListener('change', update);
});
