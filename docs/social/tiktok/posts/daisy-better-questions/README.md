# TikTok video: Ask It a Better Question (Daisy)

In production. The first of the "how to read" series: mindset and questions, shown in the app.
The owner approved the script below as written. Daisy's voice and footage follow the ElevenLabs
credit reset on January 12, 2027.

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

## Caption

```text
If you ask the cards "Should I take the job?" and you get the Hermit, you're going to be annoyed at the Hermit. It wasn't really a yes or no kind of card.

Try "What do I need to figure out before I answer them?" You get the same card, and now you can do something with it.

Say your question out loud before you tap. If it can be answered yes or no, change it. And write it in the note, because you will forget what you asked.

Leave your yes or no question in the comments and we'll help you turn it into a better one. 👇

Try it with your free daily card at celestialatlas.app

#tarot #tarotreading #tarottips #learntarot #celestialatlas
```
