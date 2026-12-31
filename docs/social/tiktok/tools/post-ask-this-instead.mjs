// "Ask This Instead", a photo post (carousel): questions people ask the cards, and a better one for each,
// over the Traditional deck's paintings.
// Usage: node docs/social/tiktok/tools/post-ask-this-instead.mjs
import { photoPost } from "./lib/photo-post.mjs";

// [file, painting, how far down the painting to look (0 top, 1 bottom), text]
const ask = (name, old, better) =>
  `<p class="label">Instead of</p><p class="old">${old}</p><p class="label">Ask</p><h2>${better}</h2><p class="name">${name}</p>`;
const SLIDES = [
  [
    "cover",
    "major-2",
    0,
    `<h1>Ask this<br><i>instead.</i></h1><p class="sub">Six questions everyone asks the cards,<br>and what to ask</p>`,
  ],
  [
    "miss-me",
    "cups-4",
    0.3,
    ask(
      "Five of Cups",
      "Do they miss me?",
      "What do I miss about who I was with them?",
    ),
  ],
  [
    "text-them",
    "swords-8",
    0.4,
    ask(
      "Nine of Swords",
      "Should I text them?",
      "What am I hoping they\u2019d text back?",
    ),
  ],
  [
    "friend",
    "cups-2",
    0.1,
    ask(
      "Three of Cups",
      "Is my friend mad at me?",
      "What haven\u2019t we talked about?",
    ),
  ],
  [
    "job",
    "major-1",
    0,
    ask(
      "The Magician",
      "Will I get the job?",
      "What do I want them to know about me?",
    ),
  ],
  [
    "money",
    "pentacles-3",
    0,
    ask(
      "Four of Pentacles",
      "Will I ever have enough money?",
      "What would \u201Cenough\u201D look like this month?",
    ),
  ],
  [
    "move",
    "major-0",
    0.1,
    ask(
      "The Fool",
      "Should I move?",
      "What would I miss<br>about where I live?",
    ),
  ],
  [
    "free-card",
    "major-17",
    0,
    `<h1 class="end">Your card for today<br><i>is free.</i></h1><p class="label brand">Celestial Atlas</p><p class="url">celestialatlas.app</p>`,
  ],
];

await photoPost("ask-this-instead", SLIDES, 0.86);
