---
title: md-converter
tags: [markdown, themes, svelte, cloudflare]
project: md-converter
purpose: Render themed Markdown into styled, shareable HTML
---

# md-converter

[![Open in md-converter](https://img.shields.io/badge/Open%20in-md--converter-6b46c1?style=flat-square)](https://md-converter.designs-os.com/?url=https://github.com/jedbjorn/md-converter/blob/main/README.md)
[![Unique cloners in the last 14 days](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fjedbjorn%2Fsubfloor%2Fclone-traffic%2Funique-cloners.json&query=%24%5B%27md-converter%27%5D.unique_cloners_14d&label=unique%20cloners%20%2814d%29&color=blue&style=flat-square)](https://github.com/jedbjorn/subfloor/blob/clone-traffic/unique-cloners.json)

A static web app that renders **themed Markdown** into styled, shareable HTML.
Pick a theme, tweak the colors and type, then share it as a link or export
standalone HTML. Conversion runs in the browser without an account. The app deploys
as static assets on Cloudflare. Live at
**[md-converter.designs-os.com](https://md-converter.designs-os.com)**.

> The badge above opens this very README in the app — md-converter rendering
> itself. It works because this file follows the themed-markdown syntax. A plain
> Markdown file without that syntax will **not** render — see
> **Embed your own README with a badge** below for the contract and the skill
> that writes it.

## What it does

![md-converter rendering a themed-markdown document in the dossier theme — H2 sections as tabs down the left rail, a numbered section heading, and a bulleted body](https://raw.githubusercontent.com/jedbjorn/md-converter/main/docs/images/what-it-does.png)

- **Live styling** — open **Style** to filter themes by light or dark, preview
  their fonts and colors, or customize the selected theme.
- **Two layouts** — each `##` section becomes a tab in **Doc** or a slide in
  **Deck**. The selected section stays in view when you switch.
- **Themed-Markdown contract** — YAML frontmatter, H2 tabs, callouts, stat
  cards, mermaid + linear diagrams, and `class1`–`class4` accents.
- **Live editing** — choose **Edit** to write alongside the preview. You can
  also upload Markdown, open a document in a link (`#c=`) or load one from
  public GitHub (`?url=`).
- **Export** — download Markdown, standalone HTML or a theme config.
  **Style → Print / PDF** opens the browser print dialog. Choose **Save as PDF**
  for a file. Documents print all sections. Decks start each slide on a new
  landscape page and let long slides continue onto another sheet.

## Give the authoring guide to your agent

Point your agent at `/themed-markdown.skill.md` on the running app or hand it
[the guide](docs/spec/themed-markdown.skill.md). Ask it to write the document,
create the artwork, and check the references. [Night shift](static/observatory.md)
is a complete example with [local assets](static/graphics).

All themes support a `graphics` list in the YAML header. For example, a document
with a `## First light` section can use the following fields.

```yaml
graphics:
  - src: graphics/observatory.svg
    alt: An observatory under a star field
    still: graphics/observatory-still.svg
  - src: graphics/sun.svg
    alt: Sunrise
    section: first-light
```

Use a direct HTTPS image URL for pasted or uploaded documents. For GitHub
sources, paths resolve relative to the Markdown file. The example uses files
served by this app. An upload cannot read neighbouring files on your computer.
For offline HTML, keep relative assets beside the export in matching folders.
External URLs stay linked and can contact their hosts when a reader opens the
page. The browser renders SVG as an image. Self-contained CSS and SVG animation
are supported. Supply a separate `still` for print and reduced motion.

Images sharing a section appear side by side and replace the default group
on that tab or slide. For a full-size figure, use ordinary Markdown image
syntax under the relevant heading.

## Diagrams

For a finished diagram, use a `diagram` fence with YAML fields under any H2.
Use a direct HTTPS URL for a remote image. The browser requests it from the
host without sending a referrer. HTML exports retain the link. Include a
`still` image for print and reduced motion when supplying an animated SVG.

````markdown
```diagram
src: graphics/spectrum.svg
still: graphics/spectrum-still.svg
alt: A prism splits starlight into bands that reach the detector.
caption: The detector measures the intensity of each band.
```
````

For diagrams drawn locally, add `animate` after `mermaid` or `linear` on
the opening fence. Motion briefly traces solid flowchart connections or
highlights each step in order. It runs only on screen when the reader
allows motion. See [all three examples](static/diagrams.md).

## Try a theme

Choose **Edit** to change the starter text. Keep the header with `title` and
`tags`. When you paste plain Markdown, **Add header** supplies those fields.
While a header is incomplete, the preview keeps the last valid document.
**Revert** restores the text from when you opened the editor. **Done** closes
the editor. Save your work with **Download .md** or Ctrl/Cmd+S in the editor
before leaving. The app keeps edits in memory and has no draft autosave.

In **Style → Colors**, check the text, secondary text and accent against the
main background. The 4.5:1 target covers normal text. These three checks
cannot determine the accessibility of an entire document.

To keep several custom styles, enter a **Theme file name** near the bottom
of **Style**, choose **Export config** and use **Import config** to restore
any file. JSON files hold only the theme ID, color and font overrides, and
format version. **Remember this style on this device** saves one such config
in localStorage. It starts off for new visitors. An existing saved style
remains enabled until you uncheck the option, which removes the entry.

| Light theme                          | Best for                       | Design                                               |
| ------------------------------------ | ------------------------------ | ---------------------------------------------------- |
| [Drafting](docs/images/drafting.png) | Engineering notes and diagrams | Blue grid, numbered sections and IBM Plex            |
| [Canopy](docs/images/canopy.png)     | Field notes and reading guides | Mint paper, leaf markers and Fraunces headings       |
| [Sorbet](docs/images/sorbet.png)     | Talks and creative briefs      | Lilac paper, bold Syne headings and offset borders   |
| [Riviera](docs/images/riviera.png)   | Travel guides and itineraries  | Illustrated coast, ivory paper and italic serif type |

The other light themes are Editorial, Bauhaus, Risograph, Almanac and Manuscript.
For a dark background, choose Terminal, Atelier, Dossier, Neon Grid or Exposé.
Switching themes clears custom overrides. **Export config** saves your colors
and type choices for reuse. Configs accept hex colors and comma-separated font
families. The importer skips unsupported values such as CSS expressions.

## Embed your own README with a badge

Because the app reads any public GitHub document, you can drop a one-click
"Open in md-converter" badge into your own project. Readers click it and your
doc renders, themed, in the app:

```markdown
[![Open in md-converter](https://img.shields.io/badge/Open%20in-md--converter-6b46c1?style=flat-square)](https://md-converter.designs-os.com/?url=https://github.com/<owner>/<repo>/blob/main/README.md)
```

Swap `<owner>/<repo>` for your repository. The badge can point at **any doc in
your repo**, not just the root `README.md` — change the `blob/main/README.md`
tail to the file's path (e.g. `blob/main/docs/architecture.md`). See
[The ?url= deep link](#the-url-deep-link) for subdirectory, branch, and tag
forms.

**One requirement: the document must follow the themed-markdown syntax.**
md-converter does **not** render arbitrary Markdown — a file that doesn't
conform is refused ("Could not load the document from this link"). A
conforming doc must:

- start with a YAML frontmatter block carrying a `title` and a `tags` array;
- put all content under `##` (H2) sections — each H2 becomes a tab, and any
  preamble before the first H2 is dropped;
- use only the contract's constructs (callouts, stat cards, linear/mermaid
  diagrams, `class1`–`class4`) and never hard-code colors, fonts, or themes.

| Field                          | Status   |
| ------------------------------ | -------- |
| `title`                        | required |
| `tags`                         | required |
| `date` / `project` / `purpose` | optional |

**The skill writes it for you — doc and badge.** The full authoring contract
ships as a downloadable _skill_ — a single instruction file you hand to an AI
assistant (or follow yourself). It emits a doc that conforms to the contract
**and the matching "Open in md-converter" badge** for that doc (skill §14), so
you get both in one shot:

- **[Download the themed-markdown skill](https://raw.githubusercontent.com/jedbjorn/md-converter/main/docs/spec/themed-markdown.skill.md)**
  (raw `.md`), or browse it [in the repo](docs/spec/themed-markdown.skill.md).
- Or click **Download Skill for AI** inside the app (Style sidebar) for the same file.

This README itself follows the contract — that's why its own badge renders.

## The ?url= deep link

```
https://md-converter.designs-os.com/?url=<github-document-url>
```

The `url` param takes the GitHub address of **any single document** — the exact
URL you see in your browser when viewing that file on GitHub. Copy it, paste it
after `?url=`. It is **not** limited to a repo's root `README.md`: a file in a
subdirectory, nested any number of folders deep, or on a different branch, tag,
or commit all work, because the part after the ref is just the file's path in
the repo.

| Where the doc lives  | URL to pass                                                           |
| -------------------- | --------------------------------------------------------------------- |
| Repo root            | `https://github.com/<owner>/<repo>/blob/main/README.md`               |
| A subdirectory       | `https://github.com/<owner>/<repo>/blob/main/docs/architecture.md`    |
| Nested deeper        | `https://github.com/<owner>/<repo>/blob/main/docs/specs/v2/design.md` |
| On another branch    | `https://github.com/<owner>/<repo>/blob/release-2.0/CHANGELOG.md`     |
| At a tag or commit   | `https://github.com/<owner>/<repo>/blob/v1.4.0/README.md`             |
| Raw host (also fine) | `https://raw.githubusercontent.com/<owner>/<repo>/main/docs/spec.md`  |

The general form is `…/blob/<ref>/<path>`, where `<ref>` is a branch, tag, or
commit SHA and `<path>` is the file's location at any subdirectory depth. The
single rule: **link a file, not a folder** — a bare repo or directory page (no
`/blob/<ref>/<file>`) is refused.

A `github.com` `/blob/` or `/raw/` link is normalized to the raw host before
fetching. The app is a static site, so the fetch runs in your browser against
`raw.githubusercontent.com` (which is CORS-permissive) — there is no server leg
and no SSRF surface. Non-GitHub hosts, non-`https` URLs, folder/repo pages, and
documents that don't follow the themed-markdown syntax are refused; for the
last case, rewrite the doc against the contract (download the skill above).

## Share what you're viewing

**Copy share link** includes the selected section, layout and built-in theme.
Use **Export HTML** to preserve custom colors and fonts. The downloaded file
contains the styles, navigation and rendered diagrams. Web fonts and linked
media still need network access.

- An unedited GitHub document keeps a `?url=` link. Opening it fetches the
  live file. Editing it produces a local copy. Its share link includes the
  updated text and original repository path to resolve relative media.
- Local copies use the URL fragment (`#c=`, gzip + base64url). Browsers omit
  the fragment from HTTP requests. **Anyone with the full link can read
  the text.** Clipboard and history may retain it. Older `?c=` links still
  work and send their query to the host. Keep private documents out of
  share links. Share a file directly for large documents.

## Develop

Use the Node 22 release selected by `.nvmrc` (at least 22.17).

```sh
npm ci
npm run dev
npm run verify     # formatting, Svelte diagnostics, Vitest and static build
npx playwright install chromium --only-shell
npm run test:e2e   # starts a local preview of the last build
npm audit
```

The Checks workflow runs on pull requests and pushes to main. It also checks
for high or critical npm advisories. Dependabot proposes weekly updates.
When adding a theme, create `src/themes/<id>/tokens.json` and `styles.css`,
then add its id to `themeIds` in `src/lib/themes/types.ts`. CSS variables come
from the token file. Verify both layouts and the HTML download.

Deploys as Cloudflare static assets — see [`docs/deploy.md`](docs/deploy.md).
Stack: SvelteKit (static adapter), markdown-it, mermaid, Cloudflare Workers
assets.

## More projects

md-converter is part of [Designs/OS](https://designs-os.com). Other open-source projects by the same author:

- **[FAI Browser](https://jedbjorn.github.io/fai-browser/)** — lets a coding agent work in one browser tab you approve, with permission levels, secret redaction and compact page summaries. ([source](https://github.com/jedbjorn/fai-browser))
- **[Subfloor](https://subfloor.designs-os.com)** — a standing team of coding agents for your Git repository, with durable identity, memory, specs and handoffs, run through your coding harness. ([source](https://github.com/jedbjorn/subfloor))
- **[RST](https://jedbjorn.github.io/rst-c/)** — a native Revit add-in for curated ribbon profiles: admins build them, users load them with one click. ([source](https://github.com/jedbjorn/rst-c))
- **[Gantt-It](https://jedbjorn.github.io/gantt-it/)** — a Revit add-in that draws Gantt charts in your project, ready to place on sheets. ([source](https://github.com/jedbjorn/gantt-it))
- **[Splash-It](https://jedbjorn.github.io/splash-it/)** — a Revit add-in that colors view tabs by file, so open models and families are easy to tell apart. ([source](https://github.com/jedbjorn/splash-it))
- **[Storybench](https://github.com/jedbjorn/storybench)** — a local workspace for developing videos with an AI production agent.
- **[AnJ Cloud](https://jedbjorn.github.io/anj-cloud/)** — household file sync from a gateway you host yourself, with clients for Linux, macOS, Windows and Android. ([source](https://github.com/jedbjorn/anj-cloud))
- **[Pick-It](https://jedbjorn.github.io/pick-it/)** — a Revit add-in that picks any colour on screen, shows its RGB values on the ribbon button and adds it to Revit's custom colours. ([source](https://github.com/jedbjorn/pick-it))

## License

[MIT](LICENSE) © 2026 jedbjorn.
