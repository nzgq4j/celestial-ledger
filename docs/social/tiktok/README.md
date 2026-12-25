# TikTok profile: avatar, banner and bio

Drafts for the Celestial Atlas TikTok profile. Nothing here has been uploaded
or posted. Rebuild the images with:

```bash
node docs/social/tiktok/tools/make.mjs
```

It reads the fonts from `celestial-atlas/node_modules/@fontsource`
(`--fonts <dir>` for another folder). `--chart <file> --out <dir>` draws a
calculated chart in the right tile instead of the plain wheel; the file format
is described at the top of the script. Keep personal chart files and the
images made from them out of the repository.

## Files

| File                 | Size        | Use                                                          |
| -------------------- | ----------- | ------------------------------------------------------------ |
| `avatar-1080.png`    | 1080 × 1080 | Profile photo. The mark sits in the centre for a round crop. |
| `banner-tile-1.png`  | 1080 × 1920 | Banner, left tile: the app mark                              |
| `banner-tile-2.png`  | 1080 × 1920 | Banner, middle tile: name, three subjects, one line          |
| `banner-tile-3.png`  | 1080 × 1920 | Banner, right tile: zodiac wheel                             |
| `banner-preview.png` | 1640 × 960  | The three tiles side by side, for review only                |

## Bio

Recommended (76 characters):

> Astrology, numerology and tarot for daily reflection, from your birth chart.

Shorter option (69 characters):

> Your birth chart, numbers and tarot, as a daily space for reflection.

Website field: `celestialatlas.app`

Both lines follow the product rules: astrology and numerology as reflection,
no prediction, no urgency.

## What was and was not verified

- **Profile photo:** TikTok's help article gives a minimum of 20 × 20 pixels.
  The round crop of a square upload comes from a secondary source.
- **Banner:** no official TikTok profile banner or header setting was found.
  The usual approach, used here, is three posts whose covers line up as one
  image across the top row of the profile, pinned in order. How the grid crops
  a 9:16 cover was not verified, so all content sits in the middle of each
  tile. Check the row on the live profile after pinning.
- **Bio length:** TikTok's limit could not be confirmed from an official page
  (the help pages did not load outside the app). Both bios are under 80
  characters; check that the app accepts them.
