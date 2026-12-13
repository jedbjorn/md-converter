import { expect, test, type Page } from '@playwright/test';
import { pathToFileURL } from 'node:url';

test.beforeEach(async ({ page }) => {
	await page.route('https://**', (route) => route.abort());
});

async function checkPrint(page: Page, deck: boolean) {
	const sections = page.locator(deck ? '.slide' : '.tab-panel');
	await expect(sections).toHaveCount(4);
	await expect(sections.first()).toBeHidden();
	await page.emulateMedia({ media: 'print' });
	await expect(
		page
			.locator(
				'.ss-panel, .ss-toggle, .edit-toggle, .tab-nav, .deck-arrow, .deck-dock-wrap, .deck-progress, .deck-counter'
			)
			.filter({ visible: true })
	).toHaveCount(0);
	await expect(sections.filter({ visible: true })).toHaveCount(4);
	await expect(page.locator('.mermaid svg[viewBox]')).toBeVisible();
	await expect(page.locator('body')).toHaveCSS('color', 'rgb(24, 32, 45)');
	await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
	if (deck) {
		await expect(sections.nth(1)).toHaveCSS('break-before', 'page');
		const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true, printBackground: false });
		// Chromium writes one uncompressed /Page dictionary per printed page.
		const pages = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g);
		expect(pages).toHaveLength(4);
	}
	await page.emulateMedia({ media: 'screen' });
	await expect(sections.filter({ visible: true })).toHaveCount(1);
	await expect(page.locator('#by-the-numbers')).toBeVisible();
}

for (const layout of ['doc', 'deck']) {
	test(
		'Print / PDF shows every section in the app and standalone ' + layout,
		async ({ page }, testInfo) => {
			await page.addInitScript(() => {
				window.print = () => {
					document.body.dataset.printReady = String(
						!!document.querySelector('.mermaid svg[viewBox]')
					);
				};
			});
			const theme = layout === 'doc' ? 'canopy' : 'terminal';
			await page.goto('/?t=' + theme + '&l=' + layout + '#by-the-numbers');
			await expect(page.locator('#by-the-numbers')).toBeVisible();
			const style = page.getByRole('button', { name: 'Style', exact: true });
			await style.click();
			await page.getByRole('button', { name: 'Print / PDF' }).click();
			await expect(page.locator('body')).toHaveAttribute('data-print-ready', 'true');
			await checkPrint(page, layout === 'deck');
			if (await style.isVisible()) await style.click();
			const download = page.waitForEvent('download');
			await page.getByRole('button', { name: 'Export HTML' }).click();
			const file = testInfo.outputPath('document.html');
			await (await download).saveAs(file);
			await page.goto(pathToFileURL(file).href);
			await checkPrint(page, layout === 'deck');
		}
	);
}
