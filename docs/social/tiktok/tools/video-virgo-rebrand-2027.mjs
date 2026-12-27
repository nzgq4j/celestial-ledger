// Virgo: The 2027 Rebrand, rendered by lib/rebrand-video.mjs.
// Dates come from data/sky-2027.json and are shown in US Eastern time.
// Usage: node tools/video-virgo-rebrand-2027.mjs [--still 0.5,3 outDir]
import { enters, solarEclipse } from "./lib/rebrand-kit.mjs";
import { lunation, rebrand, stay } from "./lib/rebrand-video.mjs";

await rebrand({
  sign: "virgo",
  name: "Virgo",
  bits: ["#ffffff", "#b8f27a", "#ffd21f"],
  // face position in each painting, as a share of its width and height
  face: {
    old: [0.53, 0.32],
    new: [0.5, 0.275],
    p1: [0.43, 0.5],
    p2: [0.53, 0.56],
    p3: [0.37, 0.505],
    p4: [0.48, 0.54],
    twist: [0.43, 0.405],
  },
  old: [
    ["Color-coded panic!", "COLOR-CODED PANIC"],
    ["Fixing everybody else!", "FIXING EVERYBODY ELSE"],
  ],
  scenes: [
    {
      team: "jupiter",
      name: "JUPITER",
      pill: "PLANET OF LUCK",
      beats: [
        [
          "Jupiter, |planet of luck, |moving into your sign!",
          "MOVING INTO YOUR SIGN",
        ],
        ["First visit in |over ten years!", "FIRST VISIT IN", "OVER 10 YEARS!"],
      ],
    },
    {
      team: "mars",
      name: "MARS",
      pill: "YOUR CONTRACTOR",
      beats: [
        ["And Mars, your |contractor!"],
        ["He works fast!", "HE WORKS FAST!"],
      ],
    },
    {
      phase: "THE AUDIT!",
      say: "The audit!",
      beats: [
        [
          "February twentieth, |Full Moon in Virgo!",
          lunation("Full Moon", "Virgo"),
          "FULL MOON IN VIRGO",
        ],
        ["Keep the good!", "KEEP THE GOOD!"],
        ["Shred the rest!", "SHRED THE REST!"],
      ],
    },
    {
      phase: "BUILD IT!",
      say: "Build it!",
      beats: [
        [
          "Mars in Virgo, |May fourteenth to July fifteenth!",
          "MARS IN VIRGO",
          stay("mars", "Leo", "Virgo", "Libra"),
        ],
        ["Finish it!", "FINISH IT!"],
        ["Don't polish it!", "DON'T POLISH IT!"],
      ],
    },
    {
      phase: "LUCK MOVES IN!",
      say: "Luck moves in!",
      beats: [
        [
          "July twenty-sixth, |Jupiter enters Virgo!",
          enters("jupiter", "Leo", "Virgo"),
          "JUPITER IN VIRGO",
        ],
        ["Say yes!", "SAY YES!"],
        ["Before you're ready!", "BEFORE YOU'RE READY!"],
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
        ["Your inner critic?", "YOUR INNER CRITIC?"],
        ["Fired!", "FIRED!"],
      ],
    },
    {
      phase: "GLOW UP!",
      say: "Glow up!",
      beats: [
        [
          "Venus in Virgo, |August twentieth to September thirteenth!",
          "VENUS IN VIRGO",
          stay("venus", "Leo", "Virgo", "Libra"),
        ],
        ["Put down the list!", "PUT DOWN THE LIST"],
        ["Pick up |the cucumber!", "PICK UP", "THE CUCUMBER!"],
      ],
    },
    {
      reveal: [
        ["And August thirty-first!", lunation("New Moon", "Virgo")],
        ["New Moon in |Virgo!", "NEW MOON", "IN VIRGO!"],
      ],
    },
  ],
  checks: [
    ["Shipped it!", "SHIPPED IT"],
    ["Didn't edit it!", "DIDN'T EDIT IT"],
    ["Okay, once!", "OKAY, ONCE"],
  ],
});
