const root = document.documentElement;
const mode = document.querySelector('#mode');
function applyMode(dark) {
	root.dataset.mode = dark ? 'dark' : 'light';
	mode.setAttribute('aria-pressed', String(dark));
}
applyMode(matchMedia('(prefers-color-scheme: dark)').matches);
mode.hidden = false;
mode.onclick = () => applyMode(root.dataset.mode !== 'dark');

const selector = document.querySelector('#theme');
if (selector) {
	const preview = document.querySelector('.shot');
	const image = preview.querySelector('img');
	const example = document.querySelector('#example');
	const views = document.querySelectorAll('[data-view]');
	let view = 'doc';
	function update() {
		const option = selector.selectedOptions[0];
		const layout = view === 'deck' ? 'Deck' : 'Document';
		const url = new URL(example.href);
		url.searchParams.set('t', option.value);
		if (view === 'deck') url.searchParams.set('l', 'deck');
		else url.searchParams.delete('l');
		preview.href = example.href = url.href;
		image.alt = `Open the ${option.text} ${layout.toLowerCase()} example with a diagram of light passing through a prism`;
		image.src = `media/${option.value}-${view}.webp`;
		document.querySelector('figcaption span').textContent = `${option.text} · ${layout}`;
		for (const button of views)
			button.setAttribute('aria-pressed', String(button.dataset.view === view));
	}
	selector.onchange = update;
	for (const button of views)
		button.onclick = () => {
			view = button.dataset.view;
			update();
		};
	document.querySelectorAll('figcaption button').forEach((button, index) => {
		button.onclick = () => {
			selector.selectedIndex =
				(selector.selectedIndex + (index ? 1 : -1) + selector.length) % selector.length;
			update();
		};
	});
	document.querySelector('figcaption div').hidden = false;
	document.querySelector('.toolbar').hidden = false;
	update();
	const copy = document.querySelector('#copy');
	const promptText = document.querySelector('#brief');
	copy.hidden = false;
	copy.onclick = async () => {
		try {
			await navigator.clipboard.writeText(promptText.textContent.trim());
			copy.textContent = 'Copied';
		} catch {
			window.getSelection().selectAllChildren(promptText);
			copy.textContent = 'Selected for copying';
		}
		setTimeout(() => (copy.textContent = 'Copy prompt'), 2400);
	};
}
