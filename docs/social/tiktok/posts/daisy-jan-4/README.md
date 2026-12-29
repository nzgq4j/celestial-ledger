# TikTok video: Daisy's daily chart brief, January 4

`video.mp4`: 42.5 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. The second
of Daisy's briefs, in the same black, white, purple and gold look.
`cover.png` is the cover image.

Every position, time and aspect comes from the app's engine (`sky.json`), for
Monday, January 4, 2027. Times are Eastern.

| Time              | In the sky                                    | Daisy says                                            |
| ----------------- | --------------------------------------------- | ----------------------------------------------------- |
| All day           | Moon in Sagittarius                           | Nobody wants to be at their desk.                     |
| 8:52 AM           | Moon trine Saturn in Aries                    | That's focus. Do the hard thing first.                |
| 12:22 PM          | Moon square Mars in Virgo                     | Someone will correct your spelling. Do not reply all. |
| 12:22 PM–midnight | No exact major aspect between any two planets | The sky goes quiet.                                   |
| Noon              | Waning Crescent, 9% lit (New Moon January 7)  | Finish one small thing, and let it go.                |

The closing wheel is the sky over New York at noon.

## Caption

```text
Your Monday chart brief, from Daisy 🖤

🏹 All day: the Moon's in Sagittarius, so nobody wants to be at their desk.
🪐 8:52 AM: the Moon trines Saturn. That's focus. Do the hard thing first.
🔥 12:22 PM: the Moon squares Mars in Virgo. Someone will correct your spelling. Do NOT reply all.
🤫 After that: not one exact angle until midnight. The sky goes quiet.
🌘 Only 9% of the Moon is left before Thursday's New Moon. Finish one small thing, and let it go.

Work the morning. Keep the evening.

(All times Eastern ⏰)

What's the one small thing you're finishing today? Tell Daisy 👇

Tag the coworker who always replies all 📧

See the chart over your city ✨ celestialatlas.app

#dailyhoroscope #astrology #mooninsagittarius #mondaymotivation #celestialatlas
```

## Sources

- Daisy: `../daisy-jan-3/art/daisy.jpg`. `daisy.mp4` is that picture speaking the
  voiceover (HeyGen Avatar 6, through ElevenLabs).
- Voice: ElevenLabs, Eleven v4, voice "Fiona" (`RXtWW6etvimS8QJ5nhVk`), with 1.8
  seconds of silence added at the end so that her footage covers the ending.
- Music: the January 3 track, kept as the series theme. Sound effects are made in
  code.

## Rebuild

From the repository root, after `npm ci` in `celestial-atlas`:

```bash
npx -y tsx docs/social/tiktok/tools/sky-daily-brief.ts 2027-01-04 > docs/social/tiktok/posts/daisy-jan-4/sky.json
```

```bash
node docs/social/tiktok/tools/video-daisy-jan-4.mjs
```

The shared drawing code is in `tools/lib/daisy.mjs`; each day's file holds only
its scenes and sound cues.
