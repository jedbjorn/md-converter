import { expect, test } from '@playwright/test';
import { themeIds } from '../src/lib/themes/types';

test('gallery compares the same example across all document and deck themes', async ({ page }) => {
	await page.goto('/guide/');
	const select = page.getByRole('combobox', { name: 'Theme' });
	await expect(select.locator('option')).toHaveCount(themeIds.length);
	for (const [view, label] of [
		['doc', 'Doc'],
		['deck', 'Deck']
	]) {
		await page.getByRole('button', { name: label, exact: true }).click();
		for (const theme of themeIds) {
			await select.selectOption(theme);
			const img = page.locator('.shot img');
			await expect(img).toHaveAttribute('src', `media/${theme}-${view}.webp`);
			await img.evaluate((el: HTMLImageElement) => el.decode());
			const target = new URL(
				await page.locator('#example').evaluate((a: HTMLAnchorElement) => a.href)
			);
			expect(target.searchParams.get('t')).toBe(theme);
			expect(target.searchParams.get('l') ?? 'doc').toBe(view);
			expect(target.searchParams.get('url')).toContain('static/diagrams.md');
		}
	}
	await page.getByRole('button', { name: 'Next theme' }).click();
	await page.getByRole('button', { name: 'Previous theme' }).click();
	await expect(select).toHaveValue(themeIds[themeIds.length - 1]);
});

test.describe('public documentation without JavaScript', () => {
	test.use({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
	for (const path of ['guide/', 'guide/markdown/']) {
		test(path, async ({ page }) => {
			const response = await page.goto('/' + path);
			expect(response?.status()).toBe(200);
			const canonical = `https://md-converter.designs-os.com/${path}`;
			await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', canonical);
			expect(
				JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!).url
			).toBe(canonical);
			await expect(page.locator('h1')).toHaveCount(1);
			await expect(page.locator('main')).toContainText(
				path === 'guide/' ? 'Read https://' : 'Sharing and privacy'
			);
			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
				360
			);
			expect(
				await page
					.locator('a[href^="#"]')
					.evaluateAll((anchors: HTMLAnchorElement[]) =>
						anchors.filter((a) => !document.getElementById(a.hash.slice(1))).map((a) => a.hash)
					)
			).toEqual([]);
		});
	}
});
