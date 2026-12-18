# Bluesky profile: @celestialatlas.app

Avatar redrawn 2026-12-18 to match the banner: the app icon's mark (ring,
dashed inner ring, cross and centre point) in the gold-to-amber accent
gradient on the violet night background, inside a fine-line chart wheel with
three points in the section colours. Everything sits inside the circle Bluesky
crops avatars to. Rebuild it with
`node docs/social/bluesky/tools/avatar.mjs docs/social/bluesky/avatar.jpg`.

Banner redrawn 2026-12-18 in the app's current style: the violet night
gradient, the gold-to-amber gradient wordmark in Work Sans, and the bright
icon tiles from the section headings (Astrology, Numerology, Tarot, with the
app's tab icons). Rebuild it with
`node docs/social/bluesky/tools/banner.mjs docs/social/bluesky/banner.jpg`.
The content sits in the centre, clear of the avatar that Bluesky places over
the banner's lower left.

| Field        | File / text                    | Bluesky limit                               |
| ------------ | ------------------------------ | ------------------------------------------- |
| Avatar       | `avatar.jpg`, 1000 × 1000 JPEG | PNG or JPEG, under 1,000,000 bytes (103 KB) |
| Banner       | `banner.jpg`, 1500 × 500 JPEG  | PNG or JPEG, under 1,000,000 bytes (98 KB)  |
| Display name | Celestial Atlas                | 64 characters                               |
| Bio          | below (216 characters)         | 256 characters                              |

Limits are from Bluesky's profile schema (`app.bsky.actor.profile` in
`@atproto/api` 0.34.1).

## Bio

```text
Astrology, numerology and tarot for daily reflection, calculated from your birth chart. Daily horoscopes for every sign.

Free on Android and the web.

#astrology #horoscope #tarot #numerology #zodiac #dailyhoroscope
```

The website field stays `celestialatlas.app`.

## Applying

Bluesky › Profile › Edit Profile: choose the avatar and banner images, and
paste the bio into Description. Save.
