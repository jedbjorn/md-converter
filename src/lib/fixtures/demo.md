---
title: md-converter
tags: [markdown, guide]
project: md-converter
purpose: A starter document
---

# md-converter

## Overview

Turn one Markdown file into a document or a slide deck. [Compare all 14 themes](https://md-converter.designs-os.com/guide/) or open **Style** to try one here, then switch to **Deck** to see how each section becomes a slide.

### Make it yours

Give your agent the [authoring guide](https://md-converter.designs-os.com/themed-markdown.skill.md) and your notes. Open the resulting file with **Style → Upload markdown**. Choose **Edit** for quick fixes and **Download .md** to save them.

> [!class1]
> Start each section with `##`. Jump to [By the Numbers](#by-the-numbers) to see stat cards, or visit [Flow](#flow) for diagrams.

> [!class3]
> Open **Style** to export HTML or choose **Print / PDF** for a paper copy. A share link carries the built-in theme, layout and current section.

## By the Numbers

```stats
:::class1
value: 1
label: Markdown file
description: Shared by every theme
:::class2
value: 2
label: Layouts
description: Document and deck
:::class3
value: 4
label: Accent classes
description: For notes, stats and diagrams
:::class4
value: 3
label: Font choices
description: Display, body and code
```

### Heading guide

| Element | Syntax | Where it appears |
|---------|--------|------------------|
| Title | `#` | Document title |
| Section | `##` | Tab or slide |
| Subheading | `###` | Inside a section |

## Flow

Use a linear diagram for a short sequence. [Try an animated SVG](https://md-converter.designs-os.com/?t=drafting&url=https://github.com/jedbjorn/md-converter/blob/main/static/diagrams.md) for a custom illustration.

```linear
Write :::class1 -> Upload :::class2 -> Style :::class3 -> Share :::class4
```

### Choose an output

```mermaid
graph LR
  A[Markdown]:::class1 --> B[Style]:::class2
  B --> C[HTML file]:::class3
  B --> D[Share link]:::class4
```

## Tasks

- [x] Preview the starter document
- [ ] Replace these examples with your own sections
- [ ] Choose a theme and check both layouts
- [ ] Share the finished document

### A minimal file

```markdown
---
title: Field notes
tags: [travel]
---

## Day one

We took the *coastal path* to the lighthouse.
```
