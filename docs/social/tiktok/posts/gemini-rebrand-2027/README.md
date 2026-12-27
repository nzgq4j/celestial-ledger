# TikTok video: Gemini, The 2027 Rebrand

`video.mp4`: 71.4 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. The year
for Gemini told as a brand launch in four phases. New Gemini stays pixelated
until the Full Moon in Gemini. Third of a set of twelve, one for each sign.
`cover.png` is the cover image.

## Caption

```text
GEMINI ♊ 2027 is your REBRAND year, and here is the full launch plan 💛

❌ Old Gemini: forty tabs open, zero texts answered
👀 New Gemini: coming soon...

MEET YOUR TEAM
⚡ Uranus just moved in, suitcase and all, and stays in your sign ALL YEAR. He's chaos. He's genius. Give him a desk!
✉️ Mercury, your ruler, goes retrograde THREE times. That's not a problem, that's three rounds of edits:
✏️ Feb 9 to Mar 3
✏️ Jun 10 to Jul 4
✏️ Oct 7 to Oct 28

THE LAUNCH PLAN
🤫 PHASE 1, FIRST DRAFT: Mercury retrograde, Feb 9 to Mar 3. Rewrite the bio. Do NOT hit send.
🎤 PHASE 2, GO LIVE: Gemini season starts May 21, and the New Moon in Gemini lands Jun 4. Introduce yourself! Both of you!
😉 PHASE 3, TURN ON THE CHARM: Venus in Gemini, Jun 8 to Jul 2. Flirt. Mingle. Flirt again.
🛋️ PHASE 4, OPEN HEADQUARTERS: Jupiter enters Virgo Jul 26, and luck comes home. Buy the good couch!
🌑 PLOT TWIST: total solar eclipse in Leo, Aug 2. Brand new voice, and everybody's listening 📣
🌕 THE BIG REVEAL: Full Moon in Gemini, Dec 13.

✅ New Gemini: two minds. One plan. Still talking. 👑

So what are you rebranding in 2027? Your bio? Your group chat reputation? Your 11,482 unread emails? 😂 Tell me in the comments 👇 Save this so you have your dates all year, and send it to the Gemini who typed a reply in their head three weeks ago and thinks they sent it.

Not a Gemini? Comment your sign and I will know who to rebrand next 👀

Get your free daily horoscope at celestialatlas.app ✨

#gemini #gemini2027 #geminiseason #geminitiktok #geminiwoman #geminiman #2027rebrand #rebrand #2027horoscope #horoscope2027 #astrology #astrologytok #astrology2027 #zodiac #zodiacsigns #uranusingemini #venusingemini #mercuryretrograde #solareclipse #fullmooningemini #newmooningemini #airsigns #geminitwins #celestialatlas #fyp
```

## The 2027 sky in the video

The dates on screen are read from `../../data/sky-2027.json` (the app's engine,
astronomy-engine 2.1.19, tropical zodiac) and shown in US Eastern time. The
script stops if a placement does not match.

| In the video        | Engine result (UTC)                              | On screen      |
| ------------------- | ------------------------------------------------ | -------------- |
| Uranus              | In Gemini on Jan 1, no sign change in 2027       | All year       |
| Mercury retrograde  | Feb 9 17:35 to Mar 3 12:34                       | Feb 9 – Mar 3  |
| Mercury retrograde  | Jun 10 18:18 to Jul 4 19:40                      | Jun 10 – Jul 4 |
| Mercury retrograde  | Oct 7 14:40 to Oct 28 14:10                      | Oct 7 – Oct 28 |
| Gemini season       | Sun into Gemini May 21 06:18                     | May 21         |
| New Moon in Gemini  | Jun 4 19:40                                      | Jun 4          |
| Venus in Gemini     | Into Gemini Jun 8 12:31, into Cancer Jul 3 02:00 | Jun 8 – Jul 2  |
| Jupiter in Virgo    | Into Virgo Jul 26 04:45                          | Jul 26         |
| Total solar eclipse | Aug 2 10:06, Sun 9°55′ Leo                       | Aug 2          |
| Full Moon in Gemini | Dec 13 16:09                                     | Dec 13         |

## Art

`art/`: seven scenes of the Gemini twins painted from the one in
`../zodiac-cast`, plus Uranus from `../taurus-rebrand-2027` and Mercury from
`../pick-a-planet`. ElevenLabs Image. Three phase scenes have extra plain
background added at the top so the headline clears their hair.

## Voiceover

`voiceover.mp3`, ElevenLabs model eleven_v4, sped up 16% in the video with pitch
kept.

```text
Gemini! Twenty twenty-seven is your rebrand! Old Gemini? Forty tabs open! Zero texts answered! New Gemini? Coming soon! Here's the launch plan! Meet your team! Uranus just moved in! In your sign, all year! He's chaos! He's genius! Give him a desk! Mercury, your ruler, goes retrograde three times! That's not a problem! That's three rounds of edits! Phase one! First draft! Mercury retrograde, February ninth to March third! Rewrite the bio! Do not hit send! Phase two! Go live! Gemini season starts May twenty-first! And June fourth, New Moon in Gemini! Introduce yourself! Both of you! Phase three! Turn on the charm! Venus in Gemini, June eighth to July second! Flirt! Mingle! Flirt again! Phase four! Open headquarters! Jupiter enters Virgo, July twenty-sixth! Luck comes home! Buy the good couch! Plot twist! August second, total solar eclipse in Leo! Brand new voice! And everybody's listening! And December thirteenth! Full Moon in Gemini! The big reveal! New Gemini! Two minds! One plan! Still talking! So what are you rebranding? Tell me in the comments! And get your free daily horoscope, at celestialatlas dot app!
```

## Music

`music.mp3`, ElevenLabs Music (eleven_music_v2_5, instrumental), electro swing
house, 128 BPM. The final hit follows the last word.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`).

```bash
node docs/social/tiktok/tools/video-gemini-rebrand-2027.mjs
```
