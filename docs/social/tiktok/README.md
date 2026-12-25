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

TikTok's bio editor allows 160 characters (seen in the app's Bio screen) and
offers text styles; use **Classic**. Each option is two lines; the line break
counts as one character.

Recommended (128 characters):

```text
Astrology, numerology and tarot for daily reflection, calculated from your birth chart.
On Google Play and at celestialatlas.app
```

Personal Year campaign (139 characters; use while the 2027 campaign runs,
until March 31, 2027):

```text
Daily astrology, numerology and tarot, calculated from your birth chart, for reflection.
Find your 2027 Personal Year at celestialatlas.app
```

Alternative (130 characters):

```text
Your birth chart, your numbers and a daily tarot card, in one quiet space for reflection.
On Google Play and at celestialatlas.app
```

Website field: `celestialatlas.app`

All three follow the product rules: astrology and numerology as reflection,
no prediction, no urgency.

## What was and was not verified

- **Profile photo:** TikTok's help article gives a minimum of 20 × 20 pixels.
  The round crop of a square upload comes from a secondary source.
- **Banner:** no official TikTok profile banner or header setting was found.
  The usual approach, used here, is three posts whose covers line up as one
  image across the top row of the profile, pinned in order. How the grid crops
  a 9:16 cover was not verified, so all content sits in the middle of each
  tile. Check the row on the live profile after pinning.
- **Bio length:** 160 characters, from the counter on TikTok's Bio screen
  (December 2026).
