# Short video scripts: 2027 Personal Year

Three vertical scripts of about 30 seconds each, for Instagram Reels, YouTube
Shorts or TikTok. **Nothing here is recorded, posted or promoted.**

- **Format:** 1080 × 1920, 9:16.
- **Footage:** only real material: the app screens captured for the store
  listing (`store-listing/`, re-captured with `tools/capture.mjs` as screen
  recordings if motion is wanted), the website calculator and the share cards
  from `/api/og/personal-year`. No stock imagery that suggests a feature the
  app does not have.
- **Captions:** burn in captions for every spoken line, and upload the same
  text as the platform's caption track.
- **Voice:** a calm, unhurried read. Leave the last frame on screen for two
  seconds.
- **Link:** in the post or the profile link, with `utm_source` set to the
  platform (`instagram`, `youtube` or `tiktok`) and `utm_medium=video`.

## Video 1: how your Personal Year is calculated

- **Link:**
  `https://www.celestialatlas.app/personal-year-calculator?utm_source=instagram&utm_medium=video&utm_campaign=personal_year_2027&utm_content=video-method`
- **Cover image:** the story card for 1, the example's result (1080 × 1920):
  `https://www.celestialatlas.app/api/og/personal-year?year=2027&n=1&format=story`
- **Cover alt text:** Card 1 in `social.md`.

| Time       | On screen                                                        | Voice-over and captions                                                                                                               |
| ---------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 0 to 3 s   | Text on the midnight ground: "Your 2027 Personal Year"           | Your Personal Year is a number from 1 to 9. Here is how Celestial Atlas finds it.                                                     |
| 3 to 10 s  | Animated sum: July → 7. 28 → 2 + 8 = 10 → 1                      | Take your birth month and your birth day, and reduce each to one digit. July is 7. The 28th becomes 1.                                |
| 10 to 16 s | 2027 → 2 + 0 + 2 + 7 = 11 → 2                                    | Do the same with the year. 2027 adds up to 11, which Celestial Atlas reduces to 2.                                                    |
| 16 to 22 s | 7 + 1 + 2 = 10 → 1, then the card for 1                          | Add the three: 7, 1 and 2 make 10, which reduces to 1. A Personal Year 1, traditionally associated with beginnings.                   |
| 22 to 30 s | The website calculator, month and day selected, result appearing | Try it with your own birth month and day. The calculator saves and sends nothing. Numerology is a symbolic tradition, for reflection. |

**Post text:**

```text
How is a Personal Year calculated? Month, day and year are each reduced to one digit, then added and reduced again. For 2027, Celestial Atlas uses a 2 Universal Year. Try it with your birth month and day: the calculator saves nothing.
```

The example (July 28 → Personal Year 1) uses the fictional sample birthday
from the store screenshots, calculated with the app's engine
(`celestial-atlas/src/engine/cycles.ts`).

## Video 2: ten questions for the year ahead

- **Link:**
  `https://www.celestialatlas.app/numerology/2027/reflection?utm_source=instagram&utm_medium=video&utm_campaign=personal_year_2027&utm_content=video-reflection`
- **Cover image:** `store-listing/phone-02-reflection.png` (1080 × 1920).
- **Cover alt text:** Celestial Atlas on a phone, under the headline Ten
  questions for the year ahead. The reflection sheet shows the question What
  have I been planning that I could start in the first months of 2027? with
  the answer Sign up for the spring drawing course.

| Time       | On screen                                                     | Voice-over and captions                                                                                                 |
| ---------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 0 to 4 s   | The Today screen with the 2027 Personal Year card             | In Celestial Atlas, Today shows your 2027 Personal Year until March 31.                                                 |
| 4 to 12 s  | Tapping "Write my 2027 reflection"; the sheet opens           | Tap the card to write your 2027 reflection: ten questions, one for each of eight areas of life and two for your number. |
| 12 to 20 s | Typing a short answer to the first question                   | Answer the ones that speak to you and leave the rest blank.                                                             |
| 20 to 26 s | The saved entry "My 2027 reflection" in the journal           | Your answers are saved together as one entry in your journal, to come back to during the year.                          |
| 26 to 30 s | End frame: "Celestial Atlas" and "On Google Play and the web" | A few questions for a new year. Celestial Atlas, on Google Play and on the web.                                         |

**Post text:**

```text
Ten questions for 2027, one for each of eight areas of life and two for your Personal Year. In Celestial Atlas your answers are saved together as one journal entry. There is also a printable version on our website.
```

## Video 3: 2027 in the Energy Calendar

- **Link:**
  `https://www.celestialatlas.app/m/today?energy=2027-01&utm_source=instagram&utm_medium=video&utm_campaign=personal_year_2027&utm_content=video-calendar`
- **Cover image:** `store-listing/phone-04-energy.png` (1080 × 1920).
- **Cover alt text:** The Celestial Atlas Energy Calendar on a phone, under
  the headline Each month of 2027, day by day. January 2027 is shown in the
  month view, with a Personal Month 2 for patience and partnership and a grid
  of days, each with its personal number.

| Time       | On screen                                                                 | Voice-over and captions                                                                            |
| ---------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 0 to 5 s   | The card's "Open 2027 in the Energy Calendar" button                      | Your Personal Year has twelve Personal Months, and every day has a personal number too.            |
| 5 to 13 s  | The Energy Calendar opening at January 2027, month view                   | The Energy Calendar shows them side by side with the Moon and the signs and animals of the season. |
| 13 to 21 s | Tapping one day; its reading opens                                        | Open any day for its theme. The day view is free; the week, month and year views come with Atlas+. |
| 21 to 30 s | End frame: "Celestial Atlas" and "Themes for reflection, not predictions" | One day at a time, if you like. Celestial Atlas, on Google Play and on the web.                    |

**Post text:**

```text
Every day of 2027 has a personal number in Celestial Atlas. The Energy Calendar shows it with the Moon and the season's signs and animals. Day view for everyone; week, month and year with Atlas+.
```
