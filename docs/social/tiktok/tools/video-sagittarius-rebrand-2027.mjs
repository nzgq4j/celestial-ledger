// Sagittarius: The 2027 Rebrand, rendered by lib/rebrand-video.mjs.
// Dates come from data/sky-2027.json and are shown in US Eastern time.
// Usage: node tools/video-sagittarius-rebrand-2027.mjs [--still 0.5,3 outDir]
import { enters, solarEclipse, station } from "./lib/rebrand-kit.mjs";
import { lunation, rebrand, stay } from "./lib/rebrand-video.mjs";

await rebrand({
  sign: "sagittarius",
  name: "Sagittarius",
  bits: ["#ffd21f", "#ffffff", "#c08bff"],
  // face position in each painting, as a share of its width and height
  face: {
    old: [0.55, 0.26],
    new: [0.55, 0.25],
    p1: [0.53, 0.46],
    p2: [0.53, 0.425],
    p3: [0.48, 0.42],
    p4: [0.57, 0.44],
    twist: [0.57, 0.335],
  },
  old: [
    ["Five minutes away!", "“5 MINUTES AWAY!”"],
    ["Twelve half-read books!", "12 HALF-READ BOOKS"],
  ],
  scenes: [
    {
      team: "jupiter",
      name: "JUPITER",
      pill: "YOUR RULER",
      beats: [
        [
          "Jupiter, your |ruler! Everything |he touches |gets bigger!",
          "EVERYTHING HE TOUCHES",
          "GETS BIGGER!",
        ],
        ["Including the |luggage!", "INCLUDING", "THE LUGGAGE!"],
      ],
    },
    {
      team: "venus",
      name: "VENUS",
      pill: "VISITING TWICE",
      beats: [
        ["And Venus, |visiting your sign twice!"],
        ["She had fun |the first time!", "SHE HAD FUN", "THE FIRST TIME!"],
      ],
    },
    {
      phase: "MAKE AN ENTRANCE!",
      say: "Make an entrance!",
      beats: [
        [
          "Venus in Sagittarius, |January seventh to February third!",
          "VENUS IN SAGITTARIUS",
          stay("venus", "Scorpio", "Sagittarius", "Capricorn"),
        ],
        ["Kick the |doors open!", "KICK THE", "DOORS OPEN!"],
      ],
    },
    {
      phase: "BOOK THE TRIP!",
      say: "Book the trip!",
      beats: [
        [
          "April twelfth, |Jupiter goes direct, in your travel house!",
          station("jupiter", "direct"),
          "JUPITER DIRECT",
        ],
        ["One bag!", "ONE BAG!"],
        ["Okay, three!", "OKAY, THREE!"],
      ],
    },
    {
      phase: "TAKE THE BIG JOB!",
      say: "Take the big job!",
      beats: [
        [
          "July twenty-sixth, |Jupiter enters Virgo, your career house!",
          enters("jupiter", "Leo", "Virgo"),
          "YOUR CAREER HOUSE",
        ],
        ["Boots on the desk!", "BOOTS ON THE DESK!"],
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
        ["New map!", "NEW MAP!"],
        ["Bigger world!", "BIGGER WORLD!"],
      ],
    },
    {
      phase: "FULL GALLOP!",
      say: "Full gallop!",
      beats: [
        [
          "Mars in Sagittarius, |October fifteenth to November twenty-fifth!",
          "MARS IN SAGITTARIUS",
          stay("mars", "Scorpio", "Sagittarius", "Capricorn"),
        ],
        ["Hold on to |your hat!", "HOLD ON TO", "YOUR HAT!"],
      ],
    },
    {
      reveal: [
        ["And November twenty-seventh!", lunation("New Moon", "Sagittarius")],
        ["New Moon in |Sagittarius!", "NEW MOON", "IN SAGITTARIUS!"],
      ],
    },
  ],
  checks: [
    ["Showed up!", "SHOWED UP"],
    ["On time!", "ON TIME"],
    ["With souvenirs!", "WITH SOUVENIRS"],
  ],
});
