// Leo: The 2027 Rebrand, rendered by lib/rebrand-video.mjs.
// Dates come from data/sky-2027.json and are shown in US Eastern time.
// Usage: node tools/video-leo-rebrand-2027.mjs [--still 0.5,3 outDir]
import { enters, solarEclipse, station } from "./lib/rebrand-kit.mjs";
import { lunation, rebrand } from "./lib/rebrand-video.mjs";

await rebrand({
  sign: "leo",
  name: "Leo",
  bits: ["#ffd21f", "#ffffff", "#ff9a1f"],
  // face position in each painting, as a share of its width and height
  face: {
    old: [0.5, 0.35],
    new: [0.46, 0.31],
    p1: [0.47, 0.48],
    p2: [0.45, 0.459],
    p3: [0.45, 0.455],
    p4: [0.4, 0.465],
    twist: [0.45, 0.412],
  },
  old: [
    ["Checking the likes!", "CHECKING THE LIKES"],
    ["Nine outfit changes!", "9 OUTFIT CHANGES"],
  ],
  scenes: [
    {
      team: "sun",
      name: "THE SUN",
      pill: "YOUR RULER",
      beats: [
        [
          "The Sun, your |ruler! Literally the |center of the |solar system!",
          "LITERALLY THE CENTER",
          "OF THE SOLAR SYSTEM",
        ],
        ["Relatable!", "RELATABLE!"],
      ],
    },
    {
      team: "jupiter",
      name: "JUPITER",
      pill: "PLANET OF LUCK",
      beats: [
        [
          "And Jupiter, |planet of luck, |in your sign, |until July!",
          "IN YOUR SIGN",
          "UNTIL JULY!",
        ],
        ["Lucky you!", "LUCKY YOU!"],
      ],
    },
    {
      phase: "PREVIEW NIGHT!",
      say: "Preview night!",
      beats: [
        [
          "January twenty-second, |Full Moon in Leo!",
          lunation("Full Moon", "Leo"),
          "FULL MOON IN LEO",
        ],
        ["One seat in the house!", "ONE SEAT"],
        ["It's yours!", "IT'S YOURS!"],
      ],
    },
    {
      phase: "REHEARSALS!",
      say: "Rehearsals!",
      beats: [
        [
          "February twenty-first, |Mars is back in Leo!",
          enters("mars", "Virgo", "Leo"),
          "MARS IS BACK IN LEO",
        ],
        ["Practice the |hair flip!", "PRACTICE THE", "HAIR FLIP!"],
        ["Again!", "AGAIN!"],
      ],
    },
    {
      phase: "HIT THE GAS!",
      say: "Hit the gas!",
      beats: [
        [
          "April twelfth, |Jupiter goes direct in Leo!",
          station("jupiter", "direct"),
          "JUPITER DIRECT",
        ],
        ["Green light!", "GREEN LIGHT!"],
        ["Go, go, go!", "GO, GO, GO!"],
      ],
    },
    {
      phase: "BIRTHDAY SEASON!",
      say: "Birthday season!",
      beats: [
        [
          "Leo season starts |July twenty-second!",
          "LEO SEASON",
          enters("sun", "Cancer", "Leo"),
        ],
        [
          "And July twenty-seventh, |Venus arrives in Leo!",
          enters("venus", "Cancer", "Leo"),
          "VENUS IN LEO",
        ],
        ["Bigger cake!", "BIGGER CAKE!"],
      ],
    },
    {
      twist: true,
      beats: [
        [
          "July twenty-sixth, |Jupiter enters Virgo, your money house!",
          enters("jupiter", "Leo", "Virgo"),
          "YOUR MONEY HOUSE",
        ],
        ["Applause, |now in cash!", "APPLAUSE,", "NOW IN CASH!"],
      ],
    },
    {
      reveal: [
        ["And August second!", solarEclipse("Leo")],
        ["Total solar eclipse, |in Leo!", "TOTAL SOLAR ECLIPSE", "IN LEO!"],
      ],
    },
  ],
  checks: [
    ["Still fabulous!", "STILL FABULOUS"],
    ["Fully paid!", "FULLY PAID"],
    ["Even more hair!", "EVEN MORE HAIR"],
  ],
});
