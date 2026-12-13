// Also inlined as an ES module in standalone HTML. Keep this file dependency-free.

/** @param {number} index @param {number} count */
export function wrapSlide(index, count) {
	return count ? ((index % count) + count) % count : 0;
}

/**
 * @param {KeyboardEvent} event
 * @param {boolean} deck
 * @param {number} active
 * @param {number} count
 */
export function navigationIndex(event, deck, active, count) {
	if (
		count < 2 ||
		event.defaultPrevented ||
		event.altKey ||
		event.ctrlKey ||
		event.metaKey ||
		event.shiftKey
	)
		return;
	const target = /** @type {Element | null} */ (event.target);
	if (target?.closest?.('input, select, textarea, video, audio, [contenteditable], .ss-panel'))
		return;
	if (event.key === ' ' && target?.closest?.('button, a, summary, [role="button"]')) return;

	let next;
	if (event.key === 'Home') next = 0;
	else if (event.key === 'End') next = count - 1;
	else if (deck) {
		if (event.key === 'ArrowRight' || event.key === ' ') next = wrapSlide(active + 1, count);
		if (event.key === 'ArrowLeft') next = wrapSlide(active - 1, count);
	} else {
		if (event.key === 'ArrowDown' || event.key === 'PageDown')
			next = Math.min(active + 1, count - 1);
		if (event.key === 'ArrowUp' || event.key === 'PageUp') next = Math.max(active - 1, 0);
	}
	if (next !== undefined) event.preventDefault();
	return next;
}

/** Position dock items by circular distance. @param {number} index @param {number} active @param {number} count */
export function dialStyle(index, active, count) {
	const neighbors = 4;
	let distance = index - active;
	if (distance > count / 2) distance -= count;
	if (distance < -count / 2) distance += count;
	const steps = Math.abs(distance);
	const scale = Math.max(0.6, 1 - steps * 0.08);
	const opacity = Math.max(0, 1 - steps / (neighbors + 1));
	return `transform: translateX(calc(-50% + ${distance * 60}px)) scale(${scale}); opacity: ${opacity}; z-index: ${100 - steps}; pointer-events: ${opacity ? 'auto' : 'none'};`;
}

/** Keep the current tab reachable in a scrolling rail or phone strip. */
export function revealSection() {
	document.querySelector('.tab-nav button.active')?.scrollIntoView({
		block: 'nearest',
		inline: 'nearest'
	});
	window.scrollTo(0, 0);
}

/** Wire up the static snapshot without Svelte hydration. @param {boolean} deck */
export function installNavigation(deck) {
	const panels = [...document.querySelectorAll(deck ? '.deck > .slide' : '.main > .tab-panel')];
	const buttons = [
		...document.querySelectorAll(deck ? '.deck-dock-item' : '.tab-nav button[data-tab]')
	];
	const graphics = document.querySelectorAll('.sidebar > .md-graphics');
	const counter = document.querySelector('.deck-counter');
	const progress = /** @type {HTMLElement | null} */ (document.querySelector('.deck-progress'));
	const count = panels.length;
	const initial = Math.max(
		0,
		panels.findIndex((panel) => panel.classList.contains('active'))
	);
	let active = initial;

	/** @param {number} index */
	function show(index) {
		if (!panels[index]) return;
		active = index;
		panels.forEach((panel, i) => panel.classList.toggle('active', i === active));
		buttons.forEach((button, i) => {
			button.classList.toggle('active', i === active);
			button.setAttribute('aria-current', String(i === active));
			if (deck) button.setAttribute('style', dialStyle(i, active, count));
		});
		if (!deck) {
			const slug = panels[index].id;
			const hasOverride = Array.from(graphics).some(
				(el) => el.getAttribute('data-section') === slug
			);
			graphics.forEach((el) =>
				el.toggleAttribute('hidden', el.getAttribute('data-section') !== (hasOverride ? slug : ''))
			);
			revealSection();
		}
		if (progress) progress.style.width = ((active + 1) / count) * 100 + '%';
		if (counter)
			counter.textContent =
				String(active + 1).padStart(2, '0') + ' / ' + String(count).padStart(2, '0');
		const hash = '#' + encodeURIComponent(panels[active].id);
		if (location.hash !== hash) history.replaceState(null, '', hash);
	}

	function activateHash() {
		let slug = location.hash.slice(1);
		try {
			slug = decodeURIComponent(slug);
		} catch {
			return;
		}
		show(slug ? panels.findIndex((panel) => panel.id === slug) : initial);
	}

	buttons.forEach((button, i) => button.addEventListener('click', () => show(i)));
	document
		.querySelector('.deck-arrow.next')
		?.addEventListener('click', () => show(wrapSlide(active + 1, count)));
	document
		.querySelector('.deck-arrow.prev')
		?.addEventListener('click', () => show(wrapSlide(active - 1, count)));
	window.addEventListener('keydown', (event) => {
		const next = navigationIndex(event, deck, active, count);
		if (next !== undefined) show(next);
	});
	window.addEventListener('hashchange', activateHash);
	activateHash();
}
