import { test, expect, type Locator, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const toggle = (page: Page) => button(page, 'Dark mode');
const background = (page: Page, color: string) =>
	expect(page.locator('body')).toHaveCSS('background-color', color);

const CANOPY = { light: 'rgb(246, 251, 243)', dark: 'rgb(15, 31, 25)' };
const TERMINAL = { light: 'rgb(244, 247, 248)', dark: 'rgb(10, 14, 20)' };

test.beforeEach(async ({ page }) => {
	// A glob does not match these URLs, so use a pattern to keep fonts offline.
	await page.route(/^https:/, (route) => route.abort());
	page.on('pageerror', (error) => {
		throw error;
	});
});

test('the toggle works by mouse and keyboard, and the mode survives a style change and a reload', async ({
	page
}) => {
	await page.goto('/?t=canopy#flow');
	await background(page, CANOPY.light);
	await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
	const node = page.locator('.mermaid g.node.class1 rect').first();
	await expect(node).toHaveCSS('stroke', 'rgb(20, 99, 65)');
	await toggle(page).click();
	await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');
	await background(page, CANOPY.dark);
	await expect(node).toHaveCSS('stroke', 'rgb(132, 211, 163)');
	await expect(page).toHaveURL(/\?t=canopy&m=dark#flow$/);

	await expect(toggle(page)).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
	await expect(page).toHaveURL(/\?t=canopy#flow$/);
	await page.keyboard.press('Space');
	await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');

	// The panel header takes the button over. Swatches preview the current mode.
	await button(page, 'Style').click();
	await expect(page.locator('.ss-header').getByRole('button', { name: 'Dark mode' })).toBeVisible();
	await expect(toggle(page)).toHaveCount(1);
	const swatch = button(page, 'Editorial').locator('.ss-theme-swatch');
	await expect(swatch).toHaveCSS('background-color', 'rgb(27, 23, 20)');
	await toggle(page).click();
	await expect(swatch).toHaveCSS('background-color', 'rgb(245, 241, 232)');
	await button(page, 'Terminal').click();
	await background(page, TERMINAL.light);
	await expect(page).toHaveURL(/\?t=terminal&m=light#flow$/);
	await page.reload();
	await background(page, TERMINAL.light);
	await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');

	await button(page, 'Edit').click();
	await expect(toggle(page)).toHaveCount(0);
});

for (const layout of ['doc', 'deck']) {
	test('phone buttons stay clear of each other and the title in ' + layout, async ({ page }) => {
		await page.setViewportSize({ width: 375, height: 720 });
		const box = async (item: Locator) => (await item.boundingBox())!;
		for (const theme of ['editorial', 'bauhaus', 'terminal', 'sorbet', 'riviera']) {
			await page.goto('/?t=' + theme + '&l=' + layout);
			await expect(button(page, 'Edit')).toBeEnabled();
			const title = page.locator(layout === 'doc' ? '.brand-name' : '.slide.active .deck-brand');
			const heading = page.locator('.slide.active .deck-heading');
			const items = [toggle(page), button(page, 'Edit'), button(page, 'Style'), title];
			if (layout === 'deck') items.push(heading);
			// A block is as wide as its container, so measure the title's text.
			const boxes = await Promise.all(items.slice(0, 3).map(box));
			for (const item of items.slice(3)) {
				boxes.push(
					await item.evaluate((element) => {
						const range = document.createRange();
						range.selectNodeContents(element);
						return range.getBoundingClientRect().toJSON();
					})
				);
			}
			boxes.forEach((a, i) => {
				expect(a.x).toBeGreaterThanOrEqual(0);
				expect(a.x + a.width).toBeLessThanOrEqual(375);
				for (const b of boxes.slice(i + 1)) {
					const apart =
						a.x + a.width <= b.x ||
						b.x + b.width <= a.x ||
						a.y + a.height <= b.y ||
						b.y + b.height <= a.y;
					expect(apart, theme + ': ' + JSON.stringify([a, b])).toBe(true);
				}
			});
		}
	});
}

test('links choose the mode, and a shared link reproduces it', async ({ page, context }) => {
	await context.grantPermissions(['clipboard-write', 'clipboard-read']);
	await page.goto('/?t=terminal');
	await background(page, TERMINAL.dark);
	await page.goto('/?t=terminal&m=sepia');
	await background(page, TERMINAL.dark);
	await expect(page).toHaveURL(/\?t=terminal#overview$/);
	await page.goto('/?t=terminal&m=light');
	await background(page, TERMINAL.light);
	await button(page, 'Style').click();
	await button(page, 'Copy share link').click();
	await expect(page.getByRole('status')).toHaveText('Share link copied');
	const link = new URL(await page.evaluate(() => navigator.clipboard.readText()));
	expect(link.searchParams.get('m')).toBe('light');
	const other = await context.newPage();
	await other.route(/^https:/, (route) => route.abort());
	await other.goto(link.href);
	await background(other, TERMINAL.light);
});

test('custom colors are kept per mode through a toggle, a reload and a config file', async ({
	page
}) => {
	await page.goto('/?t=canopy');
	await button(page, 'Style').click();
	const hex = page.getByLabel('Background hex', { exact: true });
	await hex.fill('#ffeedd');
	await page.getByLabel('Display font', { exact: true }).selectOption({ label: 'Archivo' });
	await toggle(page).click();
	await background(page, CANOPY.dark);
	await hex.fill('#112233');
	const heading = page.locator('.tab-panel.active .doc-tab-heading');
	const checkBoth = async () => {
		await background(page, 'rgb(17, 34, 51)');
		await expect(heading).toHaveCSS('font-family', /Archivo/);
		await toggle(page).click();
		await background(page, 'rgb(255, 238, 221)');
		await expect(heading).toHaveCSS('font-family', /Archivo/);
		await toggle(page).click();
		await background(page, 'rgb(17, 34, 51)');
	};
	await checkBoth();

	await page.getByLabel('Remember this style on this device').check();
	await page.goto('/');
	await checkBoth();

	await button(page, 'Style').click();
	const download = page.waitForEvent('download');
	await button(page, 'Export config').click();
	const file = await (await download).path();
	expect(JSON.parse(await readFile(file, 'utf8'))).toMatchObject({
		version: 1,
		mode: 'dark',
		colorOverrides: { bg: '#ffeedd' },
		alternateColorOverrides: { bg: '#112233' }
	});
	await button(page, 'Sorbet').click();
	await background(page, 'rgb(28, 18, 48)');
	const upload = page.waitForEvent('filechooser');
	await button(page, 'Import config').click();
	await (await upload).setFiles(file);
	await expect(page.getByRole('status')).toHaveText('Config imported');
	await checkBoth();
});

for (const layout of ['doc', 'deck']) {
	test(
		'dark ' + layout + ' exports as shown and prints dark text on white',
		async ({ page }, testInfo) => {
			await page.goto('/?t=canopy&m=dark&l=' + layout + '#flow');
			const node = page.locator('.mermaid g.node.class1 rect').first();
			await expect(node).toHaveCSS('stroke', 'rgb(132, 211, 163)');
			const checkPrint = async () => {
				await page.emulateMedia({ media: 'print' });
				await background(page, 'rgb(255, 255, 255)');
				// Mermaid keeps its own background, so its light labels stay readable.
				await expect(page.locator('.mermaid svg')).toHaveCSS('background-color', CANOPY.dark);
				const pale = await page.evaluate(() => {
					const context = document.createElement('canvas').getContext('2d')!;
					const luminance = (color: string) => {
						context.fillStyle = color;
						context.fillRect(0, 0, 1, 1);
						const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((c) =>
							c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4
						);
						return 0.2126 * r + 0.7152 * g + 0.0722 * b;
					};
					return [...document.querySelectorAll('.layout *, .deck *')]
						.filter((e) => !e.closest('.mermaid') && e.checkVisibility())
						.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()))
						.filter((e) => 1.05 / (luminance(getComputedStyle(e).color) + 0.05) < 4.5)
						.map((e) => e.textContent);
				});
				expect(pale).toEqual([]);
				await page.emulateMedia({ media: 'screen' });
			};
			await checkPrint();
			await button(page, 'Style').click();
			const download = page.waitForEvent('download');
			await button(page, 'Export HTML').click();
			const file = testInfo.outputPath('document.html');
			await (await download).saveAs(file);
			await page.goto(pathToFileURL(file).href);
			await background(page, CANOPY.dark);
			await expect(node).toHaveCSS('stroke', 'rgb(132, 211, 163)');
			await checkPrint();
		}
	);
}
