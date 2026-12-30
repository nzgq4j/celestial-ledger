# TikTok video: Ask It a Better Question (Daisy)

Ready to post: `video.mp4` (1080×1920, 38.3 s) and `cover.png`. The first of the "how to read"
series, and the pattern for the other nine: Daisy speaks to the camera for the opening and the last
line, and the app fills the screen in between with her voice over it.

## Script

> Say you've been offered a job and you ask the cards, "Should I take it?" You get the Hermit.
> That isn't a yes or a no, so now you're annoyed at a card.
>
> Try asking, "What do I need to figure out before I answer them?" Same card. The app says,
> "Step back and think it through alone; the answer isn't in the noise." Okay, so maybe stop
> asking everyone you know what they'd do, and take a night with it.
>
> Before you tap Daily Draw, say your question out loud. If it can be answered yes or no,
> change it. Then save the reading and write your question in the note, because you will forget
> what you asked.
>
> Your card for today is free on Celestial Atlas. Go ask it something good.

The last line is the series call to action. "Your card for today is free on Celestial Atlas" stays
the same in every video and the second sentence changes with the topic. The two Atlas+ videos need
their own line, because the feature they show is not free.

## Voice for this series

Full sentences, one person's situation per video, at most one joke. No matched fragments and no
punchline on every line. Quote the app's own card text exactly.

## App recording

`app.mp4` is the app itself (demo build, fictional sample member, free account): Tarot,
Traditional deck, Daily Draw, The Hermit, What It Means, Save to journal, then the question
typed as the note. The draw is steered to The Hermit because the script uses that card.
`steps.json` lists when each step happens, in seconds.

In `celestial-atlas`, run `npx vite preview --port 4173` on a build without account settings.
Then, from this folder's `tools`:

```bash
node capture-tarot.mjs better-questions <celestial-atlas folder> <output folder>
```

## Files

| File                              | What it is                                                       |
| --------------------------------- | ---------------------------------------------------------------- |
| `voiceover.mp3`                   | the whole script, in two takes (ElevenLabs, "Fiona")             |
| `voice-open.mp3`, `voice-end.mp3` | the parts Daisy says on camera                                   |
| `open.mp4`, `end.mp4`             | Daisy speaking those parts (HeyGen Avatar 6 in ElevenLabs)       |
| `app.mp4`                         | the app recording                                                |
| `music.mp3`                       | the Daisy series theme, from `daisy-minor-arcana`                |
| `timing.json`                     | when each word lands, from a separate transcription of the voice |

To rebuild, from the `tools` folder: `node video-daisy-better-questions.mjs`. Shared parts are in
`lib/how-to.mjs` and `lib/daisy.mjs`.

## Caption

```text
If you ask the cards "Should I take the job?" and you get the Hermit, you're going to be annoyed at the Hermit. It wasn't really a yes or no kind of card.

Try "What do I need to figure out before I answer them?" You get the same card, and now you can do something with it.

Say your question out loud before you tap. If it can be answered yes or no, change it. And write it in the note, because you will forget what you asked.

Leave your yes or no question in the comments and we'll help you turn it into a better one. 👇

Try it with your free daily card at celestialatlas.app

#tarot #tarotreading #tarottips #learntarot #celestialatlas
```
