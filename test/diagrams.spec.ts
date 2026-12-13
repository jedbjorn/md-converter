import { test, expect } from '@playwright/test';
import { gzipSync } from 'node:zlib';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

for (const layout of ['doc', 'deck']) {
	test('linked and built-in diagram motion in ' + layout, async ({ page }, testInfo) => {
		const source = (await readFile('static/diagrams.md', 'utf8')).replaceAll(
			'graphics/',
			'https://assets.example/'
		);
		const url = '/?t=drafting&l=' + layout + '#c=' + gzipSync(source).toString('base64url');
		await page.route('https://**', (route) => route.abort());
		const requests: string[] = [];
		await page.route('https://assets.example/**', (route) => {
			const { pathname } = new URL(route.request().url());
			if (!['/spectrum.svg', '/spectrum-still.svg'].includes(pathname)) return route.abort();
			expect(route.request().headers().referer).toBeUndefined();
			requests.push(pathname);
			return route.fulfill({ path: 'static/graphics' + pathname, contentType: 'image/svg+xml' });
		});
		await page.goto(url);
		const img = page.locator('.md-diagram img');
		const current = () => img.evaluate((i: HTMLImageElement) => i.currentSrc);
		await expect(img).toBeVisible();
		await img.evaluate((i: HTMLImageElement) => i.decode());
		expect(requests).toContain('/spectrum.svg');
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await expect.poll(current).toBe('https://assets.example/spectrum-still.svg');
		const next = layout === 'doc' ? 'ArrowDown' : 'ArrowRight';
		const edge = page.locator('.mermaid .flowchart-link').first();
		await page.keyboard.press(next);
		await expect(page.locator('.mermaid svg')).toBeVisible();
		await expect(edge).toHaveCSS('animation-name', 'none');
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await expect(edge).toHaveCSS('animation-name', 'md-flow');
		await page.getByRole('button', { name: 'Style', exact: true }).click();
		const down = page.waitForEvent('download');
		await page.getByRole('button', { name: 'Export HTML' }).click();
		const file = testInfo.outputPath('diagram.html');
		await (await down).saveAs(file);
		await page.goto(pathToFileURL(file).href);
		await expect(edge).toHaveCSS('animation-name', 'md-flow');
		await page.keyboard.press(next);
		const step = page.locator('.linear-step').nth(1);
		await expect(step).toHaveCSS('animation-name', 'md-step');
		await expect(step).toHaveCSS('animation-delay', '0.85s');
		await page.emulateMedia({ media: 'print' });
		await expect(step).toHaveCSS('animation-name', 'none');
		await expect.poll(current).toBe('https://assets.example/spectrum-still.svg');
		await expect(img).toBeVisible();
	});
}
