# TikTok video: Ask the Atlas (Daisy)

Introduces the feature: Daisy opens and closes on camera in full motion, and the app fills the
screen in between. 34 seconds, 1080 × 1920.

## Script

It opens without words for 1.7 seconds: Daisy frowns at her phone, types a text and deletes it. Then she
looks up and speaks.

> I've rewritten the same text four times, and I still haven't sent it. So I asked the Atlas.
>
> This is new in Celestial Atlas. Open Tarot, and it's right there at the top. Think of your
> question. You don't have to type anything. Then tap the globe, or give your phone a shake, and
> wait for it.
>
> A door is opening. Okay. I'm sending it.
>
> It's free, and you can ask as many times as you like.
>
> It's waiting for you on Celestial Atlas. Go ask it yours, and tell me what it says.

## Caption

```text
I rewrote the same text four times. Then I asked the Atlas 🔮

Ask the Atlas is new, and it's free. Open Tarot, think of your question, then tap the globe or shake your phone.

Go ask it yours and tell me what it says 👇

celestialatlas.app, on the web and on Google Play

#tarot #tarottok #astrology #celestialatlas
```

Turn on TikTok's AI-generated content label and content disclosure.

## Sources

- Daisy: look 7, chosen by the owner: short bob, black sleeveless top, pearl stud, in a modern suburban
  backyard by day. On the Daisy flow in ElevenLabs (GPT Image 2.5): `open-frame.png` (with the phone) is node
  `TqVrUC7aGKmhtKS5nVet`; `start-frame.png` (square to the camera, for the closing) is `dKBXQeDcp7cMPzp6WMEI`.
- Her shots: Gemini Omni Flash 1.2 (nodes `Bu58iQP1wfaXy8OJwIlf`, `FnoSDYHAEVznRrqk4P5f`), with each picture as
  the exact first frame and the camera still. `open-footage.mp4` has its first 1.5 seconds slowed to 1.9, so she
  looks up as the voice starts. Lips matched to `open-voice.mp3` and `close-voice.mp3` by Eleven Lipsync, then
  brought to 30 fps with `tools/smooth-lip-match.py`: `open.mp4`, `close.mp4`. 13,374 credits in all.
- Voice: ElevenLabs, Eleven v4, "Fiona" (`RXtWW6etvimS8QJ5nhVk`), take 1.
- App: `app/`, recorded from the app itself by `tools/capture-ask.mjs`. The answers are steered to "A door
  is opening", "Your stars are smiling" and "Talk it over with a friend". `ask.wav` is the app's own sound.
- Music: the Daisy series theme.

**Closing being remade:** the owner saw her head bounce after the last word (a quick jerk in the generated shot, 4.4
to 4.7 seconds into `close.mp4`) and asked for a more natural pose than arms at her sides. `start-frame.png` is now
the folded-arms picture (node `DNA97hDzc6yGV9xoua2a`); `close.mp4` and `video.mp4` are still the earlier take.

Rebuild: `node docs/social/tiktok/tools/video-daisy-ask-the-atlas.mjs`.
