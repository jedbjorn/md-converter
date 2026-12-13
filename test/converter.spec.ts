import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

test.beforeEach(async ({ page }) => {
	// No network dependency on external fonts or documents.
	await page.route('https://**', (route) => route.abort());
	page.on('pageerror', (error) => {
		throw error;
	});
});

test('theme filters, keyboard focus, custom type and persistence', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('.tab-panel.active')).toHaveId('overview');
	await expect(page.locator('.ss-panel')).toHaveAttribute('inert', '');
	await button(page, 'Style').click();
	await button(page, 'Light').click();
	await expect(page.locator('.ss-theme')).toHaveCount(9);
	await expect(button(page, 'Terminal')).toHaveCount(0);
	await button(page, 'Dark').click();
	await expect(page.locator('.ss-theme')).toHaveCount(5);
	await button(page, 'All').click();
	await button(page, 'Canopy').click();
	await expect(button(page, 'Canopy')).toHaveAttribute('aria-pressed', 'true');
	await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 251, 243)');
	const display = page.getByLabel('Display font', { exact: true });
	await display.selectOption({ label: 'Archivo' });
	await display.selectOption('__custom');
	await page.getByLabel('Custom Display font').fill('Georgia, serif');
	const accent = page.getByLabel('Accent hex');
	await accent.fill('#123456');
	await accent.fill('invalid');
	await accent.blur();
	await expect(accent).toHaveValue('#123456');
	const remember = page.getByLabel('Remember this style on this device');
	await expect(remember).not.toBeChecked();
	await remember.check();
	await page.keyboard.press('Escape');
	await expect(button(page, 'Style')).toBeFocused();
	await page.reload();
	await expect(page.locator('html')).toHaveCSS('--accent', '#123456');
	await expect(page.locator('.tab-panel.active .doc-tab-heading')).toHaveCSS(
		'font-family',
		'Georgia, serif'
	);
});

test('mobile themes and slide selection work with storage blocked', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 720 });
	await page.addInitScript(() =>
		Object.defineProperty(window, 'localStorage', {
			get() {
				throw new DOMException('Blocked', 'SecurityError');
			}
		})
	);
	await page.goto('/?t=sorbet#by-the-numbers');
	await expect(page.locator('.tab-panel.active')).toHaveId('by-the-numbers');
	for (const name of ['Drafting', 'Canopy', 'Sorbet', 'Riviera']) {
		await button(page, 'Style').click();
		await button(page, name).click();
		await page.keyboard.press('Escape');
		await expect(page).toHaveURL(new RegExp('t=' + name.toLowerCase() + '#by-the-numbers'));
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
			375
		);
	}
	await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
	await page.keyboard.press('ArrowDown');
	await expect(page.locator('.tab-panel.active')).toHaveId('flow');
	await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
	await page.keyboard.press('ArrowUp');
	await button(page, 'Style').click();
	await button(page, 'Deck').click();
	await page.keyboard.press('Escape');
	await expect(page.locator('.slide.active')).toHaveId('by-the-numbers');
	await page.keyboard.press('ArrowRight');
	await expect(page).toHaveURL(/l=deck#flow$/);
	await page.reload();
	await expect(page.locator('.slide.active')).toHaveId('flow');
	await expect(page.locator('.slide.active .mermaid svg')).toBeVisible();
});

for (const layout of ['doc', 'deck']) {
	test(
		'standalone ' + layout + ' preserves sections and includes unopened diagrams',
		async ({ page }, testInfo) => {
			await page.goto('/?t=drafting&l=' + layout + '#by-the-numbers');
			const active = page.locator(layout === 'doc' ? '.tab-panel.active' : '.slide.active');
			await expect(active).toHaveId('by-the-numbers');
			await button(page, 'Style').click();
			const download = page.waitForEvent('download');
			await button(page, 'Export HTML').click();
			const file = testInfo.outputPath('document.html');
			await (await download).saveAs(file);
			await page.goto(pathToFileURL(file).href);
			await expect(active).toHaveId('by-the-numbers');
			await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(244, 250, 255)');
			await page.keyboard.press(layout === 'doc' ? 'ArrowDown' : 'ArrowRight');
			await expect(active).toHaveId('flow');
			await expect(active.locator('.mermaid svg[viewBox]')).toBeVisible();
			await page.keyboard.press('Home');
			await active.getByRole('link', { name: 'By the Numbers' }).click();
			await expect(active).toHaveId('by-the-numbers');
		}
	);
}

test('GitHub files resolve related documents and share the correct source', async ({
	page,
	context
}) => {
	await context.grantPermissions(['clipboard-write', 'clipboard-read']);
	const root = 'https://raw.githubusercontent.com/example/repo/main/';
	const source = root + 'index.md?a=1&b=2';
	await page.route(root + '**', (route) =>
		route.fulfill({
			headers: { 'access-control-allow-origin': '*' },
			body:
				'---\ntitle: Guide\ntags: []\n---\n' +
				(route.request().url() === source
					? '## Start\n\n[Next page](docs/next.md#details)'
					: '## Intro\n\n## Details\n\nSecond file')
		})
	);
	await page.goto('/?url=' + encodeURIComponent(source) + '&t=canopy');
	await expect(page.locator('.tab-panel.active')).toHaveId('start');
	await button(page, 'Style').click();
	await button(page, 'Copy share link').click();
	await expect(page.getByRole('status')).toHaveText('Share link copied');
	const link = new URL(await page.evaluate(() => navigator.clipboard.readText()));
	expect(link.searchParams.get('url')).toBe(source);
	expect(link.hash).toBe('#start');
	await page.keyboard.press('Escape');
	await page.getByRole('link', { name: 'Next page' }).click();
	await expect(page.locator('.tab-panel.active')).toContainText('Second file');
	await expect(page).toHaveURL(/#details$/);
});

test('downloaded starter can be uploaded and shared at the selected section', async ({
	page,
	context
}) => {
	await context.grantPermissions(['clipboard-write', 'clipboard-read']);
	await page.goto('/?t=sorbet');
	await button(page, 'Style').click();
	const download = page.waitForEvent('download');
	await button(page, 'Download starter Markdown').click();
	const file = await (await download).path();
	const upload = page.waitForEvent('filechooser');
	await button(page, 'Upload markdown').click();
	await (await upload).setFiles(file);
	await expect(page.getByRole('status')).toHaveText('Markdown loaded');
	await page.keyboard.press('Escape');
	await page.getByRole('link', { name: 'Flow', exact: true }).click();
	await expect(page.locator('.tab-panel.active')).toHaveId('flow');
	// D3 registers tooltip handlers on mouseout even on nodes without titles.
	await page.locator('.mermaid svg g.node').first().hover();
	await button(page, 'Style').click();
	await button(page, 'Copy share link').click();
	await expect(page.getByRole('status')).toHaveText('Share link copied');
	const link = new URL(await page.evaluate(() => navigator.clipboard.readText()));
	expect(link.searchParams.has('c')).toBe(false);
	const fragment = new URLSearchParams(link.hash.slice(1));
	expect(fragment.get('c')).toBeTruthy();
	expect(fragment.get('section')).toBe('flow');
	await page.goto(link.href);
	await expect(page).toHaveURL(/\?t=sorbet#flow$/);
	await expect(page.locator('.tab-panel.active')).toHaveId('flow');
});

test('opening a themed link leaves saved style overrides intact', async ({ page }) => {
	await page.addInitScript(() => {
		if (!localStorage.getItem('md-converter-config-v1')) {
			localStorage.setItem(
				'md-converter-config-v1',
				JSON.stringify({
					version: 1,
					theme: 'editorial',
					colorOverrides: { bg: '#abcdef' },
					fontOverrides: {}
				})
			);
		}
	});
	await page.goto('/?t=drafting');
	await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(244, 250, 255)');
	await page.goto('/');
	await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(171, 205, 239)');
});

test('live edits, error recovery and download keep Markdown in the tab', async ({ page }) => {
	await page.goto('/?t=canopy#flow');
	await button(page, 'Edit').click();
	const editor = page.locator('#md-source');
	expect(
		await editor.evaluate((e: HTMLTextAreaElement) =>
			e.value.slice(e.selectionStart, e.selectionStart + 7)
		)
	).toBe('## Flow');
	await editor.fill('## First\n\nPrivate notes');
	await expect(page.locator('#md-feedback')).toContainText('last valid preview');
	await expect(page.locator('.tab-panel.active')).toHaveId('flow');
	await button(page, 'Add header').click();
	await expect(page.locator('.tab-panel.active')).toContainText('Private notes');
	const doc = (await editor.inputValue()) + '\n\n## Second\n\nMore notes';
	await editor.fill(doc);
	await expect(page.locator('.tab-panel.active')).toContainText('More notes');
	const file = page.waitForEvent('download');
	await editor.press('Control+s');
	expect(await readFile(await (await file).path(), 'utf8')).toBe(doc);
	await button(page, 'Done').click();
	await expect(page).toHaveURL(/#second$/);
	await button(page, 'Edit').click();
	await editor.fill('bad input');
	page.once('dialog', (d) => d.accept());
	await button(page, 'Revert').click();
	await expect(editor).toHaveValue(doc);
	await editor.press('Escape');
	await expect(button(page, 'Edit')).toBeFocused();
	expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});

test('theme files and optional storage contain styles only, and contrast updates live', async ({
	page
}) => {
	await page.goto('/?t=canopy');
	await button(page, 'Edit').click();
	await page
		.locator('#md-source')
		.fill('---\ntitle: Secret\ntags: []\n---\n## Personal\n\nPrivate text');
	await button(page, 'Done').click();
	await button(page, 'Style').click();
	await page.getByLabel('Background hex', { exact: true }).fill('#ffffff');
	await page.getByLabel('Text hex', { exact: true }).fill('#ffffff');
	const textRow = page.locator('.contrast .pair').first();
	await expect(textRow).toContainText('1.00:1');
	await expect(textRow).toContainText('Low');
	await page.getByLabel('Text hex', { exact: true }).fill('#000000');
	await expect(textRow).toContainText('Meets target');
	await page.getByLabel('Theme file name').fill('Summer Notes');
	const download = page.waitForEvent('download');
	await button(page, 'Export config').click();
	const file = await download;
	expect(file.suggestedFilename()).toBe('md-converter-Summer-Notes.config.json');
	const json = await readFile(await file.path(), 'utf8');
	expect(JSON.parse(json)).toEqual({
		version: 1,
		theme: 'canopy',
		colorOverrides: { bg: '#ffffff', text: '#000000' },
		fontOverrides: {}
	});
	const storage = () => page.evaluate(() => localStorage.getItem('md-converter-config-v1'));
	expect(await storage()).toBeNull();
	const remember = page.getByLabel('Remember this style on this device');
	await remember.check();
	expect(await storage()).toBe(json);
	await remember.uncheck();
	expect(await storage()).toBeNull();
});

test('edited GitHub documents share a local copy, and old query links still open', async ({
	page,
	context
}) => {
	await context.grantPermissions(['clipboard-write', 'clipboard-read']);
	const source = 'https://raw.githubusercontent.com/example/repo/main/index.md';
	await page.route(source, (route) =>
		route.fulfill({
			headers: { 'access-control-allow-origin': '*' },
			body: '---\ntitle: Notes\ntags: []\n---\n## Original\n\n[Read](next.md)'
		})
	);
	await page.goto('/?url=' + encodeURIComponent(source));
	await button(page, 'Edit').click();
	const editor = page.locator('#md-source');
	await editor.fill((await editor.inputValue()) + '\n\n## Update\n\nEdited copy');
	await button(page, 'Done').click();
	await button(page, 'Style').click();
	await button(page, 'Copy share link').click();
	await expect(page.getByRole('status')).toHaveText('Share link copied');
	const link = new URL(await page.evaluate(() => navigator.clipboard.readText()));
	expect(link.searchParams.has('url')).toBe(false);
	const fragment = new URLSearchParams(link.hash.slice(1));
	expect(fragment.get('base')).toBe(source);
	const other = await context.newPage();
	await other.route('https://**', (route) => route.abort());
	const requests: string[] = [];
	other.on('request', (req) => requests.push(req.url()));
	await other.goto(link.href);
	await expect(other.locator('.tab-panel.active')).toContainText('Edited copy');
	await expect(other.getByRole('link', { name: 'Read', includeHidden: true })).toHaveAttribute(
		'href',
		'/?url=' + encodeURIComponent(source.replace('index.md', 'next.md'))
	);
	expect(requests.some((url) => url.includes(fragment.get('c')!))).toBe(false);
	await other.goto('/?c=' + fragment.get('c') + '#original');
	await expect(other.locator('.tab-panel.active')).toHaveId('original');
});

test('phone editor shares the viewport with the slide preview', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 720 });
	await page.goto('/?t=sorbet&l=deck');
	await button(page, 'Edit').click();
	await page
		.locator('#md-source')
		.fill('---\ntitle: Draft\ntags: []\n---\n## One\n\nTest\n\n## Two\n\nSlide two');
	await expect(page.locator('.slide.active')).toContainText('Slide two');
	await expect(page.locator('.slide.active')).toBeInViewport();
	await expect(button(page, 'Done')).toBeInViewport();
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
