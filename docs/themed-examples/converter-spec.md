---
title: Release tour
tags: [markdown, slides, examples]
project: md-converter
purpose: Try the new themes and editor
graphics:
  - src: https://md-converter.designs-os.com/graphics/observatory.svg
    alt: An observatory beneath a moving star field
    still: https://md-converter.designs-os.com/graphics/observatory-still.svg
  - src: https://md-converter.designs-os.com/graphics/moon.svg
    alt: Crescent moon
    section: first-light
  - src: https://md-converter.designs-os.com/graphics/sun.svg
    alt: Rising sun
    section: first-light
---

# Release tour

## Overview

Take a notebook from the observatory to the lecture hall. [Open this tour in Canopy](https://md-converter.designs-os.com/?t=canopy&url=https://github.com/jedbjorn/md-converter/blob/main/docs/themed-examples/converter-spec.md), choose **Style → Deck** and close the panel. Press → to advance.

```stats
:::class1
value: 1
label: Markdown file
:::class2
value: 2
label: Layouts
description: Doc and Deck
:::class3
value: 14
label: Themes
:::class4
value: 2
label: Modes
description: Light and dark for every theme
```

> [!class1]
> Choose **Edit** on any slide to inspect its Markdown. **Done** takes you back to the tour.

## Markdown contract

Each `##` heading starts a section. Keep the title and tags in the YAML header and write the opening line under the first heading.

```markdown
---
title: Night shift
tags: [observatory]
---

## On the ridge

The last bus left us below the dome.

## First light

At dawn we packed up our notebooks.
```

Give the [authoring skill](https://md-converter.designs-os.com/themed-markdown.skill.md) and your notes to an agent to start a new file.

## Four themes to compare

Open **Style** and try the same logbook in each theme. The sun and moon button shows it in light or dark. Switch back to **Doc** to see how the section list changes.

| Theme | What to look for |
| --- | --- |
| Drafting | A square grid behind the diagrams |
| Canopy | Leaf markers and curved notes |
| Sorbet | Bold outlines and offset shadows |
| Riviera | Italic headings and double rules |

> [!class2]
> In **Colors**, adjust the accent and watch the contrast reading. Use **Export config** before trying another theme to keep your changes.

## First light

At sunrise, the moon and sun replace the observatory in the header. Open **Edit** and look at the `graphics` list at the top. Both images use `section: first-light`.

### From the logbook

| Time | Observation |
| --- | --- |
| 04:45 | A crescent hangs above the pines. |
| 05:10 | The first birds start to sing. |
| 05:35 | A gold stripe appears on the horizon. |

Try changing the last entry. **Download .md** saves your copy.

## Inside the telescope

A prism separates the incoming light into bands. The detector measures the brightness of each band.

```diagram
src: https://md-converter.designs-os.com/graphics/spectrum.svg
still: https://md-converter.designs-os.com/graphics/spectrum-still.svg
alt: Starlight passes through a prism and splits into a spectrum at the detector.
caption: Each band reaches a different part of the detector.
```

This diagram links to an animated SVG. The `still` image takes its place in print and when the reader prefers reduced motion.

## Follow the reading

The detector sends one reading to two destinations. A Mermaid flowchart shows the split.

```mermaid animate
flowchart LR
  A[Detector]:::class1 --> B[Reading]:::class2
  B --> C[Archive]:::class3
  B --> D[Live chart]:::class4
```

For a single sequence, a linear diagram fits on one line.

```linear animate
Record :::class1 -> Compare :::class2 -> Annotate :::class3 -> Save :::class4
```

## Take a copy

- [x] Open the logbook and check the diagrams.
- [ ] Use **Style → Export HTML** and try the arrow keys in the downloaded file.
- [ ] Choose **Print / PDF** in Deck for landscape slides or Doc for a continuous report.
- [ ] Choose a section and use **Copy share link** to send readers straight there.

> [!class4]
> Anyone with a link to an edited copy can read the entire file. See [sharing and privacy](https://github.com/jedbjorn/md-converter/blob/main/docs/guide.md#sharing-and-privacy) before sharing.

[Read the user guide](https://md-converter.designs-os.com/?t=editorial&url=https://github.com/jedbjorn/md-converter/blob/main/docs/guide.md) for all 14 themes, shortcuts and a README badge.
