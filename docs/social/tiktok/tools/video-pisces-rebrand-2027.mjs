// Pisces: The 2027 Rebrand, rendered by lib/rebrand-video.mjs.
// Dates come from data/sky-2027.json and are shown in US Eastern time.
// Usage: node tools/video-pisces-rebrand-2027.mjs [--still 0.5,3 outDir]
import { enters, solarEclipse } from "./lib/rebrand-kit.mjs";
import { lunation, rebrand, stay } from "./lib/rebrand-video.mjs";

await rebrand({
  sign: "pisces",
  name: "Pisces",
  bits: ["#8ff0ff", "#ffffff", "#ff9ad5"],
  closingHit: true,
  // face position in each painting, as a share of its width and height
  face: {
    old: [0.53, 0.33],
    new: [0.52, 0.33],
    p1: [0.52, 0.47],
    p2: [0.5, 0.46],
    p3: [0.5, 0.465],
    p4: [0.52, 0.46],
    twist: [0.53, 0.31],
  },
  old: [
    ["Daydreaming in meetings!", "DAYDREAMING IN MEETINGS"],
    ["Lost the keys again!", "LOST THE KEYS AGAIN"],
  ],
  scenes: [
    {
      team: "neptune",
      name: "NEPTUNE",
      pill: "YOUR RULER",
      beats: [
        [
          "Neptune, your |ruler, in your |money house, |all year!",
          "IN YOUR MONEY HOUSE",
          "ALL YEAR!",
        ],
        ["Dreams that |pay the rent!", "DREAMS THAT", "PAY THE RENT!"],
      ],
    },
    {
      team: "jupiter",
      name: "JUPITER",
      pill: "PLANET OF LUCK",
      beats: [
        [
          "And |Jupiter, |on his way to |your love house!",
          "ON HIS WAY TO",
          "YOUR LOVE HOUSE",
        ],
        ["With flowers!", "WITH FLOWERS!"],
      ],
    },
    {
      phase: "WAKE UP!",
      say: "Wake up!",
      beats: [
        [
          "Pisces season starts |February eighteenth!",
          "PISCES SEASON",
          enters("sun", "Aquarius", "Pisces"),
        ],
        ["Good morning!", "GOOD MORNING!"],
      ],
    },
    {
      phase: "MAKE THE WISH!",
      say: "Make the wish!",
      beats: [
        [
          "March eighth, |New Moon in Pisces!",
          lunation("New Moon", "Pisces"),
          "NEW MOON IN PISCES",
        ],
        ["Write it down!", "WRITE IT DOWN!"],
        ["Not on your hand!", "NOT ON YOUR HAND!"],
      ],
    },
    {
      phase: "BE IRRESISTIBLE!",
      say: "Be irresistible!",
      beats: [
        [
          "Venus in Pisces, |March twenty-sixth to April nineteenth!",
          "VENUS IN PISCES",
          stay("venus", "Aquarius", "Pisces", "Aries"),
        ],
        ["Her favorite sign!", "HER FAVORITE SIGN"],
        ["No notes!", "NO NOTES!"],
      ],
    },
    {
      phase: "LET LOVE IN!",
      say: "Let love in!",
      beats: [
        [
          "July twenty-sixth, |Jupiter enters Virgo, your love house!",
          enters("jupiter", "Leo", "Virgo"),
          "YOUR LOVE HOUSE",
        ],
        ["Answer the door!", "ANSWER THE DOOR!"],
      ],
    },
    {
      twist: true,
      beats: [
        [
          "August second, |total solar eclipse in |Leo!",
          solarEclipse("Leo"),
          "TOTAL SOLAR ECLIPSE",
          "IN LEO",
        ],
        ["You have a |routine!", "YOU HAVE", "A ROUTINE!"],
        ["And you |like it!", "AND YOU", "LIKE IT!"],
      ],
    },
    {
      reveal: [
        ["And September fifteenth!", lunation("Full Moon", "Pisces")],
        ["Full Moon in |Pisces!", "FULL MOON", "IN PISCES!"],
      ],
    },
  ],
  checks: [
    ["Still dreaming!", "STILL DREAMING"],
    ["With a deadline!", "WITH A DEADLINE"],
    ["Found the keys!", "FOUND THE KEYS"],
  ],
});
