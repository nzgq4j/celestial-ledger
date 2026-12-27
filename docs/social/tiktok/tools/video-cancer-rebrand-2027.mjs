// Cancer: The 2027 Rebrand, rendered by lib/rebrand-video.mjs.
// Dates come from data/sky-2027.json and are shown in US Eastern time.
// Usage: node tools/video-cancer-rebrand-2027.mjs [--still 0.5,3 outDir]
import { enters, solarEclipse, station } from "./lib/rebrand-kit.mjs";
import { lunation, rebrand, stay } from "./lib/rebrand-video.mjs";

await rebrand({
  sign: "cancer",
  name: "Cancer",
  bits: ["#ffffff", "#9fe8ff", "#ffd21f"],
  closingHit: true,
  // face position in each painting, as a share of its width and height
  face: {
    old: [0.52, 0.36],
    new: [0.48, 0.25],
    p1: [0.53, 0.44],
    p2: [0.52, 0.415],
    p3: [0.53, 0.44],
    p4: [0.5, 0.445],
    twist: [0.42, 0.33],
  },
  old: [
    ["Hiding in the shell!", "HIDING IN THE SHELL"],
    ["Feeding everybody else!", "FEEDING EVERYBODY ELSE"],
  ],
  scenes: [
    {
      team: "moon",
      name: "THE MOON",
      pill: "YOUR RULER",
      beats: [
        [
          "The Moon, your |ruler! A |new sign every |two or three days!",
          "A NEW SIGN EVERY",
          "2–3 DAYS!",
        ],
        [
          "That's not moody, |that's range!",
          "THAT'S NOT MOODY",
          "THAT'S RANGE!",
        ],
      ],
    },
    {
      team: "jupiter",
      name: "JUPITER",
      pill: "YOUR MONEY HOUSE",
      beats: [
        ["And Jupiter, in your |money house, |until July!", "UNTIL JULY!"],
        ["He tips well!", "HE TIPS WELL!"],
      ],
    },
    {
      phase: "RAISE YOUR RATES!",
      say: "Raise your rates!",
      beats: [
        [
          "April twelfth, |Jupiter goes direct in Leo!",
          station("jupiter", "direct"),
          "JUPITER DIRECT",
        ],
        ["Love is free!", "LOVE IS FREE"],
        ["Lasagna is not!", "LASAGNA IS NOT!"],
      ],
    },
    {
      phase: "COME OUT OF THE SHELL!",
      say: "Come out of the shell!",
      beats: [
        [
          "Cancer season starts |June twenty-first!",
          "CANCER SEASON",
          enters("sun", "Gemini", "Cancer"),
        ],
        ["Hello, sunshine!", "HELLO, SUNSHINE!"],
      ],
    },
    {
      phase: "TURN DOWN THE LIGHTS!",
      say: "Turn down the lights!",
      beats: [
        [
          "Venus in Cancer, |July second to July twenty-seventh!",
          "VENUS IN CANCER",
          stay("venus", "Gemini", "Cancer", "Leo"),
        ],
        [
          "And July third, |New Moon in Cancer!",
          lunation("New Moon", "Cancer"),
          "NEW MOON IN CANCER",
        ],
        ["Table for two!", "TABLE FOR TWO!"],
      ],
    },
    {
      phase: "SAY IT OUT LOUD!",
      say: "Say it out loud!",
      beats: [
        [
          "July twenty-sixth, |Jupiter enters Virgo, your voice house!",
          enters("jupiter", "Leo", "Virgo"),
          "YOUR VOICE HOUSE",
        ],
        ["Sing it!", "SING IT!"],
        ["They're listening!", "THEY'RE LISTENING!"],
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
        ["New price tag!", "NEW PRICE TAG!"],
        ["Everybody pays!", "EVERYBODY PAYS!"],
      ],
    },
    {
      reveal: [
        ["And November thirteenth!", lunation("Full Moon", "Taurus")],
        ["Full Moon in |Taurus!", "FULL MOON", "IN TAURUS"],
        ["The Moon's |favorite sign!", "THE MOON'S", "FAVORITE SIGN!"],
      ],
    },
  ],
  checks: [
    ["Soft heart!", "SOFT HEART"],
    ["Firm prices!", "FIRM PRICES"],
    ["Still has snacks!", "STILL HAS SNACKS"],
  ],
});
