# Daily post: January 1, 2027

One short video with the day's chart, number and card, leading to one piece of
advice. Daisy is on camera in the opening and closing clips only; the body has
her voice alone. 34 seconds.

- **Chart:** the Sun meets Mercury in Capricorn at 12:09 PM Eastern
  (`sky.json`, from `tools/sky-daily-brief.ts`).
- **Number:** 1+1+2+0+2+7 = 13, 1+3 = 4 (the app's universal day).
- **Card:** Ace of Wands, the same card as day 1 of the challenge.

## Post text

```text
January 1: the Sun meets Mercury in Capricorn, it's a 4 day, and my card is the Ace of Wands.

I'm turning one card a day in January, and we want to reach 5,000 followers by the 31st. Follow along and see where the stars take us together.

Start one thing today, and write down the first step.

What card did you get? Get yours free at celestialatlas.app

#31CardsWithDaisy #tarot #astrology #numerology #5KChallenge
```

## Script

> **Opening clip:** I'm Daisy, and here's your day.
>
> **Body:** Just after noon Eastern, the Sun meets Mercury in Capricorn, so if
> you've been meaning to make a plan, today's good for it. The number for today is
> four, and four likes to build things slowly. And my card is the Ace of Wands,
> which is one hand holding one branch. It's a beginning, and it's a small one. So
> start one thing today, and write down the first step. Then get your own free card
> on Celestial Atlas, and tell me what you got.
>
> **Closing clip:** We want to reach five thousand follows this month, so
> click that button and see where the stars take us... together.

## Make it again

`node docs/social/tiktok/tools/video-daily-jan-1.mjs`

The clips are in `series/daily/` and are the same every day in January. The shared
parts are in `tools/lib/daily.mjs`. A new day needs a folder with `body.mp3`,
`music.mp3`, `sky.json` and `art/`, and a short script like
`video-daily-jan-1.mjs`. The recording costs about 260 ElevenLabs credits a day,
and checking its words about 160.
