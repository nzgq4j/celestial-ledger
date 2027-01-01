# Daisy: study images

Looks for Daisy, kept for later videos. She is an invented character; the face stays the
same in each one. The sample covers use a placeholder title.

| Look                                                     | Portrait                            | Sample cover          |
| -------------------------------------------------------- | ----------------------------------- | --------------------- |
| 1. Bob, hoop earring, black and white (the first videos) | `01-bob-black-and-white.jpg`        |                       |
| 2. Tight high ponytail, hoop earring, black and white    | `02-ponytail-black-and-white.jpg`   | `02-sample-cover.jpg` |
| 3. Tight high ponytail, pearl studs, color               | `03-ponytail-pearls-color.jpg`      | `03-sample-cover.jpg` |
| 4. Bob, pearl stud, black and white                      | `04-bob-pearls-black-and-white.jpg` |                       |
| 5. Bob, pearl stud, color                                | `05-bob-pearls-color.jpg`           |                       |
| 6. Look 3 in a white blouse and dark green jacket, 9:16  | `06-ponytail-green-jacket.jpg`      |                       |
| 7. Look 5 in a modern backyard by day, square on, 9:16   | `07-bob-black-top-backyard.jpg`     |                       |

Looks 2 and 3 were edited from look 1 through ElevenLabs (GPT Image 2.5). On the Daisy
flow there, their nodes are `NPyPZ618KkbLJ0pClUuH` and `GGtnVELwLKuT81V4gZ9t`.

Look 5 was edited from look 1 the same way (node `q8lFL8RSIfDaDsbU5mL8`). Look 4 is look 5
converted to black and white here, so the two match exactly; attach it to the flow before use.

Look 6 was edited from look 3 (node `NNRFMaZ7JrsHmjRmL4BR`): three-quarter view, level eyebrows, dark
granite wall. It is the first look made for full motion; see `../posts/daisy-january-story/`.

Look 7 was edited from look 5's hair and top (node `DNA97hDzc6yGV9xoua2a`, arms loosely folded), made for full motion; the version
with a phone is in `../posts/daisy-ask-the-atlas/`.

To use a look, animate its portrait with the new voiceover. Look 2 is 16:9 and needs a
square crop first. For a color look, pass `color: true` to `daisyVideo`.
