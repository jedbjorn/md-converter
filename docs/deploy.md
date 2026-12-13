---
title: Release md-converter
tags: [operations, releases]
---

## What ships where

| Destination                                                                                               | Files                                     | Published by                                                    |
| --------------------------------------------------------------------------------------------------------- | ----------------------------------------- | --------------------------------------------------------------- |
| [Converter](https://md-converter.designs-os.com/) and [guide](https://md-converter.designs-os.com/guide/) | SvelteKit prerendered output in `build/`  | Cloudflare Workers Static Assets, configured by `wrangler.toml` |
| [GitHub mirror](https://jedbjorn.github.io/md-converter/)                                                 | Generated `static/guide/` only            | [GitHub Pages workflow](../.github/workflows/pages.yml)         |
| [Repository](https://github.com/jedbjorn/md-converter)                                                    | README, documentation and linked examples | GitHub from `main`                                              |

Cloudflare serves the canonical pages. GitHub Pages publishes a separate copy that points search engines back to the same URLs on md-converter.designs-os.com. A green check on a pull request confirms the checks that ran. Verify each affected public URL after merging.

## Verify the release

Use a clean checkout and Node 22.17 or newer in the Node 22 line. The dependency lockfile and `.nvmrc` are in the repository root.

```bash
npm ci
npm run verify
npx playwright install --with-deps chromium --only-shell
npm run test:e2e
npm audit --audit-level=high
```

`npm run verify` checks formatting, Svelte types and unit tests, then builds the app. Playwright starts a preview of that build. On a machine with Chromium installed, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to the browser executable to skip the install step.

Open a pull request against `main`. Check the [verification workflow](../.github/workflows/checks.yml), the visual review report and any Pages checks. If visual QA reports that it skipped the review, inspect the affected views on desktop and phone. Repeat verification on the merged revision if its tree differs from the tested tree.

## Publish the converter

The app includes the downloadable [authoring guide](https://md-converter.designs-os.com/themed-markdown.skill.md), starter, `llms.txt` and files in `static/`. Changes to these files require an app build. README and guide links that load Markdown from GitHub follow the referenced revision.

1. Check out the merged commit. Build and verify it as above. Confirm the production account with `npx wrangler whoami` using an authenticated Wrangler session.
2. Check the current deployment and record the serving **version ID** for rollback. Compare the public build marker with the local one. If they already match, proceed to the smoke test.
3. Review the dry run for the `md-converter` Worker. Only the files in `build/` should ship.

```bash
npx wrangler deployments list --name md-converter
curl -fsS https://md-converter.designs-os.com/_app/version.json
cat build/_app/version.json
npx wrangler deploy --dry-run
```

Publish the verified build from the same directory. `make deploy` runs another build first, which can change the version marker.

```bash
revision=$(git rev-parse --short HEAD)
npx wrangler deploy --message "md-converter $revision" --tag "$revision"
```

Cloudflare manages the existing custom domain under the Worker's **Settings → Domains & Routes**. Keep the application domain pointed at the Worker.

## Publish the project site

The Pages source in **Settings → Pages** is **GitHub Actions**. The verification check builds and tests the guide on pull requests. The Pages workflow publishes it from `main` when the site or workflow changes. Run the workflow manually on `main` to republish. It needs no Cloudflare credentials.

Run `npm run build:guide` to generate `static/guide/` from the templates in `site/`, the README prompt, theme palettes and `docs/guide.md`. Both `npm run dev` and `npm run build` run this step automatically on startup. Rebuild after edits.

Preview locally with `python3 -m http.server 4180 --bind 127.0.0.1 --directory static/guide`. Open `http://127.0.0.1:4180/`. Use relative asset paths so the same files work under `/md-converter/` and from disk. Keep all private drafts and review output outside `site/`.

When themes change, update the document and deck screenshots in `site/media/`. Capture [Light into data](../static/diagrams.md) at 1220 × 875 with reduced motion enabled. Keep the same section and viewport across all themes so readers can compare them.

## Check the live release

Run these comparisons from the verified app checkout. Cloudflare can insert extra markup into HTML responses. Compare static assets byte for byte and check the canonical URL in each served page.

```bash
set -eo pipefail
app=https://md-converter.designs-os.com
for file in _app/version.json themed-markdown.skill.md llms.txt diagrams.md observatory.md graphics/spectrum.svg guide/app.js guide/styles.css; do
  curl -fsSL "$app/$file" | cmp - "build/$file"
done
for path in guide/ guide/markdown/; do
  curl -fsSL "$app/$path" | grep -F "rel=\"canonical\" href=\"$app/$path\""
done
```

- On the project site, switch themes and layouts and follow the example link. Confirm the converter opens the selected view.
- Open the [README in the app](https://md-converter.designs-os.com/?url=https://github.com/jedbjorn/md-converter/blob/main/README.md). Check its artwork and follow a relative link to the guide. GitHub may briefly cache branch URLs. Substitute the merge SHA for `main` to check an exact revision.
- Upload the [tour](themed-examples/converter-spec.md). Try **Edit**, both layouts, a light and a dark theme, and keyboard navigation. Test a narrow viewport.
- Export HTML and open it from disk. Check diagrams, links and navigation. Review print preview with background graphics disabled.

## Roll back

For the app, confirm the previous version ID from `wrangler deployments list` and run `npx wrangler rollback VERSION_ID --name md-converter`. Check the public build marker and repeat the smoke test against the restored revision.

For Pages or repository documentation, revert the affected changes through a pull request. Confirm the Pages deployment completed if the site changed. Record the affected commit, the restored version and the verification result in the release thread.
