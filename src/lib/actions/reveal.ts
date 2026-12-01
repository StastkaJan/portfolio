const scrollDriven = '(animation-timeline: view()) and (animation-range: entry)';

/**
 * Fades a section in as it scrolls into view. Uses CSS scroll-driven animations
 * where supported (see `.reveal` in app.scss); falls back to IntersectionObserver.
 * Does nothing without JS or with reduced motion, so content is always readable.
 */
export function reveal(node: HTMLElement, enabled = true) {
	if (!enabled || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	node.classList.add('reveal');
	if (CSS.supports(scrollDriven) || typeof IntersectionObserver === 'undefined') return;

	node.classList.add('reveal-fallback');
	const observer = new IntersectionObserver(
		([entry]) => {
			node.classList.toggle('visible', entry.isIntersecting);
		},
		{ threshold: 0.12 }
	);
	observer.observe(node);
	return { destroy: () => observer.disconnect() };
}
