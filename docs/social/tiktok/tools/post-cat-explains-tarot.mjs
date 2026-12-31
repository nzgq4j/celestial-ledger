// "Your Cat Explains Tarot", a photo post (carousel): eight cards from The Whimsical Cats deck, each with
// what the cat says and what the card means.
// Usage: node docs/social/tiktok/tools/post-cat-explains-tarot.mjs
import { photoPost } from "./lib/photo-post.mjs";

const cat = (name, says, means) =>
  `<p class="label">${name}</p><h2>\u201C${says}\u201D</h2><p class="label means">What it means</p><p class="plain">${means}</p>`;

await photoPost(
  "cat-explains-tarot",
  [
    [
      "cover",
      "cups-8",
      0.5,
      `<h1 class="cats">Your cat<br><i>explains tarot.</i></h1><p class="sub">Eight cards, in their own words</p>`,
    ],
    [
      "emperor",
      "major-4",
      0.1,
      cat(
        "The Emperor",
        "This is my chair.<br>You get the floor.",
        "Set your rules, and stick to them.",
      ),
    ],
    [
      "high-priestess",
      "major-2",
      0.1,
      cat(
        "The High Priestess",
        "I saw everything.<br>I\u2019m saying nothing.",
        "Trust what you know. You don\u2019t have to say it out loud yet.",
      ),
    ],
    [
      "strength",
      "major-8",
      0,
      cat(
        "Strength",
        "I didn\u2019t raise a paw.<br>I just waited.",
        "Stay calm and be patient. You don\u2019t need to force it.",
      ),
    ],
    [
      "four-of-cups",
      "cups-3",
      0.75,
      cat(
        "Four of Cups",
        "It\u2019s a lovely cup.<br>I\u2019ll think about it.",
        "You\u2019re allowed to pause before you decide how you feel.",
      ),
    ],
    [
      "two-of-swords",
      "swords-1",
      0.35,
      cat(
        "Two of Swords",
        "I want to go out.<br>I also want to stay in.",
        "There\u2019s a choice here, and you\u2019ve been putting it off.",
      ),
    ],
    [
      "hermit",
      "major-9",
      0.05,
      cat(
        "The Hermit",
        "I\u2019m not hiding.<br>I\u2019m thinking.",
        "Step back and work it out on your own for a while.",
      ),
    ],
    [
      "four-of-pentacles",
      "pentacles-3",
      0.1,
      cat(
        "Four of Pentacles",
        "I\u2019m not using it.<br>Don\u2019t touch it.",
        "Look after what you\u2019ve built, and notice how hard you\u2019re holding on.",
      ),
    ],
    [
      "four-of-swords",
      "swords-3",
      1,
      cat(
        "Four of Swords",
        "I\u2019ve been awake<br>for almost an hour.",
        "Stop and rest before you start the next thing.",
      ),
    ],
    [
      "meet-the-cats",
      "major-19",
      0,
      `<h1 class="end">Meet all<br><i>78 cats.</i></h1><p class="plain">Try Atlas+ free for 3 days</p><p class="label brand">Celestial Atlas</p><p class="url">celestialatlas.app</p>`,
    ],
  ],
  0.86,
);
