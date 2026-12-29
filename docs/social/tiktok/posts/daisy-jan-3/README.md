# TikTok video: Daisy's daily chart brief, January 3

`video.mp4`: 40.6 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. Daisy, an
invented character, gives the day's chart in black and white while the charts
are drawn in gold on purple around them. `cover.png` is the cover image.

Every position, time and aspect comes from the app's engine (`sky.json`), for
Sunday, January 3, 2027. Times are Eastern.

| Time     | In the sky                                   | Daisy says                                  |
| -------- | -------------------------------------------- | ------------------------------------------- |
| 8:07 AM  | Moon conjunct Venus in Scorpio               | You'll feel everything. You'll tell no one. |
| 12:55 PM | Venus in Scorpio square Jupiter in Leo       | Everything gets bigger. Cut it in half.     |
| 3:56 PM  | Moon enters Sagittarius                      | You can breathe again.                      |
| All day  | Mercury 1.2° from the Sun, both in Capricorn | Make one plan, and write it down.           |

The closing wheel is the sky over New York at noon.

## Caption

```text
Your Sunday chart brief, from Daisy 🖤

🌙 8:07 AM: the Moon meets Venus in Scorpio. You'll feel everything. You'll tell no one.
💥 12:55 PM: Venus squares Jupiter. The crush, the cart, the paragraph you're about to send... cut it in half.
🏹 3:56 PM: the Moon enters Sagittarius, and you can breathe again.
✍️ All day: Mercury is right beside the Sun in Capricorn. Make one plan and write it down.

Go deep before four. Get out after.

(All times Eastern ⏰)

So be honest: what are you cutting in half today, the cart or the paragraph? 👇

Send this to the friend who's typing right now 📱

See the chart over your city in Celestial Atlas ✨ celestialatlas.app

#dailyhoroscope #astrology #scorpiomoon #venussquarejupiter #celestialatlas
```

## Sources

- Daisy: `art/daisy.jpg`, supplied by the owner; its own metadata marks it as
  AI-generated. `daisy.mp4` is that picture speaking the voiceover (HeyGen Avatar
  6, through ElevenLabs), 39 seconds.
- Voice: ElevenLabs, Eleven v4, voice "Fiona" (`RXtWW6etvimS8QJ5nhVk`). Use the
  same voice for Daisy's next briefs.
- Music: ElevenLabs Music. Sound effects are made in code.

## Rebuild

From the repository root, after `npm ci` in `celestial-atlas`:

```bash
npx -y tsx docs/social/tiktok/tools/sky-daily-brief.ts 2027-01-03 > docs/social/tiktok/posts/daisy-jan-3/sky.json
```

```bash
node docs/social/tiktok/tools/video-daisy-brief.mjs
```

## For Daisy's next brief

- Her closing line says the address aloud: "Celestial Atlas dot app" (owner's
  request).
- Record a second or two of silence after her last word, so the talking clip
  covers the whole ending. Never replay or reverse footage to fill time.
