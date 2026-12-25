---
name: themed-markdown
description: Create or revise a Markdown document or slide deck for md-converter. Use for agent-authored briefs, reports, READMEs and presentations with YAML metadata, section navigation, cards, diagrams or custom artwork.
---

# Write for md-converter

Deliver a UTF-8 `.md` file and any requested artwork. Write in the reader's language, use verified facts and flag open questions. Lead with the decision or finding. Give each slide one idea and its evidence.

The [converter](https://md-converter.designs-os.com/) handles styling and layout. Choose widgets that clarify the content.

## A complete file

Save as `observing-log.md`. Copy only the contents of the outer fence, including the inner three-backtick fences.

````markdown
---
title: "Observing log: the ridge"
tags: [observatory, handover]
project: Night shift
purpose: Prepare the morning review
---

## What changed

We recorded three spectra before clouds covered the ridge. Two are ready for [review](#morning-review).

```stats
:::class3
value: 2
label: Clear readings
:::class4
value: 1
label: Needs a second look
description: Clouds crossed the last exposure.
```

> [!class4]
> Keep the third reading separate until we check the reference lamp.

## Morning review

```linear animate
Open archive :::class1 -> Compare :::class2 -> Annotate :::class3
```

### Handover

- [x] Save the original readings
- [ ] Check the lamp and repeat the final exposure
````

## Document rules

- Start with `---` on line one. End the YAML header with another `---` line. Supply a nonempty text `title` and a `tags` list (`[]` works). Quote ambiguous strings such as numeric titles. Optional `date` (`YYYY-MM-DD`), `project` and `purpose` appear in the document footer.
- An optional top-level `# Title` overrides the YAML title. Each top-level `## Section` opens a tab or slide. **The converter drops the preamble before the first H2.** Put your introduction under an H2. Without H2s, the whole body forms one section, `main`. Keep headings plain. Use `###` for subsections.
- Link with `[Morning review](#morning-review)`. Lowercase the heading, replace each run outside `a-z` and `0-9` with one hyphen, then trim hyphens. An empty slug becomes `tab`. On collision, append the first free suffix starting at `-1`. For example, `Log`, `Log 1`, `Log` become `log`, `log-1`, `log-2`. Update references after renaming.
- Use `**bold**`, `*emphasis*`, `~~strike~~`, inline code, links, lists, pipe tables and language-tagged code fences. Task markers `- [ ]` and `- [x]` show status. Raw HTML is escaped. Avoid footnotes and inline styling.
- Consider splitting at 25 sections or 15 Mermaid diagrams, when the app warns about performance.

## Widgets and motion

Assign `class1` through `class4` consistent roles, such as `class3` for completion and `class4` for risk. State the meaning in words too. The theme assigns colors.

| Widget | How to write it |
| --- | --- |
| Callout | Start a quote with `> [!class1]` on its own line. Prefix the following lines with `> `. |
| Cards | In a `stats` fence, start each card with a marker such as `:::class1`. Give it `value:`, `label:` and optionally `description:` on separate lines. Each takes plain text. Quotes appear literally. |
| Sequence | In a `linear` fence, separate steps with `->`. A step can end with `:::class2`. Use `linear animate` to highlight the steps in order. |
| Flowchart | In a `mermaid` fence, attach `:::class1` to a node. Use `mermaid animate` for brief motion along solid flowchart edges. |
| Finished illustration | In a `diagram` fence, reference an image using the YAML fields below. The artwork controls its own appearance. |

Use the exact lowercase fence labels. Both animations respect reduced motion and stay static in print. Quote Mermaid labels containing punctuation or paths. The converter supplies class definitions. Omit style and configuration directives. Other Mermaid formats, including sequence diagrams and Gantt charts, use their own syntax.

````markdown
```mermaid animate
flowchart LR
  A["Read /archive"]:::class1 --> B["Compare spectra"]:::class2
  B --> C["Clear readings"]:::class3
  B --> D["Review exposure"]:::class4
```
````

## Images, diagrams and video

A standalone image or linked image becomes a figure. Its optional quoted title becomes the caption.

```markdown
![Crescent moon](https://md-converter.designs-os.com/graphics/moon.svg "Before sunrise")
```

A diagram requires `src` and nonblank `alt` describing the relationship. Add `caption` for context and `still` for animated artwork.

````markdown
```diagram
src: https://md-converter.designs-os.com/graphics/spectrum.svg
still: https://md-converter.designs-os.com/graphics/spectrum-still.svg
alt: A prism separates starlight into bands that reach a detector.
caption: The detector records the intensity of each band.
```
````

For a video player, put a bare URL ending in `.mp4`, `.webm`, `.ogg`, `.ogv`, `.mov` or `.m4v` in its own paragraph. A bare `https://github.com/user-attachments/assets/<id>` also becomes a player. Use `![alt](url)` for a GitHub image attachment or `[Watch](url)` for a link.

## Title artwork

Add this optional list **inside the sample's YAML header**. Entries without `section` form the default group. A matching section replaces the group. Multiple entries appear side by side.

```yaml
graphics:
  - src: https://md-converter.designs-os.com/graphics/observatory.svg
    still: https://md-converter.designs-os.com/graphics/observatory-still.svg
    alt: An observatory under a star field
  - src: https://md-converter.designs-os.com/graphics/moon.svg
    alt: Crescent moon
    section: morning-review
  - src: https://md-converter.designs-os.com/graphics/sun.svg
    alt: Rising sun
    section: morning-review
```

- Supply `src` and `alt` for each graphic. Reserve `alt: ""` for decoration. Use the exact slug without `#` for `section`. Quote numeric slugs. Unmatched sections prevent loading.
- For both `graphics` and `diagram`, use direct HTTPS URLs or relative paths. Encode spaces as `%20`. Avoid credentials, backslashes, protocol-relative URLs, data URIs and raw SVG markup.
- Prefer self-contained SVGs with a `viewBox`. CSS or SVG animation can run inside the image. Supply a separate `still` for print and reduced motion. Ordinary Markdown images need their own motion fallback.

## Links and delivery

1. **Validate.** Check YAML, visible introductory text, matching fences, section links, diagrams, artwork and stills. Preview both layouts when available. Disclose anything unverified.
2. **Check paths.** Uploads and pasted files cannot read neighboring files. Use verified HTTPS media URLs. For public GitHub documents opened via `?url=`, relative media resolve against the source file and `/` starts at the repository root. Relative `.md` and `.markdown` links open in the converter. Other relative file links go to GitHub.
3. **Deliver.** Open **Style → Upload markdown** or paste the source into **Edit**. Save edits with **Download .md** before closing. Exported HTML includes navigation and rendered Mermaid diagrams. Linked assets and web fonts may need a connection. Package any local assets at the relative paths the HTML expects.
4. **Protect privacy.** Never invent asset URLs. Get permission before uploading or publishing. External media can contact their hosts. **Copy share link** uses a live GitHub URL for unchanged remote files. Local or edited documents travel in full inside the compressed `#c=` fragment. Anyone with the link can read them. Keep private work in files.

For a known public GitHub file, place an optional badge between the H1 and first H2. Replace the example destination with the real HTTPS GitHub `/blob/`, `/raw/` or `raw.githubusercontent.com` file URL, including ref and path. URL-encode the `url` value when building links programmatically.

```markdown
[![Open in md-converter](https://img.shields.io/badge/Open%20in-md--converter-6b46c1?style=flat-square)](https://md-converter.designs-os.com/?url=https://github.com/jedbjorn/md-converter/blob/main/static/observatory.md)
```

Use `t` for a built-in theme ID, `m=light` or `m=dark` for its mode, `l=deck` for slides and a final `#slug` for the section. [Open First light in Riviera](https://md-converter.designs-os.com/?t=riviera&l=deck&url=https://github.com/jedbjorn/md-converter/blob/main/static/observatory.md#first-light). Without `m`, a theme opens in the mode it was designed in. Share links omit custom colors and fonts. Export HTML to preserve them.

## Reference files

- [Night shift source](https://md-converter.designs-os.com/observatory.md) demonstrates animated title artwork and section overrides.
- [Light into data source](https://md-converter.designs-os.com/diagrams.md) compares linked, Mermaid and linear diagrams.
- [User guide](https://github.com/jedbjorn/md-converter/blob/main/docs/guide.md) covers editing, export and troubleshooting.
- [Project site](https://md-converter.designs-os.com/guide/) introduces the converter and its themes.
