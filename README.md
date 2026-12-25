---
title: md-converter
tags: [markdown, slides, agents]
project: Designs/OS
purpose: One Markdown file for documents and slides
---

# md-converter

[![Open in md-converter](https://img.shields.io/badge/Open%20in-md--converter-6b46c1?style=flat-square)](https://md-converter.designs-os.com/?url=https://github.com/jedbjorn/md-converter/blob/main/README.md)
[![Unique cloners in the last 14 days](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fjedbjorn%2Fsubfloor%2Fclone-traffic%2Funique-cloners.json&query=%24%5B%27md-converter%27%5D.unique_cloners_14d&label=unique%20cloners%20%2814d%29&color=blue&style=flat-square)](https://github.com/jedbjorn/subfloor/blob/clone-traffic/unique-cloners.json)

## From Markdown to slides

Give your agent a brief and the [authoring guide](https://md-converter.designs-os.com/themed-markdown.skill.md). Open the Markdown it writes as a **document** or a **slide deck**. Each `##` heading becomes a tab or a slide. You can change the theme, fix a line and export HTML or PDF in your browser.

**[Open the app](https://md-converter.designs-os.com/)** · [Browse all 14 themes](https://md-converter.designs-os.com/guide/) · [See the release tour](https://md-converter.designs-os.com/?t=canopy&url=https://github.com/jedbjorn/md-converter/blob/main/docs/themed-examples/converter-spec.md) · [Read the user guide](https://md-converter.designs-os.com/guide/markdown/)

[![An animated spectrum diagram in the Drafting theme. Starlight passes through a prism to a detector.](docs/images/signal-path.png)](https://md-converter.designs-os.com/?t=drafting&url=https://github.com/jedbjorn/md-converter/blob/main/static/diagrams.md)

## Try the release

Open a working example, then use **Style → Layout** to switch views without losing your place.

| Example                                                                                                                                                              | What to try                                                                                         | Markdown                                         |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| [Night shift · Riviera](https://md-converter.designs-os.com/?t=riviera&url=https://github.com/jedbjorn/md-converter/blob/main/static/observatory.md)                 | Watch the stars move. Select **First light** to replace the illustration with two smaller graphics. | [Source](static/observatory.md)                  |
| [Light into data · Dossier deck](https://md-converter.designs-os.com/?t=dossier&l=deck&url=https://github.com/jedbjorn/md-converter/blob/main/static/diagrams.md)    | Press → to compare a linked SVG, a Mermaid flowchart and a linear sequence.                         | [Source](static/diagrams.md)                     |
| [Release tour · Canopy](https://md-converter.designs-os.com/?t=canopy&url=https://github.com/jedbjorn/md-converter/blob/main/docs/themed-examples/converter-spec.md) | Switch between light and dark, edit a section and print the whole document.                         | [Source](docs/themed-examples/converter-spec.md) |

All 14 themes have a **light and a dark mode**. The sun and moon button at the top switches between them. Try [Drafting](https://md-converter.designs-os.com/?t=drafting#flow) for diagrams, [Canopy](https://md-converter.designs-os.com/?t=canopy) for reading, [Sorbet](https://md-converter.designs-os.com/?t=sorbet&l=deck#by-the-numbers) for a talk or [Riviera](https://md-converter.designs-os.com/?t=riviera) for a journal.

## Start with your agent

Copy this prompt and attach your notes. The agent writes the file in your own tools. The converter needs no account or AI key.

```text
Read https://md-converter.designs-os.com/themed-markdown.skill.md
Turn my notes into a ready-to-open brief.md for md-converter.
Lead with the decision. Give each major idea a short H2 heading.
Use a Mermaid flowchart if it clarifies a process. Use only facts
from my notes and flag open questions. Validate the header and links.
Return the Markdown file. Keep it private.
```

Open **Style → Upload markdown** and select `brief.md`. To make a small change, choose **Edit**. Save the source with **Download .md** before closing the tab.

If your agent works offline, give it [the guide from this repo](https://github.com/jedbjorn/md-converter/blob/main/docs/spec/themed-markdown.skill.md) or choose **Style → Download Skill for AI**. Tools can discover the guide and examples through [llms.txt](https://md-converter.designs-os.com/llms.txt).

## Write it yourself

Open **Edit**, replace the starter text with this file and choose **Done**.

```markdown
---
title: Field notes
tags: [travel]
---

## On the ridge

We counted three lights beyond the pass.

## Next trip

- [x] Mark the route
- [ ] Pack a spare battery
```

The YAML header needs a text `title` and a `tags` list. An empty list (`[]`) works. If your text has no header, paste it into **Edit** and choose **Add header**. Put introductory text under the first `##` so it appears in the converter.

## Choose an output

| Goal                   | Action                      | What you get                                                                                                  |
| ---------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Keep editing           | **Edit → Download .md**     | The source, including references to artwork                                                                   |
| Send a styled copy     | **Style → Export HTML**     | Navigation, theme overrides and rendered Mermaid diagrams. Linked assets and web fonts may need a connection. |
| Print or save a PDF    | **Style → Print / PDF**     | All document sections or landscape slides through the browser print dialog                                    |
| Share a view           | **Style → Copy share link** | The section, layout, built-in theme and mode, plus a GitHub URL or the compressed document                    |
| Reuse colors and fonts | **Style → Export config**   | A named JSON file you can import into another document                                                        |

**Drafts stay in memory.** Anyone with a full share link can read its contents. External images, videos and fonts can contact their hosts. See [sharing and privacy](docs/guide.md#sharing-and-privacy) before distributing sensitive work.

## Documentation

- [User guide](docs/guide.md) covers themes, keyboard shortcuts, GitHub links, the README badge and troubleshooting.
- [Authoring guide](https://md-converter.designs-os.com/themed-markdown.skill.md) gives agents the exact syntax for callouts, cards, media and diagrams.
- [Technical reference](docs/spec/specification%20for%20MD%20to%20HTML%20Converter.md) describes the parser, renderer, theme API and exports.
- [Deployment guide](docs/deploy.md) covers verification, Cloudflare Workers and rollback.

## Develop

Use Node 22.17 or newer in the Node 22 line selected by `.nvmrc`. Run `npm ci` and `npm run dev` to start SvelteKit locally.

```sh
npm run verify
npx playwright install chromium --only-shell
npm run test:e2e
npm audit --audit-level=high
```

The [public theme gallery](https://md-converter.designs-os.com/guide/) and [searchable user guide](https://md-converter.designs-os.com/guide/markdown/) build from `site/`, the prompt above and [docs/guide.md](docs/guide.md). Run `npm run build:guide` after editing them. Open `static/guide/index.html` on disk to review the result.

`npm run verify` checks formatting and Svelte types, runs unit tests and builds the static site. The browser suite starts a preview of that build. See [Checks](.github/workflows/checks.yml) for CI and [the theme instructions](docs/spec/specification%20for%20MD%20to%20HTML%20Converter.md#theme-system) for adding a design.

## More projects

md-converter is part of [Designs/OS](https://designs-os.com). Explore other projects by the same author.

- **[FAI Browser](https://fai-browser.designs-os.com/)** — lets a coding agent work in one browser tab you approve, with permission levels, secret redaction and compact page summaries. ([source](https://github.com/jedbjorn/fai-browser))
- **[Subfloor](https://subfloor.designs-os.com)** — a standing team of coding agents for your Git repository, with durable identity, memory, specs and handoffs, run through your coding harness. ([source](https://github.com/jedbjorn/subfloor))
- **[RST](https://rst-c.designs-os.com/)** — a native Revit add-in that lets admins share ribbon profiles with their teams. ([source](https://github.com/jedbjorn/rst-c))
- **[Gantt-It](https://gantt-it.designs-os.com/)** — a Revit add-in that draws Gantt charts in your project, ready to place on sheets. ([source](https://github.com/jedbjorn/gantt-it))
- **[Splash-It](https://splash-it.designs-os.com/)** — a Revit add-in that colors view tabs by file, so open models and families are easy to tell apart. ([source](https://github.com/jedbjorn/splash-it))
- **[Storybench](https://designs-os.com/storybench/)** — plan videos and slides together, then review each draft with your coding agent. ([source](https://github.com/jedbjorn/storybench-next))
- **[AnJ Cloud](https://anj-cloud.designs-os.com/)** — household file sync from a gateway you host yourself, with clients for Linux, macOS, Windows and Android. ([source](https://github.com/jedbjorn/anj-cloud))
- **[Pick-It](https://pick-it.designs-os.com/)** — a Revit add-in that picks any colour on screen, shows its RGB values on the ribbon button and adds it to Revit's custom colours. ([source](https://github.com/jedbjorn/pick-it))

## License

[MIT](LICENSE) © 2026 jedbjorn.
