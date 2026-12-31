// "31 Cards with Daisy", the January challenge to reach 5,000 followers: the launch carousel, and the
// daily cards for the first week.
// Usage: node docs/social/tiktok/tools/post-daisy-31-cards.mjs
import path from "node:path";
import { POSTS, webp } from "./lib/card-video.mjs";
import { photoPost } from "./lib/photo-post.mjs";

const step = (n, does, how) =>
  `<p class="label">Step ${n}</p><h2>${does}</h2><p class="plain" style="margin-top:36px">${how}</p>`;

const launch = photoPost(
  "daisy-31-cards-launch",
  [
    [
      "cover",
      "daisy",
      0,
      `<p class="label">31 cards with Daisy</p><p class="goal">5,000</p><p class="sub" style="margin-top:30px">followers by January 31.<br>Want to help me get there?</p>`,
      1080,
    ],
    [
      "get-your-card",
      "cups-10",
      0.05,
      step(
        1,
        "Get your free card every day",
        "It’s on the Today page at celestialatlas.app. You get your own card, and it changes daily.",
      ),
    ],
    [
      "tell-me",
      "cups-2",
      0.5,
      step(
        2,
        "Tell me what you got",
        "I’ll post a card and a question every day in January. Put your card in the comments.",
      ),
    ],
    [
      "follow",
      "major-7",
      0.1,
      step(
        3,
        "Follow so you don’t miss a day",
        "Send this to the friend who always asks what your card means.",
      ),
    ],
    [
      "unlocks",
      "major-21",
      0.3,
      `<p class="label">When we reach</p><div class="rows"><div><b>1,000</b><span>I answer your tarot questions in a video</span></div><div><b>2,500</b><span>You vote on what my next video is about</span></div><div><b>5,000</b><span>You choose the theme for the next deck</span></div></div>`,
    ],
    [
      "day-one",
      "cups-0",
      0.2,
      `<h1 class="end">Day one is<br><i>January 1.</i></h1><p class="plain" style="margin-top:30px">Your card for today is free</p><p class="label brand">Celestial Atlas</p><p class="url">celestialatlas.app</p>`,
    ],
  ],
  0.92,
);

const face = `<div class="face" style="background-image:url(${webp(path.join(POSTS, "daisy-31-cards-week-1/art/daisy.webp"))})"></div>`;
const day = (n, card, asks) =>
  `${face}<p class="label">Day ${n} of 31</p><h2 class="ask">${asks}</h2><p class="plain" style="margin-top:34px">What card did you get today?</p><p class="name" style="margin-top:22px">${card}</p>`;

await Promise.all([
  launch,
  photoPost("daisy-31-cards-week-1", [
    [
      "jan-1",
      "wands-0",
      0.1,
      day(1, "Ace of Wands", "What have you been meaning to start?"),
    ],
    [
      "jan-2",
      "cups-5",
      0.3,
      day(2, "Six of Cups", "Who would love to hear from you?"),
    ],
    [
      "jan-3",
      "major-9",
      0.1,
      day(3, "The Hermit", "What would you do with an hour alone?"),
    ],
    [
      "jan-4",
      "pentacles-7",
      0.4,
      day(4, "Eight of Pentacles", "What do you want to get better at?"),
    ],
    [
      "jan-5",
      "major-8",
      0.1,
      day(5, "Strength", "What could you stop trying to force?"),
    ],
    [
      "jan-6",
      "swords-1",
      0.3,
      day(6, "Two of Swords", "What decision are you putting off?"),
    ],
    ["jan-7", "major-19", 0, day(7, "The Sun", "What went right this week?")],
  ]),
]);
