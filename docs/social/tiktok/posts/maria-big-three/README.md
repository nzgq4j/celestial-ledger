# TikTok video: Tus tres signos, con María

The Spanish counterpart of `../daisy-big-three`, for speakers of Mexican Spanish.
María is Daisy's Spanish-language counterpart: friendly, warm, Mexico City accent.

`video.mp4`: 44 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. Nothing in it is tied
to a date, so it can be pinned and reposted. `cover.png` is the cover image.

| Part       | María says                                                                                                                  | On screen                               |
| ---------- | --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| Hook       | No eres un solo signo. Eres por lo menos tres.                                                                              | María; the three symbols appear         |
| Intro      | Soy María. Y estos son tus tres signos.                                                                                     | Tus tres signos                         |
| Sol        | Tu Sol es quien eres. Es el de la taza.                                                                                     | The Sun rises behind a mug              |
| Luna       | Tu Luna es lo que necesitas. Así eres a las dos de la mañana.                                                               | The Moon over María, 2:00 a. m.         |
| Ascendente | Tu Ascendente es lo primero que la gente ve de ti. Es el signo que iba saliendo por el este, en el minuto en que naciste.   | The zodiac turning past the east        |
|            | Cambia más o menos cada dos horas. Así que sí. Márcale a tu mamá.                                                           | Noon to midnight, Aries to Libra        |
| Mix        | Digamos que eres Sol en Capricornio, Luna en Sagitario, Ascendente en Aries.                                                | All three lit on one chart              |
|            | Chamba seria. Maleta lista. Y ya con un pie en la puerta.                                                                   | The three lines                         |
| Close      | Si tu horóscopo nunca suena a ti, es que solo has leído la tercera parte. Encuentra los tres, en Celestial Atlas punto app. | Two of the three dim; chart and address |

## Caption

```text
No eres un solo signo. Eres por lo menos tres. ✨

☀️ Tu Sol es quien eres. (Es el de la taza.)
🌙 Tu Luna es lo que necesitas. (Así eres a las 2 a. m.)
🌅 Tu Ascendente es lo primero que la gente ve de ti.

Tu Ascendente es el signo que iba saliendo por el este en el minuto en que naciste, y cambia más o menos cada dos horas. Así que sí. Márcale a tu mamá. 📞

Si tu horóscopo nunca suena a ti, es que solo has leído la tercera parte.

Cuéntame tus tres signos en los comentarios: ☀️ 🌙 🌅

Guárdalo para quien siempre dice "yo no me parezco a mi signo" 📌

Encuentra los tres ✨ celestialatlas.app

#astrología #signos #ascendente #signolunar #celestialatlas
```

## Sources

- María: an invented, generated character. `art/maria.jpg` is the square cut of her portrait.
- `daisy.mp4` (the file name the shared code reads) is that picture speaking the voiceover
  (HeyGen Avatar 6, through ElevenLabs). To save credits, only the 29.8 seconds where she is
  on screen were filmed, from `art/onscreen.mp3`, and then put back in place with
  `tools/place-talking-parts.py talk.mp4 daisy.mp4 43.8 0,6.78,0 9.88,16.9,6.98 22.84,25.26,14.2 30.82,43.8,16.82`.
- Voice: ElevenLabs, Eleven v4, voice "Adri Chilanga" (`z1ngDYs2H24Xsd8ts3az`), the owner's
  choice for its lower, calmer sound, with 1.8 seconds of silence added at the end.
  "Digamos que eres Sol en Capricornio..." was recorded again, because "Sol" was not clear, and set
  to the pitch and pace of the lines around it.
- Colors: dark green and gold, set by `theme` in `tools/video-maria-big-three.mjs`.
- Chart: the same real chart as Daisy's (`sky.json`): New York, noon, January 4, 2027.
- Music: the Daisy series theme. Sound effects are made in code.

## Rebuild

The scenes are shared with Daisy's video in `tools/lib/big-three.mjs`.

```bash
node docs/social/tiktok/tools/video-maria-big-three.mjs
```
