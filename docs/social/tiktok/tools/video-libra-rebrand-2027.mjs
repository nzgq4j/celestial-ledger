// Libra: The 2027 Rebrand, rendered by lib/rebrand-video.mjs.
// Dates come from data/sky-2027.json and are shown in US Eastern time.
// Usage: node tools/video-libra-rebrand-2027.mjs [--still 0.5,3 outDir]
import { enters, solarEclipse } from "./lib/rebrand-kit.mjs";
import { lunation, rebrand, stay } from "./lib/rebrand-video.mjs";

await rebrand({
  sign: "libra",
  name: "Libra",
  bits: ["#ff9ad5", "#ffffff", "#ffd21f"],
  // face position in each painting, as a share of its width and height
  face: {
    old: [0.5, 0.28],
    new: [0.47, 0.235],
    p1: [0.5, 0.49],
    p2: [0.45, 0.505],
    p3: [0.45, 0.455],
    p4: [0.5, 0.425],
    twist: [0.47, 0.34],
  },
  old: [
    ["Still picking a restaurant!", "STILL PICKING A RESTAURANT"],
    ["Whatever you want!", "“WHATEVER YOU WANT!”"],
  ],
  scenes: [
    {
      team: "venus",
      name: "VENUS",
      pill: "YOUR RULER",
      beats: [
        [
          "Venus, your |ruler! |The one |with the taste!",
          "THE ONE",
          "WITH THE TASTE!",
        ],
      ],
    },
    {
      team: "saturn",
      name: "SATURN",
      pill: "YOUR LOVE HOUSE",
      beats: [
        ["And Saturn, in your |love house, |all year!", "ALL YEAR!"],
        ["He's checking |references!", "HE'S CHECKING", "REFERENCES!"],
      ],
    },
    {
      phase: "PICK ONE!",
      say: "Pick one!",
      beats: [
        [
          "March twenty-second, |Full Moon in Libra!",
          lunation("Full Moon", "Libra"),
          "FULL MOON IN LIBRA",
        ],
        ["Door one? |Door two?", "DOOR ONE?", "DOOR TWO?"],
        ["Just press it!", "JUST PRESS IT!"],
      ],
    },
    {
      phase: "SAY NO!",
      say: "Say no!",
      beats: [
        [
          "Mars in Libra, |July fifteenth to September first!",
          "MARS IN LIBRA",
          stay("mars", "Virgo", "Libra", "Scorpio"),
        ],
        ["No! |Is a full sentence!", "“NO!”", "IS A FULL SENTENCE"],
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
        ["New friends!", "NEW FRIENDS!"],
        ["Better playlists!", "BETTER PLAYLISTS!"],
      ],
    },
    {
      phase: "TURN HEADS!",
      say: "Turn heads!",
      beats: [
        [
          "Venus comes home to Libra, |September thirteenth to October seventh!",
          "VENUS IN LIBRA",
          stay("venus", "Virgo", "Libra", "Scorpio"),
        ],
        ["Buy the jacket!", "BUY THE JACKET!"],
        ["Buy both!", "BUY BOTH!"],
      ],
    },
    {
      phase: "TAKE THE THRONE!",
      say: "Take the throne!",
      beats: [
        [
          "Libra season starts |September twenty-third!",
          "LIBRA SEASON",
          enters("sun", "Virgo", "Libra"),
        ],
        ["Cake for breakfast!", "CAKE FOR BREAKFAST!"],
      ],
    },
    {
      reveal: [
        ["And September twenty-ninth!", lunation("New Moon", "Libra")],
        ["New Moon in |Libra!", "NEW MOON", "IN LIBRA!"],
      ],
    },
  ],
  checks: [
    ["Picked a restaurant!", "PICKED A RESTAURANT"],
    ["Has opinions!", "HAS OPINIONS"],
    ["Still gorgeous!", "STILL GORGEOUS"],
  ],
});
