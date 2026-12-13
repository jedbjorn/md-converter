import { test, expect } from '@playwright/test';
import { readFile, cp } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

test('the agent guide is served as plain Markdown without the app shell', async ({ request }) => {
	const guide = await request.get('/themed-markdown.skill.md');
	expect(await guide.text()).toBe(await readFile('docs/spec/themed-markdown.skill.md', 'utf8'));
});

for (const deck of [false, true]) {
	test(
		'graphics follow the active section in a themed ' + (deck ? 'deck' : 'document'),
		async ({ page }, testInfo) => {
			const source = await readFile('static/observatory.md');
			const url =
				'/?t=riviera' + (deck ? '&l=deck' : '') + '#c=' + gzipSync(source).toString('base64url');
			const images = page.locator('.md-graphics img:visible');
			const referrers: (string | undefined)[] = [];
			await page.route('**/graphics/*.svg', (route) => {
				referrers.push(route.request().headers().referer);
				return route.continue();
			});
			await page.goto(url);
			await expect(images).toHaveCount(1);
			await expect(images).toHaveAttribute('alt', 'An observatory under a star field');
			const current = () => images.first().evaluate((el: HTMLImageElement) => el.currentSrc);
			await expect.poll(current).toMatch(/observatory\.svg$/);
			await page.emulateMedia({ reducedMotion: 'reduce' });
			await expect.poll(current).toMatch(/observatory-still\.svg$/);
			expect(referrers.length).toBeGreaterThan(0);
			expect(referrers.every((value) => !value)).toBe(true);
			await page.emulateMedia({ reducedMotion: 'no-preference' });
			await page.keyboard.press(deck ? 'ArrowRight' : 'ArrowDown');
			await expect(images).toHaveCount(2);
			await expect(images.first()).toHaveAttribute('alt', 'Crescent moon');
			await page.getByRole('button', { name: 'Style', exact: true }).click();
			const down = page.waitForEvent('download');
			await page.getByRole('button', { name: 'Export HTML' }).click();
			const file = testInfo.outputPath('example.html');
			await (await down).saveAs(file);
			await cp('static/graphics', testInfo.outputPath('graphics'), { recursive: true });
			await page.goto(pathToFileURL(file).href);
			await expect(images).toHaveCount(2);
			await page.keyboard.press('Home');
			await expect(images).toHaveCount(1);
			await images.evaluate((el: HTMLImageElement) => el.decode());
			await page.setViewportSize({ width: 375, height: 720 });
			await expect(images).toHaveCount(1);
			await expect(images).toBeInViewport();
			await page.emulateMedia({ media: 'print' });
			await expect(images).toHaveCount(deck ? 4 : 3);
			await expect.poll(current).toMatch(/observatory-still\.svg$/);
		}
	);
}
