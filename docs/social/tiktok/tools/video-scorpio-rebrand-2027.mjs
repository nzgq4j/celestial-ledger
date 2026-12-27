// Scorpio: The 2027 Rebrand, rendered by lib/rebrand-video.mjs.
// Dates come from data/sky-2027.json and are shown in US Eastern time.
// Usage: node tools/video-scorpio-rebrand-2027.mjs [--still 0.5,3 outDir]
import { solarEclipse } from "./lib/rebrand-kit.mjs";
import { lunation, rebrand, stay } from "./lib/rebrand-video.mjs";

await rebrand({
  sign: "scorpio",
  name: "Scorpio",
  bits: ["#ff5a4a", "#ffd21f", "#ffffff"],
  // face position in each painting, as a share of its width and height
  face: {
    old: [0.5, 0.37],
    new: [0.47, 0.44],
    p1: [0.52, 0.44],
    p2: [0.5, 0.475],
    p3: [0.43, 0.44],
    p4: [0.5, 0.48],
    twist: [0.46, 0.33],
  },
  old: [
    ["Saying, I'm fine!", "“I'M FINE!”"],
    ["Rereading texts from twenty nineteen!", "REREADING TEXTS FROM 2019"],
  ],
  scenes: [
    {
      team: "pluto",
      name: "PLUTO",
      pill: "YOUR RULER",
      beats: [
        [
          "Pluto, your |ruler, in your |home house, |all year!",
          "IN YOUR HOME HOUSE",
          "ALL YEAR!",
        ],
        ["Deep cleaning!", "DEEP CLEANING!"],
      ],
    },
    {
      team: "mars",
      name: "MARS",
      pill: "YOUR OTHER RULER",
      beats: [
        ["And Mars, your |other ruler!"],
        ["He comes home in |September!", "HE COMES HOME", "IN SEPTEMBER!"],
      ],
    },
    {
      phase: "LET IT GO!",
      say: "Let it go!",
      beats: [
        [
          "April twentieth, |Full Moon in Scorpio!",
          lunation("Full Moon", "Scorpio"),
          "FULL MOON IN SCORPIO",
        ],
        ["Old letters? |Gone!", "OLD LETTERS?", "GONE!"],
      ],
    },
    {
      phase: "LET IT ALL GO!",
      say: "Let it all go!",
      beats: [
        [
          "May twentieth, |a second Full Moon in Scorpio!",
          lunation("Full Moon", "Scorpio", 1),
          "FULL MOON NO. 2",
        ],
        ["Yes! |That box too!", "YES!", "THAT BOX TOO!"],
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
        ["Big career moment!", "BIG CAREER MOMENT!"],
        ["Wear the good suit!", "WEAR THE GOOD SUIT!"],
      ],
    },
    {
      phase: "SHOW YOUR POWER!",
      say: "Show your power!",
      beats: [
        [
          "Mars in Scorpio, |September first to October fifteenth!",
          "MARS IN SCORPIO",
          stay("mars", "Libra", "Scorpio", "Sagittarius"),
        ],
        ["Full throttle!", "FULL THROTTLE!"],
        ["Bring the cat!", "BRING THE CAT!"],
      ],
    },
    {
      phase: "MAGNET MODE!",
      say: "Magnet mode!",
      beats: [
        [
          "Venus in Scorpio, |October seventh to November first!",
          "VENUS IN SCORPIO",
          stay("venus", "Libra", "Scorpio", "Sagittarius"),
        ],
        ["Don't chase! |Attract!", "DON'T CHASE", "ATTRACT!"],
      ],
    },
    {
      reveal: [
        ["And October twenty-ninth!", lunation("New Moon", "Scorpio")],
        ["New Moon in |Scorpio!", "NEW MOON", "IN SCORPIO!"],
      ],
    },
  ],
  checks: [
    ["Open book!", "OPEN BOOK"],
    ["Locked diary!", "LOCKED DIARY"],
    ["Still mysterious!", "STILL MYSTERIOUS"],
  ],
});
