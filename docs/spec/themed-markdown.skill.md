---
name: themed-markdown
description: Use whenever the user asks for a doc, docs, spec, specs, design doc, report, brief, plan, summary, write-up, RFC, ADR, runbook, or similar structured document. Outputs YAML frontmatter + H2-as-tabs + callouts + stat cards + mermaid + linear diagrams + four-class color system; renders to themed HTML via md-converter.
---

# themed-markdown

Deliver a complete Markdown file and any artwork the user requested. The app supplies typography, colors and layout. The reader can open the result immediately and use Edit for small changes.

## When

Default for any structured doc (doc/spec/RFC/ADR/report/brief/plan/runbook/summary). Skip for: code-only, one-liners, chat, scratch.

## Contract

Output:

- starts with valid YAML frontmatter
- uses only constructs below
- applies `class1`–`class4` semantically (you pick which fits)
- never names colors, fonts, sizes, themes, or visual treatments

## Legend

- `req` = required, `opt` = optional
- `≤N` = soft cap, N characters. Over-cap → wraps awkwardly or overflows a fixed UI slot.

## 1 · Frontmatter

```
---
title: Document Title
tags: [tag1, tag2]
date: YYYY-MM-DD
project: Project Name
purpose: Brief description
---
```

| Field     | Status              | Cap          |
| --------- | ------------------- | ------------ |
| `title`   | req                 | ≤40          |
| `tags`    | req (list; `[]` ok) | —            |
| `date`    | opt                 | `YYYY-MM-DD` |
| `project` | opt                 | ≤40          |
| `purpose` | opt                 | ≤40          |
| `graphics` | opt (list) | See §6 |

`date`/`project`/`purpose` → footer meta cards.

## 2 · Structure

| Syntax        | Role                                               | Cap |
| ------------- | -------------------------------------------------- | --- |
| `# Title`     | doc title (opt; falls back to `frontmatter.title`) | —   |
| `## Section`  | sidebar tab                                        | ≤28 |
| `### Heading` | subsection → `<h3>`                                | ≤80 |

H4–H6 ⛔.

**Tab rule:** every H2 = one tab. Content between two H2s belongs to the first. Content between H1 and first H2 is **silently dropped** — put intro under an H2 (e.g. "Overview").

Single-section docs may omit H2s; whole doc = one tab.

**Doc scale:** the app renders every section up-front and re-renders every Mermaid on each tab switch. Aim for ≤25 sections and ≤15 Mermaid diagrams; split larger material.

## 3 · Inline

`**bold**` · `*italic*` · `~~strike~~` · `` `code` `` · `[text](url)`

## 4 · Lists

`-` unordered · `1.` ordered · `- [ ]` / `- [x]` tasks

## 5 · Tables

Standard GFM pipe tables.

```
| Col A | Col B |
|-------|-------|
| Cell  | Cell  |
```

## 6 · Images and header graphics

Use Markdown images under an H2 for figures in the body. Put a figure on
its own line and add an optional quoted caption.

```markdown
![Cross section of the dome](images/dome.svg "The rotating roof")
```

For custom title artwork in any theme, add a `graphics` list to the YAML
header. Each entry needs `src` and `alt`. Use `alt: ""` for a purely decorative
mark. Omit the list to keep the theme's original artwork.

```yaml
---
title: Night shift
tags: [observatory]
graphics:
  - src: graphics/observatory.svg
    alt: An observatory under a star field
    still: graphics/observatory-still.svg
  - src: graphics/moon.svg
    alt: Crescent moon
    section: first-light
  - src: graphics/sun.svg
    alt: Rising sun
    section: first-light
---
```

- Entries without `section` form the default group. Multiple entries appear side by side. Keep the artwork legible at thumbnail size.
- Entries with `section: first-light` replace that group for `## First light`. Use the section slug without `#`. Lowercase the heading, replace runs outside a–z and 0–9 with a hyphen, trim hyphens and use `tab` for an empty slug. Repeated slugs take the next free suffix, starting with `-1`. Quote numeric slugs. Check the rendered link if unsure.
- Use real files and verify every reference. For uploads or pasted text use direct HTTPS image URLs. With a public GitHub document, keep media beside it and use relative paths. For offline HTML, deliver the referenced files in the same relative locations. Never invent a hosted URL or publish assets without permission.
- Prefer original, self-contained SVGs with a viewBox. CSS animation or SVG `animate` and `animateTransform` can run inside an image. Avoid scripts, remote dependencies and raw SVG in Markdown. Serve SVG as `image/svg+xml`. For motion supply a separate `still` URL for print and readers who prefer reduced motion. Give ordinary body images their own reduced-motion behavior.
- Keep private information out of asset URLs. Readers' browsers may request every referenced file on open. The converter does not host or proxy these files.

Check both layouts, all section names and alt text. The complete sample at `/observatory.md` on the converter site uses these assets.

## 7 · Code blocks

Fenced with a language hint:

````
```language
code
```
````

## 8 · Color classes

`class1`–`class4`. Available on callouts, stat cards, mermaid nodes, linear steps. **You choose which class fits each piece based on meaning** — the theme decides the actual colors.

Pattern: one class per semantic role across the doc (e.g. `class1` = primary, `class2` = supporting, `class3` = positive/done, `class4` = caution/warning). Consistency > specific choice.

## 9 · Callouts

```
> [!class1]
> Callout content.
```

Cap: ≤280 (one short paragraph). Class1–class4.

## 10 · Stat cards

````
```stats
:::class1
value: 87%
label: User satisfaction
description: Up 12% from last quarter
:::class2
value: 1.2M
label: Active users
:::class3
value: 4.8
label: App rating
```
````

| Field         | Status | Cap            | Notes                                                   |
| ------------- | ------ | -------------- | ------------------------------------------------------- |
| `value`       | req    | ≤12            | Short token: `87%`, `1.2M`, `Editorial`. Not sentences. |
| `label`       | req    | ≤28            | One short noun phrase.                                  |
| `description` | opt    | one short line | Omit if no signal.                                      |

Layout: 2 per row; trailing odd card spans the row.

## 11 · Diagrams

Choose a `diagram` fence for a finished image, `mermaid` for a flowchart,
or `linear` for a short sequence. Place it under the relevant H2. See
`/diagrams.md` on the converter site for a working example of all three.

### Linked diagram

````markdown
```diagram
src: graphics/spectrum.svg
still: graphics/spectrum-still.svg
alt: A prism splits starlight into bands that reach the detector.
caption: The detector measures the intensity of each band.
```
````

Use a YAML mapping with a direct HTTPS image URL or a relative file path.
Describe the relationship in `alt` even if you supply an optional `caption`.
For an animated image, provide `still` for reduced motion and print. Follow
the asset and privacy rules in §6. The theme frames the graphic and the
file supplies its own colors. Avoid embedding code or SVG markup in the fence.

### Mermaid

Write `mermaid animate` on the opening fence to briefly animate solid
flowchart connections. Plain `mermaid` keeps the standard rendering.


````
```mermaid
graph LR
  A[Start]:::class1 --> B[Middle]:::class2 --> C[End]:::class3
```
````

Class via `:::classN` on nodes. The app injects `classDef` — don't write `classDef`, `fill:`, or any style directive.

Node label cap: ≤24 (Mermaid auto-sizes nodes to fit; long labels balloon them).

**Quote labels with special characters.** Unquoted node text is parsed as Mermaid grammar, not literal text. Any label containing `/`, `(`, `)`, `*`, `[`, `]`, `{`, `}`, `<`, `>`, `#`, `:`, `;`, or a quote **must** be wrapped in double quotes inside the brackets — otherwise the diagram throws _"Syntax error in text"_ and renders nothing. Notably `A[/text/]` is the parallelogram shape, so a literal path like `/lease/mail/*` breaks unless quoted.

```
GOOD:  AD["/admin/user-credentials/"]:::class3
       N["count > 0"]:::class2
BAD:   AD[/admin/user-credentials/]      (parsed as a parallelogram shape → error)
       N[count > 0]                      (> is a grammar token → error)
```

Cylinder/stadium shapes are fine as-is — `DB[(secrets.db)]`, `X([ready])` — quote only the inner _text_, not the shape brackets.

## 12 · Linear

````
```linear
Step 1 :::class1 -> Step 2 :::class2 -> Step 3 :::class3
```
````

Separate steps with `->`. Use `:::classN` for optional classes. Keep each label under 48 characters. Layout depends on the theme and screen width. Use `linear animate` on the opening fence to highlight each step in turn. Both built-in motion options respect reduced motion and stay static in print.

## 13 · Never

- H4–H6
- Blockquotes (except callouts)
- Footnotes
- Raw HTML
- Color/font/size/theme/visual mentions
- Content between H1 and first H2 → silently dropped. Use an H2 ("Overview").
- Comma-separated `tags` → must be a YAML list. `tags: [a, b]` or `tags: []`. Never `tags: a, b`.
- Unquoted Mermaid labels with special characters → wrap the label in double quotes (see §11).

## 14 · Open-in-md-converter badge

For a public GitHub document, emit a one-click badge that opens **this doc** in md-converter. Place it in the preamble — between `# Title` and the first `##` — so it shows on GitHub but is dropped from the rendered page (preamble rule), never cluttering the doc itself.

```markdown
[![Open in md-converter](https://img.shields.io/badge/Open%20in-md--converter-6b46c1?style=flat-square)](https://md-converter.designs-os.com/?url=https://github.com/<owner>/<repo>/blob/<branch>/<path>)
```

- Fill `<owner>/<repo>/<branch>/<path>` with the doc's GitHub location (`<path>` is the file at any subdirectory depth, e.g. `docs/specs/design.md`).
- If the destination is private or unknown, omit the badge.
- Public GitHub repos only — the badge fetches the raw file in the reader's browser (no server/auth).

---

## Minimal example

````markdown
---
title: Quarterly Review
tags: [q1, summary]
date: 2026-03-31
project: Apollo
purpose: One-page summary of Q1 outcomes
---

# Quarterly Review

[![Open in md-converter](https://img.shields.io/badge/Open%20in-md--converter-6b46c1?style=flat-square)](https://md-converter.designs-os.com/?url=https://github.com/<owner>/<repo>/blob/main/quarterly-review.md)

## Headline

We hit the targets we set in January. A few risks for Q2 follow.

> [!class3]
> All three primary KPIs landed above target. No surprises in the operational data.

## Numbers

```stats
:::class3
value: 87%
label: On-time delivery
description: Up from 74% in Q4
:::class1
value: 1,240
label: New customers
:::class4
value: 2
label: P1 incidents
description: Both resolved within 4h
```

## What's next

```linear
Q2 plan :::class1 -> Hiring :::class2 -> Migration :::class3 -> Ship :::class4
```

### Risks

- [ ] Vendor renewal slipping
- [x] Compliance audit completed
- [ ] Hiring backfill
````
