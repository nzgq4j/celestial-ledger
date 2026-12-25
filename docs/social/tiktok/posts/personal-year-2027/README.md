# TikTok post: 2027 Personal Year (photo carousel)

Draft. Nothing has been posted. Upload the twelve slides in order as one
TikTok photo post, then paste the caption.

| Slide | File                                  | Content                                          |
| ----- | ------------------------------------- | ------------------------------------------------ |
| 1     | `slide-01-hook.png`                   | What is your 2027 Personal Year?                 |
| 2     | `slide-02-how-it-works.png`           | Worked example, July 28 → Personal Year 1        |
| 3–11  | `slide-03-personal-year-1.png` … `-9` | The nine live share cards, one per Personal Year |
| 12    | `slide-12-find-yours.png`             | Free calculator at celestialatlas.app            |

All slides are 1080 × 1920. Rebuild them with
`node docs/social/tiktok/tools/post-personal-year.mjs` (slides 3 to 11 are
downloaded from the live site, `/api/og/personal-year?format=story`).

## Caption

```text
What is your 2027 Personal Year?

Add your birth month, your birth day and 2027, each reduced to one digit, then reduce the total. July 28 gives 7 + 1 + 2 = 10, so Personal Year 1.

Swipe to see all nine themes, then find yours with the free calculator at celestialatlas.app

#numerology #personalyear #2027 #newyear #astrology #selfreflection
```

## Notes

- The worked example uses the app's own rules (`celestial-atlas/src/engine/cycles.ts`):
  month, day and year are each reduced to 1 to 9, then the total is reduced.
  2027 reduces to 2 (11 → 2), so every Personal Year is 1 to 9.
- The example birthday, July 28, is the campaign's fictional sample profile.
- The calculator page is published (since December 24, 2026); the app's
  Personal Year card runs from December 26, 2026 to March 31, 2027.

## Video version

`video.mp4`: the twelve slides as a 38.1-second video with voiceover and
instrumental background music, 1080 × 1920, 30 fps, H.264 with AAC audio. Each slide has a slow zoom and
cross-fades into the next at its cue in the narration. Use the same caption.

`voiceover.mp3` (36.7 s) is the narration, made with ElevenLabs (voice
"Jess", model eleven_v4):

```text
What is your twenty twenty-seven Personal Year?

Take your birth month, your birth day, and the year, and reduce each one to a single digit. July twenty-eighth gives seven, one, and two. Add them up, and you get ten. So that's Personal Year one.

Every number has its own theme. New Beginnings. Connection and Patience. Expression and Joy. Steady Foundations. Change and Discovery. Care and Responsibility. Reflection and Discovery. Achievement and Resources. And Completion and Release.

Find yours with the free calculator at celestialatlas dot app.
```

`music.mp3` (40 s) is the instrumental background track, made with ElevenLabs
Music (eleven_music_v2_5, instrumental). In the mix the voice is normalised to
−15 LUFS and the music sits about 16 dB under it, dips slightly while the voice
speaks, and fades out over the last 2 seconds.

Rebuild with `node docs/social/tiktok/tools/video-personal-year.mjs` (needs
ffmpeg) after the slides are built. The slide cues are in the script's `CUES`
list; update them if the voiceover is replaced.
