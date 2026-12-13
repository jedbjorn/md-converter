---
title: Light into data
tags: [observatory, diagrams]
project: Night shift
purpose: Compare diagram formats
---

## Signal path

A telescope gathers light from the sky. A prism separates it into colours, and a detector records how bright each colour is.

```diagram
src: graphics/spectrum.svg
still: graphics/spectrum-still.svg
alt: Light from a distant star passes through a prism and splits into a spectrum recorded by the detector.
caption: The detector measures the intensity of each band.
```

See the [data flow](#data-flow) and the [review steps](#review-steps).

## Data flow

The detector sends the measurements to two places. One copy goes into the archive. The other becomes the chart on the observer’s screen.

```mermaid animate
flowchart LR
  A[Detector]:::class1 --> B[Measurements]:::class2
  B --> C[Archive]:::class3
  B --> D[Live chart]:::class4
```

## Review steps

The observer checks the recording against a reference before saving the result.

```linear animate
Record :::class1 -> Compare :::class2 -> Annotate :::class3 -> Save :::class4
```

> [!class2]
> Keep the original reading alongside the annotated copy so the next observer can check the result.
