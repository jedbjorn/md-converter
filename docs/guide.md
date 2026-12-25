---
title: md-converter user guide
tags: [markdown, documents, slides]
project: md-converter
purpose: Write, style and share a document
---

# md-converter user guide

## Your first document

[Open Night shift](https://md-converter.designs-os.com/?t=riviera&url=https://github.com/jedbjorn/md-converter/blob/main/static/observatory.md) and choose **First light**. The observatory illustration changes to a moon and a sun. Open **Style → Layout → Deck** and close the panel. You’re on the same section, now a slide.

![Night shift in Riviera with an observatory above the section list, On the ridge open and the Edit and Style buttons at top right](images/night-shift.png)

To make your own, [open the app](https://md-converter.designs-os.com/), choose **Edit** and replace the starter text with the following Markdown.

```markdown
---
title: Night walk
tags: [journal]
---

## Before sunset

We reached the ridge just as the first stars appeared.

## Packing list

- [x] Notebook
- [ ] Red flashlight
```

Choose **Download .md** to keep a copy, then **Done** to return to the preview. Switch between **Doc** and **Deck** or [try a theme](#theme-gallery). Use **Style → Export HTML** when you want to send a copy that opens in a browser.

## Bring your own Markdown

- **From a file** — Open **Style → Upload markdown** and select a `.md` or `.markdown` file. **Download starter Markdown** gives you a working file to adapt in another editor.
- **From the clipboard** — Choose **Edit**, select all the sample text and paste your own. If the file lacks the YAML header, choose **Add header** and replace `Untitled` with your title.
- **From GitHub** — Open a [public file link](#github-links-and-badges) to read the latest version and load images from the same repository.
- **From an agent** — Give your agent the [authoring skill](https://md-converter.designs-os.com/themed-markdown.skill.md) or get a local copy with **Style → Download Skill for AI**. Ask it to turn your notes into a Markdown file with one idea per section. Open the file in the app to check the result.

### What the file needs

Start the first line with `---`. Between the two delimiter lines, include a text `title` and a list of `tags`. An empty list (`[]`) works. Quote a title made entirely of digits. Optional `date`, `project` and `purpose` fields appear in the document footer.

| Write                           | Result                                                   |
| ------------------------------- | -------------------------------------------------------- |
| `# Night walk`                  | Optional title that takes precedence over the YAML title |
| `## Before sunset`              | A new document tab or slide                              |
| `### The first stars`           | A heading inside the current section                     |
| `[See the list](#packing-list)` | A link to the Packing list section                       |

When the file contains any top-level `##` headings, **put your introduction under the first one**. Text above it is skipped. A file without these headings opens as a single section.

## Editing and shortcuts

Choose **Edit** at the top right to start at the current section. As you type, the preview follows the section you’re editing. On a phone the editor sits below the preview.

**Done** closes the editor. Your draft stays in this tab, so **download it before reloading or leaving**. Editing a GitHub file creates a local copy. To update the repository, save the Markdown and use your usual GitHub workflow.

If a change breaks the header or a diagram block, the last valid preview stays visible. Read the message below the text, correct the draft or choose **Revert** to restore the text from when you opened the editor. You can still download a draft that contains errors.

| Where            | Keys                          | Action                                        |
| ---------------- | ----------------------------- | --------------------------------------------- |
| Doc              | ↓ or Page Down / ↑ or Page Up | Next / previous section                       |
| Deck             | → or Space / ←                | Next / previous slide, wrapping at either end |
| Both layouts     | Home / End                    | First / last section                          |
| Editor text area | Ctrl+S or ⌘S                  | Download the current Markdown                 |
| Editor text area | Esc                           | Finish editing if the preview is valid        |
| Style panel      | Esc                           | Close the panel                               |

For navigation shortcuts, put focus in the preview. On narrow screens, scroll the tab strip sideways or tap a slide number.

## Theme gallery

[Compare all 14 themes](https://md-converter.designs-os.com/guide/) on one diagram before choosing a style.

Every theme has a light and a dark mode. The sun and moon button beside **Edit** and **Style** switches between them, and the mode stays on when you pick another theme. While the Style panel is open, the button sits in its header.

Open **Style → Theme** to choose. Each tile shows the title font, background and four accent colors in the current mode. Choose a name below to try it on the starter document in the mode it was designed in. The ID is the value for the `t` parameter in a link.

### Designed in light

| Theme                                                                         | ID           | Try it for                                  |
| ----------------------------------------------------------------------------- | ------------ | ------------------------------------------- |
| [Drafting](https://md-converter.designs-os.com/?t=drafting#flow)              | `drafting`   | Technical diagrams on a square grid         |
| [Canopy](https://md-converter.designs-os.com/?t=canopy)                       | `canopy`     | Field notes with leaf-shaped markers        |
| [Sorbet](https://md-converter.designs-os.com/?t=sorbet&l=deck#by-the-numbers) | `sorbet`     | Talks with colorful, outlined stat cards    |
| [Riviera](https://md-converter.designs-os.com/?t=riviera)                     | `riviera`    | Travel journals with a coastal illustration |
| [Editorial](https://md-converter.designs-os.com/?t=editorial)                 | `editorial`  | Essays with serif type on warm paper        |
| [Bauhaus](https://md-converter.designs-os.com/?t=bauhaus)                     | `bauhaus`    | Design briefs with bold geometric accents   |
| [Risograph](https://md-converter.designs-os.com/?t=risograph)                 | `risograph`  | Newsletters with bright print colors        |
| [Almanac](https://md-converter.designs-os.com/?t=almanac)                     | `almanac`    | Historical notes with earth tones           |
| [Manuscript](https://md-converter.designs-os.com/?t=manuscript)               | `manuscript` | Minimal reports with a monochrome index     |

### Designed in dark

| Theme                                                             | ID         | Try it for                                        |
| ----------------------------------------------------------------- | ---------- | ------------------------------------------------- |
| [Terminal](https://md-converter.designs-os.com/?t=terminal#tasks) | `terminal` | Code examples with monospaced text                |
| [Atelier](https://md-converter.designs-os.com/?t=atelier)         | `atelier`  | Portfolios with gold accents                      |
| [Dossier](https://md-converter.designs-os.com/?t=dossier)         | `dossier`  | Research briefs with numbered sections            |
| [Neon Grid](https://md-converter.designs-os.com/?t=neongrid)      | `neongrid` | Demos with vivid pink and cyan                    |
| [Exposé](https://md-converter.designs-os.com/?t=expose)           | `expose`   | Feature stories with red accents and serif titles |

## Customize a theme

1. In **Colors**, use the picker or enter a hex value such as `#21534A`. **Contrast on background** checks Text, Text soft and Accent against the main background. Check cards and diagrams by eye too.
2. Light and dark keep separate custom colors. Switching modes discards neither set. Custom fonts apply to both.
3. In **Typography**, choose the display, body and monospace fonts. **Custom…** accepts a font list such as `Georgia, serif`. Include a fallback for readers who lack the first font.
4. Use the arrow beside one field to restore its default. **Reset overrides** clears all custom colors and fonts, for both modes. Choosing a theme also clears them.
5. To keep a style before trying another, enter a **Theme file name** and choose **Export config**. **Import config** restores the theme, the mode and the overrides of both modes from that JSON file. Keep the Markdown separately.

**Remember this style on this device** saves style changes in this browser. Uncheck it to remove the saved preference. The document and layout stay out of this setting.

## Cards and diagrams

The [release tour](https://md-converter.designs-os.com/?t=canopy&url=https://github.com/jedbjorn/md-converter/blob/main/docs/themed-examples/converter-spec.md) shows these blocks in context. Choose **Edit** to see how each was written.

Use `class1` through `class4` consistently. For example, give every observation the same class. The theme sets its color. Paste this example below a section heading.

````markdown
> [!class2]
> Keep the original reading beside the corrected value.

```stats
:::class1
value: 12
label: Exposures
description: Taken before midnight
:::class2
value: 3
label: Clear frames
```

```linear animate
Observe :::class1 -> Record :::class2 -> Review :::class3
```
````

For branches, use a Mermaid flowchart. Remove `animate` for a static diagram. The built-in animations also honor the reader’s reduced motion setting.

````markdown
```mermaid animate
flowchart LR
  A[Reading]:::class1 --> B[Archive]:::class2
  A --> C[Live chart]:::class3
```
````

## Artwork and media

Use direct HTTPS media links for pasted or uploaded Markdown. A local file picker gives the app access to the chosen document alone. A public GitHub document can also use paths relative to its source file.

### Change the header illustration

In the YAML header, add the following lines before the closing `---`. The moon appears by default. The sun replaces it for `## First light`. Use the section name from the address bar without the leading `#`. Multiple entries for the same section appear side by side.

```yaml
graphics:
  - src: https://md-converter.designs-os.com/graphics/moon.svg
    alt: Crescent moon
  - src: https://md-converter.designs-os.com/graphics/sun.svg
    alt: Rising sun
    section: first-light
```

### Put a diagram in the body

For artwork that already exists, use a `diagram` block with descriptive alternative text. Include a `still` image for print and readers who prefer reduced motion. Header graphics accept the same `still` field.

````markdown
```diagram
src: https://md-converter.designs-os.com/graphics/spectrum.svg
still: https://md-converter.designs-os.com/graphics/spectrum-still.svg
alt: A prism splits starlight into bands that reach a detector.
caption: The detector measures the brightness of each band.
```
````

[Compare three diagrams in Deck](https://md-converter.designs-os.com/?t=drafting&l=deck&url=https://github.com/jedbjorn/md-converter/blob/main/static/diagrams.md). For an ordinary image, put `![Description](images/photo.jpg "Caption")` on its own line in a GitHub file. A direct MP4 or WebM URL in its own paragraph creates a video player.

## Sharing and privacy

Open the section you want readers to see and choose **Style → Copy share link**. The link keeps the current section, layout, built-in theme and mode. For customized colors or fonts, send the HTML export or include the config file.

| Source                                      | What the recipient opens                                                                                                               |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Unedited public GitHub file                 | A `?url=` link that fetches the source again. A branch can change over time. Use a commit SHA for a fixed revision.                    |
| Upload, pasted text, starter or edited file | A snapshot with the entire compressed Markdown after `#c=`. An edited GitHub copy also carries the repository path for relative media. |

**Anyone with the full link can read the document.** The browser omits the `#c=` fragment from its request to the site, but copies can remain in history, clipboard tools and messaging apps. Older `?c=` links send the encoded content to the site host. Keep sensitive documents out of share links.

Use the copy button for snapshots. The app removes the encoded text from the address bar after opening it. Keep the original link or download the Markdown before refreshing.

Your browser processes the Markdown locally. Fonts, images, diagrams and videos can contact external hosts, even for sections you haven’t visited. Check these references before opening or distributing sensitive material. See the [privacy policy](https://md-converter.designs-os.com/privacy).

## GitHub links and badges

Open a file in a public GitHub repository. Copy its HTTPS address and place it after `?url=` on the converter site. The file needs a YAML header. GitHub file links containing `/blob/` or `/raw/` and direct `raw.githubusercontent.com` addresses work.

```text
https://md-converter.designs-os.com/?url=https://github.com/jedbjorn/md-converter/blob/main/static/observatory.md&t=riviera&l=deck#first-light
```

This [example link](https://md-converter.designs-os.com/?url=https://github.com/jedbjorn/md-converter/blob/main/static/observatory.md&t=riviera&l=deck#first-light) chooses Riviera with `t=riviera`, opens Deck with `l=deck` and jumps to `#first-light`. Omit `l` for Doc. Add `m=light` or `m=dark` to choose a mode. Without `m`, the theme opens in the mode it was designed in. If the source URL contains special characters such as `&`, encode the complete source URL as one query value.

### Add a README badge

Paste the following Markdown into your README. Replace `OWNER`, `REPO`, `main` and `docs/brief.md` with the owner, repository, revision and file path. Use `README.md` as the path to open the README itself. Test the badge in a signed-out browser.

```markdown
[![Open in md-converter](https://img.shields.io/badge/Open%20in-md--converter-6b46c1?style=flat-square)](https://md-converter.designs-os.com/?url=https://github.com/OWNER/REPO/blob/main/docs/brief.md)
```

When opened through GitHub, relative Markdown links lead to other files in the converter. Relative images and videos load from the repository. Links to other files open their GitHub pages.

## Export and troubleshooting

**Export HTML** saves the current layout, all sections, styling, navigation and rendered Mermaid diagrams. Open the downloaded file in a browser and try switching sections. Linked fonts and media may still need a network connection.

**Print / PDF** opens the browser print dialog. Choose a printer or **Save as PDF**. Doc prints all sections in order. Deck requests landscape pages and starts each slide on a fresh page. Check the preview for slides that continue onto another sheet.

| Problem                       | What to check                                                                                                         |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| GitHub link fails             | Open the source file while signed out. Check the path, revision and YAML. Upload a local copy to see a parsing error. |
| Introduction is missing       | Move it below the first `##` heading.                                                                                 |
| Link is too long to copy      | The app stops at 16,000 characters. Send the HTML file or link to a public GitHub copy if the content is public.      |
| Image is missing              | Open the image URL directly. For a local upload, replace relative paths with accessible HTTPS links.                  |
| Export uses a different font  | Check connectivity, Google Fonts access and any custom fonts installed on the reader’s device.                        |
| Diagram shows an error        | Check the diagram in the live preview, correct the source in **Edit**, then export again.                             |
| Slide runs onto a second page | Split it at another `##` heading or reduce the print scale.                                                           |
