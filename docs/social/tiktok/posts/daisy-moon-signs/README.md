# TikTok video: Your Moon Sign, According to Daisy

`video.mp4`: 50 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. The third of
Daisy's evergreen videos: nothing in it is tied to a date. `cover.png` is the cover
image. An apartment building at night, one lit window for each Moon sign.

| Moon in     | Daisy says                                        | In the window                          |
| ----------- | ------------------------------------------------- | -------------------------------------- |
| Aries       | Angry for four minutes. Then hungry.              | A four-minute timer, steam, then pizza |
| Taurus      | Canceled plans. Never been happier.               | Sofa, blanket, popcorn                 |
| Gemini      | Rehearsed the argument. Won it.                   | A debate with the mirror               |
| Cancer      | Kept the birthday card. From 2009.                | The box of cards                       |
| Leo         | Gave a speech. To the dog.                        | A spotlight and an audience of one     |
| Virgo       | Cleaned the kitchen. It wasn't about the kitchen. | A spotless counter                     |
| Libra       | Wrote "no worries!" Had worries.                  | The worries                            |
| Scorpio     | Said "I'm fine." Started a file.                  | A wall of photographs and red string   |
| Sagittarius | Felt a feeling. Booked a flight.                  | A suitcase and a plane                 |
| Capricorn   | Scheduled a cry. Thursday, at four.               | The week's calendar                    |
| Aquarius    | Had an emotion. Took notes.                       | The emotion, in a jar                  |
| Pisces      | Cried at a commercial. For tires.                 | The commercial                         |

Window colors follow the elements: fire red, earth green, air gold, water blue. The
closing wheel is the example chart from "Your Big Three" (`sky.json`, from the app's
engine), with its Moon lit.

## Caption

```text
Your Moon sign is how you act when nobody's watching. I was watching. 🌙🖤

♈ Aries Moon: angry for four minutes. Then hungry.
♉ Taurus Moon: canceled plans. Never been happier.
♊ Gemini Moon: rehearsed the argument. Won it.
♋ Cancer Moon: kept the birthday card. From 2009.
♌ Leo Moon: gave a speech. To the dog.
♍ Virgo Moon: cleaned the kitchen. It wasn't about the kitchen.
♎ Libra Moon: wrote "no worries!" Had worries.
♏ Scorpio Moon: said "I'm fine." Started a file.
♐ Sagittarius Moon: felt a feeling. Booked a flight.
♑ Capricorn Moon: scheduled a cry. Thursday, at four.
♒ Aquarius Moon: had an emotion. Took notes.
♓ Pisces Moon: cried at a commercial. For tires.

Which window is yours? Tell Daisy 👇

Don't know your Moon sign? Find it at celestialatlas.app ✨

#moonsign #astrology #zodiacsigns #birthchart #celestialatlas
```

## Sources

- Daisy: `../daisy-jan-3/art/daisy.jpg`. `daisy.mp4` is that picture speaking the
  voiceover (HeyGen Avatar 6, through ElevenLabs).
- Voice: ElevenLabs, Eleven v4, voice "Fiona" (`RXtWW6etvimS8QJ5nhVk`), with its longer
  pauses shortened and 1.8 seconds of silence added at the end so that her footage
  covers the ending.
- Music: the Daisy series theme. The windows and sound effects are made in code.

## Rebuild

From the repository root, after `npm ci` in `celestial-atlas`:

```bash
node docs/social/tiktok/tools/video-daisy-moon-signs.mjs
```
