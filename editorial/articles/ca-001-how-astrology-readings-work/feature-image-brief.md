# CA-001 feature image brief

Status: produced 2026-12-17. An original vector illustration drawn in code
(`editorial/tools/ca-001-feature-image.mjs`) and rendered with sharp; no
image-generation service or stock asset was used, so Celestial Atlas holds all
rights. It follows the concept below as a flat illustration rather than a
photograph. The chart wheel has rings, spokes and tick marks only: no glyphs,
numbers or positions.

Files: `images/ca-001-reading-methodology.webp` (1600×900, website and
Medium), `images/ca-001-reading-methodology-social.jpg` (1200×630, social
card), and in `media/` (not served) the 2400×1350 master and the 4:3 and
square crops. Re-run the script to regenerate them.

## Concept

The roadmap's direction: an overhead editorial still life of a layered,
transparent natal chart, a handwritten numerical worksheet, a pencil and a
reference book on ivory paper. The image should show calculation and
interpretation as separate layers, which is the article's central idea.

## Prompt

```text
Create an original, polished editorial feature image for a Celestial Atlas
article titled "The Anatomy of a Reading: The Methodology Behind Celestial
Atlas".

CONCEPT: A reading is built in layers: measured positions underneath,
symbolic interpretation on top.
SUBJECT: Overhead view of two or three transparent vellum sheets overlapping
on an ivory desk. The lower sheet carries a fine-line circular chart wheel
with plain tick marks and no legible glyphs or numbers; the upper sheet
carries loose handwritten notes rendered as abstract strokes. Beside them, a
pencil and a closed cloth-bound reference book.
COMPOSITION: Sheets offset diagonally so the layering is obvious; focal
point slightly left of center; generous negative space on the right. Keep
the essential subject in a crop-safe central area.
MEDIUM: Editorial still-life photography.
LIGHT AND TEXTURE: Soft natural window light from the upper left; visible
paper grain; gentle shadows between the sheets.
COLOR PALETTE: Warm ivory, deep midnight blue ink, muted indigo, one
restrained gold accent on the pencil or book edge.
MOOD: Intellectually curious, calm, precise.
FORMAT: Wide landscape, 16:9 master, high resolution. Allow 1.91:1, 4:3 and
1:1 crops.

Avoid generic mystical imagery, glowing zodiac wheels, star fields, legible
astrological glyphs or numbers, any chart presented as real data, watermarks,
logos and typography.
```

## Quality checks

- The chart must read as decorative and schematic. It must not look like a
  calculated chart for a real moment.
- No legible text, numbers or glyphs.
- Readable at thumbnail size; survives the 1:1 crop.
- Record the tool, date, prompt and rights in `metadata.yaml` (`image.credit`,
  `image.provenance`) once produced, and write alt text from the actual
  image.

## Deliverables (roadmap section 7D)

Master 2400×1350; website and Medium 1600×900; social 1200×630; 4:3
1200×900; square 1080×1080. Website files go in `images/`.
