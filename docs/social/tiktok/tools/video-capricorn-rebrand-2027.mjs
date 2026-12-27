// Capricorn: The 2027 Rebrand, rendered by lib/rebrand-video.mjs.
// Dates come from data/sky-2027.json and are shown in US Eastern time.
// Usage: node tools/video-capricorn-rebrand-2027.mjs [--still 0.5,3 outDir]
import { enters, solarEclipse } from "./lib/rebrand-kit.mjs";
import { lunation, rebrand, stay } from "./lib/rebrand-video.mjs";

await rebrand({
  sign: "capricorn",
  name: "Capricorn",
  bits: ["#ffd21f", "#ffffff", "#7ff0b0"],
  // face position in each painting, as a share of its width and height
  face: {
    old: [0.43, 0.29],
    new: [0.48, 0.33],
    p1: [0.48, 0.405],
    p2: [0.52, 0.48],
    p3: [0.48, 0.425],
    p4: [0.43, 0.48],
    twist: [0.48, 0.29],
  },
  old: [
    ["Emails at midnight!", "EMAILS AT MIDNIGHT"],
    ["Vacation? What vacation?", "VACATION? WHAT VACATION?"],
  ],
  scenes: [
    {
      team: "saturn",
      name: "SATURN",
      pill: "YOUR RULER",
      beats: [
        [
          "Saturn, your |ruler, in your |home house, |all year!",
          "IN YOUR HOME HOUSE",
          "ALL YEAR!",
        ],
        ["Now he |works from home!", "NOW HE", "WORKS FROM HOME!"],
      ],
    },
    {
      team: "venus",
      name: "VENUS",
      pill: "VISITING TWICE",
      beats: [
        ["And Venus, |visiting your sign twice!"],
        ["She brought |chocolate!", "SHE BROUGHT", "CHOCOLATE!"],
      ],
    },
    {
      phase: "SIGN THE CONTRACT!",
      say: "Sign the contract!",
      beats: [
        [
          "January seventh, |New Moon in Capricorn!",
          lunation("New Moon", "Capricorn"),
          "NEW MOON IN CAPRICORN",
        ],
        ["One goal!", "ONE GOAL!"],
        ["Fine, five!", "FINE, FIVE!"],
      ],
    },
    {
      phase: "GET SPOILED!",
      say: "Get spoiled!",
      beats: [
        [
          "Venus in Capricorn, |February third to March first!",
          "VENUS IN CAPRICORN",
          stay("venus", "Sagittarius", "Capricorn", "Aquarius"),
        ],
        ["Just say |thank you!", "JUST SAY", "THANK YOU!"],
      ],
    },
    {
      phase: "TAKE A BOW!",
      say: "Take a bow!",
      beats: [
        [
          "July eighteenth, |Full Moon in Capricorn!",
          lunation("Full Moon", "Capricorn"),
          "FULL MOON IN CAPRICORN",
        ],
        ["That applause? |For you!", "THAT APPLAUSE?", "FOR YOU!"],
      ],
    },
    {
      phase: "USE YOUR VACATION DAYS!",
      say: "Use your vacation days!",
      beats: [
        [
          "July twenty-sixth, |Jupiter enters Virgo, your travel house!",
          enters("jupiter", "Leo", "Virgo"),
          "YOUR TRAVEL HOUSE",
        ],
        ["Phone? |What phone?", "PHONE?", "WHAT PHONE?"],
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
        ["The old you |just retired!", "THE OLD YOU", "JUST RETIRED!"],
        ["Full benefits!", "FULL BENEFITS!"],
      ],
    },
    {
      reveal: [
        ["And December twenty-seventh!", lunation("New Moon", "Capricorn", 1)],
        ["A second New Moon |in Capricorn!", "NEW MOON NO. 2", "IN CAPRICORN!"],
      ],
    },
  ],
  checks: [
    ["Still the boss!", "STILL THE BOSS"],
    ["Logs off at five!", "LOGS OFF AT 5"],
    ["Actually laughs!", "ACTUALLY LAUGHS"],
  ],
});
