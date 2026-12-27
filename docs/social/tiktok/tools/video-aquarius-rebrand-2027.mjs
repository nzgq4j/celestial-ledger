// Aquarius: The 2027 Rebrand, rendered by lib/rebrand-video.mjs.
// Dates come from data/sky-2027.json and are shown in US Eastern time.
// Usage: node tools/video-aquarius-rebrand-2027.mjs [--still 0.5,3 outDir]
import { enters, solarEclipse, station } from "./lib/rebrand-kit.mjs";
import { lunation, rebrand, stay } from "./lib/rebrand-video.mjs";

await rebrand({
  sign: "aquarius",
  name: "Aquarius",
  bits: ["#7fd8ff", "#c8ff3a", "#ffffff"],
  closingHit: true,
  // face position in each painting, as a share of its width and height
  face: {
    old: [0.53, 0.4],
    new: [0.52, 0.39],
    p1: [0.52, 0.565],
    p2: [0.52, 0.5],
    p3: [0.5, 0.565],
    p4: [0.5, 0.5],
    twist: [0.45, 0.35],
  },
  old: [
    ["Left the group chat!", "LEFT THE GROUP CHAT"],
    ["I don't do feelings!", "“I DON'T DO FEELINGS!”"],
  ],
  scenes: [
    {
      team: "uranus",
      name: "URANUS",
      pill: "YOUR RULER",
      beats: [
        [
          "Uranus, your |ruler, in your |fun house, |all year!",
          "IN YOUR FUN HOUSE",
          "ALL YEAR!",
        ],
        ["Chaos, but |make it a party!", "CHAOS, BUT", "MAKE IT A PARTY!"],
      ],
    },
    {
      team: "pluto",
      name: "PLUTO",
      pill: "IN YOUR SIGN",
      beats: [
        ["And Pluto, |in your sign, |all year!", "ALL YEAR!"],
        ["Total |transformation!", "TOTAL", "TRANSFORMATION!"],
      ],
    },
    {
      phase: "POWER UP!",
      say: "Power up!",
      beats: [
        [
          "Aquarius season starts |January twentieth!",
          "AQUARIUS SEASON",
          enters("sun", "Capricorn", "Aquarius"),
        ],
        ["Plug in!", "PLUG IN!"],
      ],
    },
    {
      phase: "FULL RESET!",
      say: "Full reset!",
      beats: [
        [
          "February sixth, |ring of fire eclipse, |in Aquarius!",
          solarEclipse("Aquarius", "annular"),
          "RING OF FIRE ECLIPSE",
          "IN AQUARIUS",
        ],
        ["Turn it off! |And on again!", "TURN IT OFF!", "AND ON AGAIN!"],
      ],
    },
    {
      phase: "INSTALL FEELINGS!",
      say: "Install feelings!",
      beats: [
        [
          "Venus in Aquarius, |March first to March twenty-sixth!",
          "VENUS IN AQUARIUS",
          stay("venus", "Capricorn", "Aquarius", "Pisces"),
        ],
        ["Download |complete!", "DOWNLOAD", "COMPLETE!"],
      ],
    },
    {
      phase: "LET THEM IN!",
      say: "Let them in!",
      beats: [
        [
          "April twelfth, |Jupiter goes direct, in your love house!",
          station("jupiter", "direct"),
          "JUPITER DIRECT",
        ],
        ["Party for two!", "PARTY FOR TWO!"],
        ["Okay, twelve!", "OKAY, TWELVE!"],
      ],
    },
    {
      twist: true,
      beats: [
        [
          "August second, |total solar eclipse in |Leo, your love house!",
          solarEclipse("Leo"),
          "TOTAL SOLAR ECLIPSE",
          "YOUR LOVE HOUSE",
        ],
        [
          "Player two has |entered the game!",
          "PLAYER TWO HAS",
          "ENTERED THE GAME!",
        ],
      ],
    },
    {
      reveal: [
        ["And August seventeenth!", lunation("Full Moon", "Aquarius")],
        ["Full Moon in |Aquarius!", "FULL MOON", "IN AQUARIUS!"],
      ],
    },
  ],
  checks: [
    ["Has feelings!", "HAS FEELINGS"],
    ["Answered a text!", "ANSWERED A TEXT"],
    ["Still an alien!", "STILL AN ALIEN"],
  ],
});
