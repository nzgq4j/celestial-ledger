# TikTok photo post: Your Cat Explains Tarot

Ready to post: ten slides (1080×1920), `slide-01` to `slide-10`, in order. Eight cards from The
Whimsical Cats deck, each with what the cat says and what the card means. The deck is part of
Atlas+, so the last slide offers the 3-day free trial and not the free daily card.

| Slide | Card               | The cat says                              | What it means                                                        |
| ----- | ------------------ | ----------------------------------------- | -------------------------------------------------------------------- |
| 1     | Nine of Cups       |                                           | Cover                                                                |
| 2     | The Emperor        | This is my chair. You get the floor.      | Set your rules, and stick to them.                                   |
| 3     | The High Priestess | I saw everything. I'm saying nothing.     | Trust what you know. You don't have to say it out loud yet.          |
| 4     | Strength           | I didn't raise a paw. I just waited.      | Stay calm and be patient. You don't need to force it.                |
| 5     | Four of Cups       | It's a lovely cup. I'll think about it.   | You're allowed to pause before you decide how you feel.              |
| 6     | Two of Swords      | I want to go out. I also want to stay in. | There's a choice here, and you've been putting it off.               |
| 7     | The Hermit         | I'm not hiding. I'm thinking.             | Step back and work it out on your own for a while.                   |
| 8     | Four of Pentacles  | I'm not using it. Don't touch it.         | Look after what you've built, and notice how hard you're holding on. |
| 9     | Four of Swords     | I've been awake for almost an hour.       | Stop and rest before you start the next thing.                       |
| 10    | The Sun            |                                           | Meet all 78 cats                                                     |

The pictures in `art` are the deck's own paintings, without their borders. To rebuild:
`node docs/social/tiktok/tools/post-cat-explains-tarot.mjs`

## Sound

`purr-loop.wav` (36 seconds) is mystical bells and pads with a soft purr under them, and repeats
without a gap. `purr-loop-2x.mp3` is the same loop twice (72 seconds). The music and the purr in
`sound` were made with ElevenLabs. To mix them again, with the purr louder or softer (the number is
how far it sits under the music, in dB):
`python3 docs/social/tiktok/tools/sound-cat-loop.py docs/social/tiktok/posts/cat-explains-tarot 11`

## Caption

```text
If you've ever lived with a cat, you already know more tarot than you think.

The Hermit is under the bed. The Emperor is in your chair. The Two of Swords has been standing at the open door for ten minutes and would like you to stop asking.

Which one lives at your house? Tell us their name and which card they are. 👇

Send this to someone whose cat is definitely the Four of Pentacles. 🐾

Meet all 78 cats with Atlas+, free for 3 days at celestialatlas.app

#tarot #cattok #catsoftiktok #learntarot #celestialatlas
```
