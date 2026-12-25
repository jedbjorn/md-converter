---
title: md-converter technical reference
tags: [architecture, markdown, themes, testing]
project: md-converter
purpose: Maintain the parser, renderer and exports
---

# md-converter technical reference

## Application structure

SvelteKit prerenders the site with `@sveltejs/adapter-static`. The initial page
shows [the starter document](../../src/lib/fixtures/demo.md). After hydration,
[the page component](../../src/routes/+page.svelte) loads any linked source
and coordinates the editor, style panel, navigation and downloads. Conversion
runs in the browser.

See the [user guide](../guide.md) for workflows and the
[authoring guide](https://md-converter.designs-os.com/themed-markdown.skill.md)
for syntax. The in-app skill download and the prerendered guide route both
read `docs/spec/themed-markdown.skill.md`.

| Change                                 | Start in                                                             |
| -------------------------------------- | -------------------------------------------------------------------- |
| Markdown syntax and section boundaries | `src/lib/parser/`                                                    |
| Preview updates and unsaved edits      | `src/lib/editor/MarkdownEditor.svelte` and `src/routes/+page.svelte` |
| HTML, layouts, graphics and navigation | `src/lib/renderer/`                                                  |
| Palettes, styles and controls          | `src/themes/`, `src/lib/themes/` and `src/lib/sidebar/`              |
| GitHub documents and compressed links  | `src/lib/remote/` and `src/lib/inline/`                              |
| HTML and style downloads               | `src/lib/export/`                                                    |

## Parsing and editing

[parse()](../../src/lib/parser/index.ts) returns an intermediate representation
(`IR`) containing `frontmatter`, `title` and ordered `tabs`. Both layouts
consume the same object.

1. `extractFrontmatter()` reads the leading YAML block with js-yaml. It requires a nonempty string `title` and a `tags` array. The document footer displays any supplied `date`, `project` and `purpose`.
2. A shared markdown-it parser enables linkification and disables raw HTML. Plugins convert recognized blocks into tokens with structured metadata. Unrecognized fences remain code.
3. `splitTabs()` removes top-level H1 headings and uses the first as the display title when present. Each top-level H2 starts a section. Content before the first H2 is discarded. With no H2, the body becomes one section with slug `main`. Nested headings stay in their enclosing blocks.
4. Each tab holds its heading, slug and tokens. H2 tabs also record the zero-based heading line in the original file, including frontmatter. To form a slug, lowercase the heading, replace runs outside `a-z` and `0-9` with a hyphen, then trim outer hyphens. The fallback is `tab`. Collisions get the next unused suffix, starting at `-1`.

The editor keeps the draft separate from the last valid source. After 180 ms
without input, it parses the draft and selects the section containing the
caret. A parse error leaves the previous preview intact. **Revert** restores
the text from when the editor opened. **Download .md** saves the draft,
including any invalid text. Drafts live in memory.

## Rendering and navigation

[renderTokens()](../../src/lib/renderer/render-html.ts) produces the HTML that
Svelte inserts with `{@html}`. Escape user text and attributes in custom rules.
When adding syntax, update the plugin, token types, renderer, tests and
authoring guide together.

| Input                                                    | Rendered structure                                                                  |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Blockquote starting with `[!class1]` through `[!class4]` | `.callout.callout-classN` containing the quote body                                 |
| `stats` fence                                            | `.stats` containing `.stat-card.classN` with value, label and optional description  |
| `linear` fence                                           | `.linear` containing one `.linear-step` per `->` step, with optional `.classN`      |
| Task bullets                                             | `.task-list` and display-only `.task-checkbox` spans with `.done` for checked items |
| Table                                                    | `.table-scroll > table` to contain horizontal overflow                              |
| Standalone image, optionally linked                      | `figure.md-figure` with the image title as an optional caption                      |
| Bare video URL or GitHub attachment                      | `.video-wrap` with a player and a printable link                                    |

**Doc** keeps every section in `.main > .tab-panel` inside `.layout`. Its
`.tab-nav button[data-tab]` values match the panels' slug IDs. The heading
and panel expose a one-based `data-tab-index` padded to two digits. Up, Down,
Page Up and Page Down stop at the ends.

**Deck** uses `.deck-root` with `.deck > .slide` sections in the same order as
the `.deck-dock-item` buttons. Left and Right wrap around. Space advances.
Home and End select the first and last section in either layout.

Keep the IDs, DOM order, `.active` classes and `aria-current` states in sync.
The app derives the slide index from the active slug, so changing layout
preserves the section. [navigation.js](../../src/lib/renderer/navigation.js)
also runs inside exported HTML. Keep it free of imports.

## Graphics and diagrams

**Section artwork** comes from the YAML `graphics` list. Each item requires
`src` and a string `alt`, which may be empty for decoration. Optional `section`
values must match generated slugs. Items without a section form the default
group. A section's own group replaces the entire default group.

[Graphics.svelte](../../src/lib/renderer/Graphics.svelte) emits `.md-graphics`.
Desktop Doc switches sidebar groups using `data-section` and `hidden`. Narrow
and split Doc views show the art within each panel. Deck places it in
`.deck-head`. See [Night shift](../../static/observatory.md).

**Linked diagrams** use a `diagram` fence containing YAML. They share the
graphics image validator, require descriptive alt text and accept an optional
caption. The output is a `figure.md-diagram.mermaid-wrap`. Both image forms
accept relative paths or direct HTTPS URLs, use `referrerpolicy="no-referrer"`
and can supply a `still` image for print and reduced motion.

**Mermaid** uses a distinct `.mermaid` node inside `.mermaid-wrap`.
[renderMermaidAll()](../../src/lib/renderer/mermaid.ts) loads the runtime on
demand, saves the source in `data-original` and serializes renders because
Mermaid configuration is global. It uses strict mode and injects theme
`classDef` rules after the declaration only for supported grammars. A hidden
measurement element gives unopened sections usable inline SVGs. A failed
diagram falls back to its source text.

The `animate` suffix enables brief CSS effects on solid Mermaid flowchart
edges or successive linear steps. They run only in active sections on
screens with no reduced-motion preference. See [Light into data](../../static/diagrams.md).

## Theme system

[themeIds](../../src/lib/themes/types.ts) defines the picker order and the
`ThemeId` type. IDs also appear in shared URLs and saved configurations.
Keep published IDs stable. [The registry](../../src/lib/themes/index.ts)
loads each theme's files eagerly with Vite and generates the following
`:root` custom properties from `tokens.json`.

| Token group    | Required keys                                    |
| -------------- | ------------------------------------------------ |
| Surfaces       | `bg`, `bg-2`, `bg-3`                             |
| Text and rules | `text`, `text-soft`, `rule`, `rule-soft`         |
| Accents        | `accent`, `class1`, `class2`, `class3`, `class4` |
| Typography     | `font-display`, `font-body`, `font-mono`         |

### Add a theme

1. Create `src/themes/<id>/tokens.json` and `styles.css`. Use [Drafting](../../src/themes/drafting/tokens.json) as a starting point. Set `name`, the native `mode` (`light` or `dark`), `palettes` with a complete `light` and `dark` set, `typography` and an optional `fontsHref`. Use hex colors and font stacks with fallback families. Add new faces to [fonts.ts](../../src/lib/sidebar/fonts.ts) to make them selectable in other themes.
2. Append the ID to `themeIds`. To reuse [light-base.css](../../src/themes/light-base.css), also add the ID to the list in `loadTheme()`. Otherwise provide the complete visual styling.
3. Consume the generated variables, for example `color: var(--text)`. Define content rules under `:is(.tab-panel, .deck-body)` to cover both layouts and leave the editing controls alone. Derive tints from the palette with `color-mix()`. For a value that suits only one mode, set a variable under `:root[data-mode='light']` or `:root[data-mode='dark']`. For bundled artwork, add `artwork.svg` and use `var(--artwork)` as a CSS image. The registry embeds it as a data URL.
4. Update the theme count in [converter.spec.ts](../../test/converter.spec.ts). Check both modes and both layouts on desktop, mobile and in the editor. Verify exported HTML, print, and the contrast of text and accents on each surface.

Screen styles load in order from `base.css`, `deck.css`, the optional shared
base and the theme stylesheet. Token declarations remain available to
`print.css`. The Style panel writes live overrides to the root element.
Choosing a theme clears overrides. The contrast panel compares `text`,
`text-soft` and `accent` against an opaque `bg`.

## Sources and share links

The page checks for inline content before fetching a GitHub file. The
`t` query parameter selects a built-in theme. `m=light` or `m=dark` selects
its mode and is written only when that is not the native one. `l=deck`
selects slides. Doc is the default. Share links omit custom colors and fonts.

| Source                         | Link behavior                                                                                                                                     |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unedited GitHub file           | `?url=<encoded-file-url>&t=<id>#<slug>` fetches the source on each load.                                                                          |
| Upload, starter or edited copy | `?t=<id>#c=<payload>&section=<slug>` carries UTF-8 Markdown compressed with gzip and encoded as unpadded base64url. Legacy `?c=` links also load. |

[Remote validation](../../src/lib/remote/index.ts) accepts HTTPS file URLs on
`raw.githubusercontent.com` and `/blob/` or `/raw/` file links on `github.com`
or `www.github.com`. The browser fetches from `raw.githubusercontent.com`.
[Link rewriting](../../src/lib/remote/links.ts)
resolves relative media against the source repository, routes relative
Markdown links through the converter and sends other file links to GitHub.
An edited GitHub copy retains the public file path as `base` in the fragment
for relative references.

After an inline load, the page replaces the payload with the active slug.
Use **Copy share link** to regenerate it. The app declines links over 16,000
characters. Fragments stay out of HTTP requests, but anyone with the full
link can decode the document. Linked media and fonts can contact their hosts.

## Exports and print

**Style configuration** uses the version 1 JSON shape
`{ version, theme, colorOverrides, fontOverrides }`. `colorOverrides` applies
to the native palette. Optional `mode` and `alternateColorOverrides` hold a
non-native mode and the custom colors of the other palette. [Config validation](../../src/lib/export/json-config.ts)
rejects unsupported versions and unknown themes, then filters override keys
and values. Opt-in persistence uses `md-converter-config-v1` in local storage.
Opening a shared view preserves the reader's saved preferences.

**Export HTML** waits for pending diagram work and captures the active
layout root's `outerHTML`, including every section. [The exporter](../../src/lib/export/html-export.ts)
inlines CSS, validated overrides and navigation. The file runs without
SvelteKit or Mermaid. Web fonts and linked media remain external. Keep
relative assets alongside the file at the referenced paths.

**Print / PDF** waits for diagrams and fonts, then calls `window.print()`.
[Print styles](../../src/lib/renderer/print.css) hide controls and show every
section. Doc prints the default graphics once and section overrides beside
their headings. Deck requests landscape paper and starts each slide on a
new page. Long slides can continue onto another sheet.

## Verification

Use the Node 22 line selected by `.nvmrc` with version 22.17 or newer.
Run these commands from the repository root.

```sh
npm ci
npm run verify
npx playwright install chromium --only-shell
npm run test:e2e
npm audit --audit-level=high
```

`verify` checks Prettier and Svelte types, runs Vitest and builds the static
site. Playwright starts a preview of that build, so rebuild after code changes.
Browser tests cover editing, sharing, navigation, graphics, motion, standalone
files and PDF pagination. See [CI checks](../../.github/workflows/checks.yml)
and the [deployment guide](../deploy.md).
