# TikTok video: Stop the Scroll

`video.mp4`: 34.7 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. A feed of
paintings flies past and stops dead at a stop sign. Viewers think of a question,
then 48 cards fly past in about 10 seconds, each with a short answer. The card in
their screenshot is their answer. Red, amber and green scenes follow a traffic
light. `cover.png` is the cover image.

Each card stays up for 6 frames (0.2 s), so a screenshot or a pause always shows a
readable card, name and answer. Death, The Devil, The Tower and other hard cards
are left out. The cards come from all five of the app's decks:

| Card               | Deck               | Answer               |
| ------------------ | ------------------ | -------------------- |
| The Fool           | The Whimsical Cats | Take the leap        |
| The Magician       | Neon Circuit       | You have the power   |
| The High Priestess | Traditional        | Trust your gut       |
| The Empress        | Provençal          | Let it grow          |
| The Emperor        | Silver Age         | Take charge          |
| The Hierophant     | Traditional        | Ask someone wise     |
| The Lovers         | The Whimsical Cats | Follow your heart    |
| The Chariot        | Silver Age         | Full speed ahead     |
| Strength           | Provençal          | Be brave be kind     |
| The Hermit         | The Whimsical Cats | Sleep on it          |
| Wheel of Fortune   | Neon Circuit       | Your luck is turning |
| Justice            | Silver Age         | Do the right thing   |
| Temperance         | Provençal          | Find the balance     |
| The Star           | Traditional        | Yes. keep hoping     |
| The Moon           | Neon Circuit       | Look closer          |
| The Sun            | Provençal          | A big yes!           |
| Judgement          | The Whimsical Cats | Comeback time        |
| The World          | Silver Age         | You've got this      |
| Ace of Wands       | Provençal          | Start now            |
| Two of Wands       | Traditional        | Make a plan          |
| Three of Wands     | Silver Age         | It's on its way      |
| Four of Wands      | The Whimsical Cats | Celebrate first      |
| Six of Wands       | Traditional        | You win              |
| Eight of Wands     | Neon Circuit       | Good news fast       |
| Queen of Wands     | The Whimsical Cats | Own the room         |
| King of Wands      | Silver Age         | Lead the way         |
| Ace of Cups        | Neon Circuit       | Open your heart      |
| Two of Cups        | Provençal          | It's mutual          |
| Three of Cups      | The Whimsical Cats | Call your friends    |
| Six of Cups        | Traditional        | An old friend knows  |
| Nine of Cups       | The Whimsical Cats | Wish granted         |
| Ten of Cups        | Provençal          | Happy ending         |
| Knight of Cups     | Silver Age         | Make the first move  |
| Queen of Cups      | Neon Circuit       | Trust the feeling    |
| Ace of Swords      | Silver Age         | Tell the truth       |
| Two of Swords      | Traditional        | Time to decide       |
| Four of Swords     | The Whimsical Cats | Rest first           |
| Six of Swords      | Provençal          | Move on              |
| Page of Swords     | Neon Circuit       | Ask more questions   |
| Queen of Swords    | Silver Age         | Say it clearly       |
| Ace of Pentacles   | Provençal          | Take the offer       |
| Three of Pentacles | Traditional        | Team up              |
| Seven of Pentacles | The Whimsical Cats | Be patient           |
| Eight of Pentacles | Traditional        | Keep practicing      |
| Nine of Pentacles  | Neon Circuit       | Treat yourself       |
| Ten of Pentacles   | Silver Age         | Think long term      |
| Queen of Pentacles | Provençal          | Take care of you     |
| King of Pentacles  | Neon Circuit       | Play it safe         |

The free daily card in the app uses the Traditional deck. The other four decks
come with Atlas+, so nothing here calls them free.

## Caption

```text
STOP SCROLLING 🛑 One of these cards has your answer 🔮

Here's how to play:
🔴 Think of a question. Any question!
🟡 Get your screenshot fingers ready
🟢 When the cards start flying, CATCH ONE 📸

The card in your screenshot is your answer. No do-overs... okay, ONE do-over 😂

48 cards. 10 seconds. The Fool says take the leap. The Hermit says sleep on it. And if you catch The Sun, that's a big YES ☀️

Tell me in the comments 👇 What did you catch, and did it answer your question? Bonus points if you tell us the question 👀

Now send this to the friend who can NEVER make a decision 💜 Same video, different card!

Draw your free daily card at celestialatlas.app ✨ Follow for your next catch!

#tarot #tarottok #stopscrolling #screenshotgame #screenshotthis #pauseforyouranswer #pickacard #tarotreading #tarotcards #yesorno #dailytarot #tarotdeck #tarotart #cattarot #catsoftiktok #witchtok #spiritualtok #tarotcommunity #interactive #tiktokgame #tagafriend #signs #celestialatlas #fyp
```

## Voiceover

`voiceover.mp3` (22.4 s as generated), ElevenLabs voice "Libby", model eleven_v4.
In the video it is sped up 5% with pitch kept, and each line starts on a beat.

```text
Stop! Stop scrolling! One of these cards has your answer! Think of a question! Any question! Got it? When the cards start flying, take a screenshot! The card you catch is your answer! Ready? Set? Go! Now! Catch it! Got one? Time's up! What did you catch? Tell me in the comments! Missed it? Watch it again! And draw your free daily card at celestialatlas dot app!
```

## Music and sound effects

`music.mp3`, ElevenLabs Music (eleven_music_v2_5, instrumental), funky breakbeat
at 128 BPM. Two bars (22.5 to 26.25 s) are repeated so the last hit lands right
after the voiceover. The whooshes, hits, camera clicks and card snaps are
generated by the build script.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`). `art/`
holds the unframed paintings, `cards/` the framed cards and a card back.

```bash
node docs/social/tiktok/tools/video-stop-the-scroll.mjs
```
