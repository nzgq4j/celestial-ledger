// Support guides (walkthroughs with screenshots) and knowledge-base articles. English.
// Every label in bold is the app's own English wording (src/i18n/strings.ts). Screenshots
// are in public/help/ and are made by scripts/support-shots.mjs with a fictional sample profile.

import type { Article, Shot } from './types';

const shot = (file: string, alt: string, caption?: string): Shot => ({ file: `${file}.webp`, alt, caption });

const S = {
  more: shot('nav-more', 'The More page with the Current plan card, the Section selector and the gear button for Settings.'),
  settingsSupport: shot('nav-settings-support', 'Settings with the Help section and its Support row.'),
  today: shot('nav-today', 'Today with the greeting, the Numerology, Eastern and Western tiles and the Energy Calendar.'),
  intReading: shot('int-01-reading', 'The Your Day horoscope card on Today with the Full horoscope button and the Set an intention button.'),
  intSheet: shot('int-02-sheet', 'The Set an Intention sheet, opened from the horoscope, with the statement box and the themes.'),
  intThemes: shot('int-03-themes', 'The statement written and themes chosen in the Set an Intention sheet.'),
  intDuration: shot('int-04-duration', 'The For how long, Review date, reminder, notes and first reflection fields, with the Set intention button.'),
  intToday: shot('int-06-today', 'Your Intentions on Today, with a suggested connection and the Save connection and Not now buttons.'),
  intDetail: shot('int-07-detail', 'An intention opened: status and themes, progress, the Reflect button and the timeline.'),
  intActions: shot('int-09-actions', 'The More actions menu of an intention: Edit, Continue, Pause, Complete, Release and Delete.'),
  intReflect: shot('int-10-reflect', 'The Reflect form with its three prompts and the Save reflection button.'),
  intConnect: shot('int-11-connect', 'The Connect this reading to menu, opened from the Intention button on the Card of the Day.'),
  intJournal: shot('int-12-journal', 'A reflection saved in the journal on the More page.'),
  energySheet: shot('scr-energy-sheet', 'The Numerology tile opened as a sheet, with the meaning of the Life Path number.'),
  horoscope: shot('scr-stars-horoscope', 'Stars with the Horoscope section, the Period and Sign selectors and the daily horoscope.'),
  share: shot('scr-share', 'The Share this reading window with the card preview and the network buttons.'),
  chart: shot('scr-stars-chart', 'The Birth Chart section with the chart wheel.'),
  dayChart: shot('scr-stars-day', 'The Day Chart section with the date, the city and the chart wheel.'),
  transits: shot('scr-stars-transits', 'Transits & Moon with the Moon Phase card.'),
  starsCompat: shot('scr-stars-compat', 'Compatibility in Stars with the You and Them selectors and the score.'),
  numbersCore: shot('scr-numbers-core', 'Your Numbers with the Core numbers section and the Life Path number.'),
  numbersLucky: shot('scr-numbers-lucky', 'The Lucky numbers section with six numbers and where each one comes from.'),
  numbersCycles: shot('scr-numbers-cycles', 'The Cycles section with the Personal Year, Personal Month and Personal Day.'),
  numbersCompat: shot('scr-numbers-compat', 'Compatibility in Numbers with the fields for the other person.'),
  tarot: shot('scr-tarot', 'Tarot: the choice of deck.'),
  report: shot('scr-report', 'The Atlas Report.'),
  journalEntry: shot('scr-journal-entry', 'A journal entry opened, with its text, the note area and Delete entry.'),
  intentionsPage: shot('scr-intentions-page', 'More, Intentions: the Set an intention button and the Active group.'),
  readingRoom: shot('scr-reading-room', 'The Reading Room with its search box and category chips.'),
  charts: shot('scr-charts', 'More, Charts: Your Chart and Other Charts.'),
  badges: shot('scr-badges', 'More, Badges: the Your Moon card.'),
  wheel: shot('scr-badges-wheel', 'The Zodiac Wheel count, a Sky Task with its Open button, and the phases of Your Moon.'),
  badgeGroups: shot('scr-badges-groups', 'The Badges section with the earned count and the badge groups.'),
  settings: shot('scr-settings', 'Settings: Notifications and Preferences, with Profile below.'),
  notifications: shot('scr-settings-notifications', 'Settings, Notifications: Daily insight, Notification time and News and announcements.'),
  paywall: shot('scr-paywall', 'The Atlas+ window with its features and the Start 3-day free trial button.'),
};

export const ARTICLE_LIST: Article[] = [
  // Getting started
  {
    slug: 'welcome-to-support',
    title: 'Find your way around Support',
    topic: 'start',
    kind: 'guide',
    featured: true,
    summary: 'Where Support lives, and how to search guides, articles and answers.',
    keywords: ['help', 'support', 'contact', 'search', 'faq', 'knowledge base', 'settings'],
    blocks: [
      { kind: 'p', text: 'Support holds step-by-step guides with screenshots, a knowledge base that explains each part of Celestial Atlas, and answers to common questions. It opens with or without an account, and with or without a connection.' },
      {
        kind: 'steps', steps: [
          { text: 'Tap **More** in the tab bar, then the gear button at the top right of the page. The gear opens **Settings**.', shot: S.more },
          { text: 'Scroll to **Help** and tap **Support**.', shot: S.settingsSupport },
          { text: 'Type into the search box. Results update as you type and cover every guide, article and question. Each word you type narrows the results.' },
          { text: 'Or browse: **Start here** for the essentials, **Intentions** for the full intentions series, **Guides** for walkthroughs, the **Knowledge base** by topic, and **Frequently asked questions** at the end.' },
        ],
      },
      { kind: 'tip', text: 'Most guides end with a button that takes you straight to the screen they describe.' },
      { kind: 'p', text: 'To write to us, use **Email us** at the end of the Support page.' },
    ],
    related: ['build-your-atlas', 'getting-around'],
  },
  {
    slug: 'build-your-atlas',
    title: 'Build your atlas',
    topic: 'start',
    kind: 'guide',
    featured: true,
    summary: 'Your name, birth date, time and place: the three steps that set up your chart and numbers.',
    keywords: ['onboarding', 'first run', 'setup', 'birth details', 'birthplace', 'birth time', 'create my atlas', 'welcome'],
    blocks: [
      { kind: 'p', text: 'Celestial Atlas calculates your chart and numbers from four details: your full birth name, your date of birth, your time of birth and your birthplace. Setting them up takes about a minute.' },
      {
        kind: 'steps', steps: [
          { text: 'On the welcome screen, tap **Build my atlas**.' },
          { text: 'Enter your **Full birth name**: first, middle and last, as on your birth certificate. Numerology uses every letter of it.' },
          { text: 'Enter your **Date of birth** and **Time of birth**. Your birth time sets your rising sign and your houses. If you do not know it, tick **I don\'t know my birth time**.' },
          { text: 'Start typing your **Birthplace** and pick the closest city. The app shows the time zone and its offset on your birth date, so you can confirm the time is read correctly.' },
          { text: 'Tap **Create my atlas**. Sign in or create an account, and your chart opens in Stars, on your daily horoscope.' },
        ],
      },
      { kind: 'tip', text: 'Born in an hour when the clocks changed? The app tells you. If the time occurred twice, choose **Earlier occurrence** or **Later occurrence**.' },
      { kind: 'p', text: 'You can change these details at any time in [Settings](app:profile/settings), under **Profile**. See [Edit your birth details](birth-details).' },
      { kind: 'p', text: 'Want to see the app first? Tap **Look around first** on the welcome screen. You get Today, horoscopes for every sign, compatibility and tarot, and you can build your atlas whenever you are ready.' },
    ],
    related: ['birth-details', 'unknown-birth-time', 'signing-in'],
  },
  {
    slug: 'getting-around',
    title: 'Getting around the app',
    topic: 'start',
    kind: 'article',
    featured: true,
    summary: 'The five tabs, the More page and its sections, and where Settings is.',
    keywords: ['navigation', 'tabs', 'menu', 'more', 'gear', 'sections', 'where is'],
    blocks: [
      { kind: 'p', text: 'The tab bar at the bottom of the screen has five tabs: **Today**, **Stars**, **Numbers**, **Tarot** and **More**.' },
      {
        kind: 'list', items: [
          '**Today**: your day at a glance. The Energy Calendar, your daily horoscope, the card of the day, Your Moon, Your Intentions and the Atlas Report.',
          '**Stars**: horoscopes, your birth chart, transits and the Moon, and compatibility.',
          '**Numbers**: your core numbers, your personal cycles and numerology compatibility.',
          '**Tarot**: five decks and five spreads.',
          '**More**: your plan, your journal, the Reading Room, intentions, saved charts and badges. The gear at the top right opens Settings.',
        ],
      },
      { kind: 'shot', shot: S.more },
      { kind: 'h', text: 'The Section selector' },
      { kind: 'p', text: 'Today, Stars, Numbers and More each have a **Section** selector at the top. On More it switches between **Journal**, **Reading Room**, **Intentions**, **Charts** and **Badges**. On Today, choose **All** to see everything, or one part on its own.' },
      { kind: 'h', text: 'On a computer' },
      { kind: 'p', text: 'In a browser window at least 1200 pixels wide, the app becomes a dashboard with a menu on the left. See [Celestial Atlas on a computer](desktop-dashboard).' },
    ],
    related: ['tour-today', 'desktop-dashboard'],
  },
  {
    slug: 'desktop-dashboard',
    title: 'Celestial Atlas on a computer',
    topic: 'start',
    kind: 'article',
    summary: 'The three-column dashboard and the left menu in a wide browser window.',
    keywords: ['desktop', 'computer', 'laptop', 'browser', 'dashboard', 'wide screen', 'left menu'],
    blocks: [
      { kind: 'p', text: 'Open celestialatlas.app/m in a browser window at least 1200 pixels wide, signed in, and the app lays itself out as a dashboard.' },
      { kind: 'h', text: 'The left menu' },
      { kind: 'p', text: 'The menu holds **Today**, **Stars**, **Numbers**, **Tarot** and **Energy Calendar**, then **Journal**, **Intentions**, **Badges**, **Charts**, **Reading Room** and **The Atlas Report**, with **Settings** at the foot.' },
      { kind: 'h', text: 'Today in three columns' },
      {
        kind: 'list', items: [
          'At the top: the date, your greeting and chips for the Moon\'s phase and sign, your Sun sign and your Personal Day, then the Numerology, Eastern and Western tiles.',
          'First column: **Your Day** with your horoscope, the **Card of the Day**, and a **Numbers** card with your Personal Day, Month and Year.',
          'Middle column: your **Birth Chart** wheel and **The Sky Right Now**.',
          'Third column: **Your Moon**, **Your Intentions**, your four most recent **Journal** entries and the Atlas Report.',
        ],
      },
      { kind: 'p', text: 'Choose **Energy Calendar** in the menu to give the calendar the full width.' },
    ],
    related: ['getting-around', 'energy-calendar'],
  },
  {
    slug: 'unknown-birth-time',
    title: 'If you do not know your birth time',
    topic: 'start',
    kind: 'article',
    summary: 'How the app reads your chart from your birth date and place alone.',
    keywords: ['birth time', 'unknown', 'time unknown', 'rising', 'ascendant', 'houses', 'no time'],
    blocks: [
      { kind: 'p', text: 'Tick **I don\'t know my birth time** when you build your atlas or in Settings. The app then reads everything that does not depend on the exact minute of your birth.' },
      {
        kind: 'list', items: [
          'Your Sun sign, the planets\' signs, aspects, your numbers, tarot, horoscopes and the Energy Calendar all work as usual.',
          'The rising sign (Ascendant), the Midheaven and the houses depend on the exact time, so the chart is drawn without them, with 0° Aries at the left of the wheel. The Birth Chart header shows **time unknown**.',
          'The Moon moves about 13° a day. If it changed sign on your birth date, the app shows both signs and tells you so.',
        ],
      },
      { kind: 'tip', text: 'Found your birth time later? Add it in [Settings](app:profile/settings) under **Profile**, **Birth details**, and your rising sign and houses appear.' },
    ],
    related: ['birth-details', 'birth-chart'],
  },

  // Intentions
  {
    slug: 'what-is-an-intention',
    title: 'What an intention is, and how it works',
    topic: 'intentions',
    kind: 'article',
    featured: true,
    summary: 'A short statement of what you want to give your attention to for a while, with readings connected to it over time.',
    keywords: ['intention', 'goal', 'focus', 'overview', 'how intentions work', 'manifest'],
    blocks: [
      { kind: 'p', text: 'An intention is a short statement of what you want to give your attention to for a while. You write it in your own words, choose up to five themes, and choose how long it runs.' },
      { kind: 'p', text: 'From then on, Celestial Atlas watches your readings for that intention. When a horoscope, a card, a number or a phase of the Moon shares a theme with it, Today suggests the connection. Each connection you keep goes into the intention\'s timeline, with the reading itself.' },
      { kind: 'p', text: 'When the period ends, or on the review date you choose, the intention is ready for review. You look back through its timeline, write a reflection, and decide what comes next: continue it, complete it, or release it.' },
      { kind: 'h', text: 'The cycle of an intention' },
      {
        kind: 'list', items: [
          '**Set** it from any reading, or from More, Intentions. See [Set your first intention](set-your-first-intention).',
          '**Connect** readings as they come. See [Connect readings to an intention](connect-readings).',
          '**Reflect** on it whenever you like, with three prompts. See [Review and reflect](review-and-reflect).',
          '**Close** it, or carry it forward. See [Look after your intentions](manage-intentions).',
        ],
      },
      { kind: 'p', text: 'Every account holds one intention; Atlas+ holds multiple intentions at once. Intentions are kept with your account, so they are on every device where you sign in.' },
      { kind: 'go', link: { tab: 'profile', sub: 'intentions', label: 'Open Intentions' } },
    ],
    related: ['set-your-first-intention', 'build-an-intention', 'intention-cycle-practice'],
  },
  {
    slug: 'set-your-first-intention',
    title: 'Set your first intention',
    topic: 'intentions',
    kind: 'guide',
    featured: true,
    summary: 'From a reading to a set intention in four steps, with screenshots.',
    keywords: ['set an intention', 'new intention', 'create intention', 'add intention', 'start'],
    blocks: [
      { kind: 'p', text: 'You can set an intention from almost any reading. Starting from a reading gives you a head start: the app notes where it came from, preselects up to three of the reading\'s themes, and saves the reading as the first connection in its timeline.' },
      {
        kind: 'steps', steps: [
          { text: 'On **Today**, under **Your Day**, tap **Set an intention**. The same button is on the card of the day, on Stars horoscopes, on the Moon Phase card, on your numbers and cycles, under a tarot reading and on journal entries.', shot: S.intReading },
          { text: 'The **Set an Intention** sheet opens. **Set from** shows the reading it started from. Under **Your intention**, write what you want to give your attention to, in up to 200 characters.', shot: S.intSheet },
          { text: 'Under **Themes**, keep the suggested themes or choose your own, up to five. Themes are how the app recognises readings that connect.', shot: S.intThemes },
          { text: 'Under **For how long**, choose a period. **One lunar cycle** is the default. Add a **Review date** if you want to look back on a particular day, keep **Remind me on the review date** on, and add **Notes** or **A first reflection** if you like. Tap **Set intention**.', shot: S.intDuration },
        ],
      },
      { kind: 'p', text: 'The intention appears on Today under **Your Intentions** and in More, Intentions. A first reflection is saved to your journal as a reflection.' },
      { kind: 'tip', text: 'Starting from scratch? Go to More, choose **Intentions** in the Section selector, and tap **Set an intention**.' },
      { kind: 'go', link: { tab: 'profile', sub: 'intentions', label: 'Open Intentions' } },
    ],
    related: ['build-an-intention', 'choose-themes', 'choose-duration'],
  },
  {
    slug: 'build-an-intention',
    title: 'How to build an intention that works for you',
    topic: 'intentions',
    kind: 'article',
    featured: true,
    summary: 'Writing the statement, choosing themes and a period, and using notes and a first reflection.',
    keywords: ['write an intention', 'wording', 'examples', 'how to word', 'good intention', 'tips', 'statement'],
    blocks: [
      { kind: 'p', text: 'An intention has four parts you choose: the statement, the themes, the period and the review. Each one shapes what the app does with it, so it is worth building them on purpose.' },
      { kind: 'h', text: '1. The statement' },
      { kind: 'p', text: 'Write one sentence, in the first person, about something you will give your attention to. A clear statement is easy to come back to at the review and easy to recognise in a reading. You have 200 characters.' },
      {
        kind: 'list', items: [
          'Name the attention, not an outcome: "Make time for the work I love" gives you something to notice every day.',
          'Keep it to one subject. Two subjects make two intentions, and each gets its own timeline.',
          'Use your own words. "Say plainly what I need" is a complete intention.',
          'Write it so it still reads well on the last day of the period.',
        ],
      },
      { kind: 'p', text: 'Some statements to start from: "Rest before I am tired." "Finish what I have already started." "Listen first in difficult conversations." "Keep my weekends for the people I love." "Let go of the plan that no longer fits."' },
      { kind: 'h', text: '2. The themes' },
      { kind: 'p', text: 'Themes are how the app matches readings to your intention. Choose the ones that describe what the intention is about, up to five. One to three focused themes bring fewer, closer suggestions; four or five bring more. See [Choose themes](choose-themes) for what each theme picks up.' },
      { kind: 'h', text: '3. The period' },
      { kind: 'p', text: 'Match the period to the rhythm of the intention. A habit you are trying for a few weeks suits **One lunar cycle**. Something tied to a season of your life suits **This Personal Year**. A project with a deadline suits **Until a date I choose**. See [Choose how long it runs](choose-duration).' },
      { kind: 'h', text: '4. The review' },
      { kind: 'p', text: 'The review date is the day you look back. Leave it empty to review at the end of the period, or pick an earlier day for a midpoint check. With **Remind me on the review date** on, your Daily insight notification carries a line that an intention is ready for review.' },
      { kind: 'h', text: 'Notes and a first reflection' },
      { kind: 'p', text: '**Notes** (up to 2000 characters) stay with the intention: why you set it, what you will notice, what would count as progress. **A first reflection** goes to your journal as a reflection and joins the timeline, so your starting point is there when you review.' },
      { kind: 'tip', text: 'Set an intention on a New Moon and review it at the Full Moon: the app offers both as Sky Tasks. See [A lunar-cycle practice](intention-cycle-practice).' },
    ],
    related: ['choose-themes', 'choose-duration', 'set-your-first-intention'],
  },
  {
    slug: 'choose-themes',
    title: 'Choose themes for an intention',
    topic: 'intentions',
    kind: 'article',
    summary: 'The fifteen themes, and which readings each one brings to your intention.',
    keywords: ['themes', 'tags', 'categories', 'matching', 'suggestions', 'identity', 'creativity', 'relationships', 'communication', 'transformation', 'reflection', 'stability', 'renewal', 'independence', 'purpose', 'balance', 'boundaries', 'growth', 'confidence', 'release'],
    blocks: [
      { kind: 'p', text: 'There are fifteen themes: **Identity**, **Creativity**, **Relationships**, **Communication**, **Transformation**, **Reflection**, **Stability**, **Renewal**, **Independence**, **Purpose**, **Balance**, **Boundaries**, **Growth**, **Confidence** and **Release**. Choose up to five.' },
      { kind: 'p', text: 'Every reading in the app carries themes from the traditions it draws on. When a reading shares a theme with an active intention, Today suggests the connection. Here is what each kind of reading carries.' },
      { kind: 'h', text: 'Signs (horoscopes)' },
      {
        kind: 'list', items: [
          'Aries: Confidence, Independence. Taurus: Stability. Gemini: Communication, Growth.',
          'Cancer: Relationships, Boundaries. Leo: Creativity, Identity, Confidence. Virgo: Stability, Growth.',
          'Libra: Balance, Relationships. Scorpio: Transformation, Reflection. Sagittarius: Growth, Purpose.',
          'Capricorn: Stability, Purpose. Aquarius: Independence, Identity. Pisces: Reflection, Creativity.',
        ],
      },
      { kind: 'h', text: 'Numbers' },
      {
        kind: 'list', items: [
          '1: Independence, Confidence, Renewal. 2: Relationships, Balance. 3: Creativity, Communication.',
          '4: Stability, Boundaries. 5: Transformation, Independence. 6: Relationships, Purpose.',
          '7: Reflection, Growth. 8: Confidence, Purpose. 9: Release, Purpose.',
          '11: Reflection, Purpose. 22: Purpose, Stability. 33: Relationships, Purpose.',
        ],
      },
      { kind: 'h', text: 'Phases of the Moon' },
      { kind: 'p', text: 'New Moon: Renewal. First Quarter: Growth, Confidence. Full Moon: Reflection, Release. Last Quarter: Release, Balance.' },
      { kind: 'h', text: 'Planets' },
      { kind: 'p', text: 'Sun: Identity, Purpose. Moon: Reflection. Mercury: Communication. Venus: Relationships, Balance. Mars: Confidence. Jupiter: Growth. Saturn: Stability, Boundaries. Uranus: Independence, Transformation. Neptune: Reflection, Creativity. Pluto: Transformation.' },
      { kind: 'h', text: 'Tarot' },
      { kind: 'p', text: 'Each card of the Major Arcana has its own themes. In the Minor Arcana, Wands carry Creativity and Confidence, Cups carry Relationships and Reflection, Swords carry Communication and Boundaries, and Pentacles carry Stability and Growth. Every Ace adds Renewal.' },
      { kind: 'tip', text: 'Want more suggestions? Add a theme in **Edit**. Want fewer and closer ones? Remove one.' },
    ],
    related: ['build-an-intention', 'connect-readings'],
  },
  {
    slug: 'choose-duration',
    title: 'Choose how long an intention runs',
    topic: 'intentions',
    kind: 'article',
    summary: 'The seven periods, when each one ends, and how review dates work.',
    keywords: ['duration', 'period', 'how long', 'end date', 'lunar cycle', 'new moon', 'full moon', 'personal month', 'personal year', 'no end date', 'review date'],
    blocks: [
      { kind: 'p', text: 'Under **For how long**, choose one of seven periods. The sheet shows the end date as you choose.' },
      {
        kind: 'list', items: [
          '**Until the next New Moon**: ends on the next New Moon after today.',
          '**Until the next Full Moon**: ends on the next Full Moon after today.',
          '**One lunar cycle** (the default): runs until the Moon returns to today\'s phase, about 29.5 days.',
          '**This Personal Month**: runs to the last day of the calendar month, the span of your Personal Month number.',
          '**This Personal Year**: runs to 31 December, the span of your Personal Year number.',
          '**Until a date I choose**: you pick the **End date**, from today onward.',
          '**No end date**: open-ended, until you complete or release it.',
        ],
      },
      { kind: 'h', text: 'Review date' },
      { kind: 'p', text: 'The **Review date** is a day to look back. Leave it empty and the review falls on the end of the period. From that day the intention shows **Ready for review**, and **Mark as reviewed** appears in its actions.' },
      { kind: 'h', text: 'Changing the period later' },
      { kind: 'p', text: 'Use **Continue** to start a new period from today, with any duration except **No end date**. Use **Edit** to move the end date of an intention that has one, or to change its review date. See [Look after your intentions](manage-intentions).' },
    ],
    related: ['build-an-intention', 'manage-intentions'],
  },
  {
    slug: 'connect-readings',
    title: 'Connect readings to an intention',
    topic: 'intentions',
    kind: 'guide',
    featured: true,
    summary: 'Save suggested connections on Today, and connect any reading yourself with the Intention button.',
    keywords: ['connect', 'link', 'connection', 'suggestion', 'save connection', 'not now', 'connects with today', 'intention button'],
    blocks: [
      { kind: 'p', text: 'There are two ways a reading joins an intention: you accept a suggestion on Today, or you connect it yourself.' },
      {
        kind: 'steps', steps: [
          { text: 'On **Today**, look under **Your Intentions**. When one of today\'s readings (your horoscope, the card of the day, your Personal Day or a phase of the Moon) shares themes with an active intention, a line names the reading and the themes it shares. Tap **Save connection** to keep it, or **Not now** to pass. A reading you pass is not suggested again for that intention.', shot: S.intToday },
          { text: 'To connect a reading yourself, tap **Intention** below it. The button reads **Intention** whenever you have an active intention the reading is not yet connected to.' },
          { text: 'Under **Connect this reading to**, tap the intention. The reading is saved to its timeline with the reading\'s themes, and **Connected to your intention** confirms it. **Set an intention** at the end of the list starts a new one from this reading.', shot: S.intConnect },
        ],
      },
      { kind: 'p', text: 'Connected intentions show as chips above the button. Tap a chip to open the intention.' },
      { kind: 'h', text: 'Where you can connect from' },
      {
        kind: 'list', items: [
          'Today: **Your Day** and the **Card of the Day**.',
          'Stars: daily, weekly and monthly horoscopes, and the **Moon Phase** card in Transits & Moon.',
          'Numbers: each core number, and your Personal Year, Month and Day.',
          'Tarot: any finished reading.',
          'Energy Calendar: the day sheet on New, First Quarter, Full and Last Quarter Moon days.',
          'Journal: any opened entry.',
        ],
      },
    ],
    related: ['intention-timeline', 'choose-themes'],
  },
  {
    slug: 'review-and-reflect',
    title: 'Review and reflect on an intention',
    topic: 'intentions',
    kind: 'guide',
    summary: 'Open an intention, write a reflection with the three prompts, and mark it as reviewed.',
    keywords: ['reflect', 'reflection', 'review', 'ready for review', 'mark as reviewed', 'prompts', 'look back'],
    blocks: [
      {
        kind: 'steps', steps: [
          { text: 'Tap an intention on Today or in More, Intentions. It opens with its status, themes, progress (**Day 14 of 30**, for example), its review date and its timeline.', shot: S.intDetail },
          { text: 'Tap **Reflect**. Choose one of the three prompts, or none, and write as much or as little as you like. Tap **Save reflection**.', shot: S.intReflect },
          { text: 'The reflection is saved to your journal, titled **Reflection** with your intention\'s words, and joins the intention\'s timeline.', shot: S.intJournal },
          { text: 'When the intention shows **Ready for review**, open **More actions** (the round button beside Reflect) and tap **Mark as reviewed**.' },
        ],
      },
      { kind: 'h', text: 'The three prompts' },
      {
        kind: 'list', items: [
          'What has this intention brought to your attention?',
          'Where did it come easily, and where did it ask more of you?',
          'What would you like to carry forward?',
        ],
      },
      { kind: 'tip', text: 'Reflect as often as you like, not only at the review. Each reflection is a dated point in the timeline you can come back to.' },
    ],
    related: ['intention-timeline', 'manage-intentions'],
  },
  {
    slug: 'manage-intentions',
    title: 'Look after your intentions',
    topic: 'intentions',
    kind: 'guide',
    summary: 'Edit, continue, pause, resume, complete, release or delete an intention.',
    keywords: ['edit intention', 'continue', 'pause', 'resume', 'complete', 'release', 'delete intention', 'more actions', 'close'],
    blocks: [
      { kind: 'p', text: 'Open an intention and tap **More actions** to see what you can do with it.' },
      { kind: 'shot', shot: S.intActions },
      {
        kind: 'list', items: [
          '**Edit**: change the wording, themes, review date, reminder and notes, and the end date if it has one. A change of wording is recorded as **Revised**, with the earlier words kept in the timeline.',
          '**Continue**: start a new period from today. Choose the length under **Continue for**; the review date moves to the new end.',
          '**Mark as reviewed**: appears once the intention is ready for review.',
          '**Pause** and **Resume**: set it aside without closing it, and pick it up again.',
          '**Complete**: close it as done.',
          '**Release**: close it and let it go. You can set a new one at any time.',
          '**Delete**: remove the intention and its timeline. Reflections stay in your journal.',
        ],
      },
      { kind: 'p', text: 'Completed and released intentions move to **Closed** in More, Intentions, with their timeline kept as it was.' },
      { kind: 'go', link: { tab: 'profile', sub: 'intentions', label: 'Open Intentions' } },
    ],
    related: ['review-and-reflect', 'choose-duration'],
  },
  {
    slug: 'intention-timeline',
    title: 'The intention timeline',
    topic: 'intentions',
    kind: 'article',
    summary: 'Every step, connection and reflection of an intention, in order, with the readings themselves.',
    keywords: ['timeline', 'history', 'details', 'open in journal', 'remove connection', 'connections'],
    blocks: [
      { kind: 'p', text: 'Each intention keeps a **Timeline**, oldest first. It records when the intention was set, edited, paused, resumed, continued, revised, reviewed, completed or released, every reading you connected and every reflection. Upcoming **Review date** and **Period ends** marks show what is ahead.' },
      { kind: 'shot', shot: S.intDetail },
      { kind: 'p', text: 'Each connection shows the reading (for example **Horoscope · Leo** or **Card of the day · The Star**), its date and themes, and a short summary. Three buttons sit under it:' },
      {
        kind: 'list', items: [
          '**Details**: the full reading as it was on that day: the horoscope text, the card and its orientation, the cards of a spread with their positions, or the number with its meaning.',
          '**Open in journal**: for reflections and saved entries, opens the entry in your journal.',
          '**Remove**: takes the connection off the timeline.',
        ],
      },
    ],
    related: ['connect-readings', 'review-and-reflect'],
  },
  {
    slug: 'intention-cycle-practice',
    title: 'A lunar-cycle practice with intentions',
    topic: 'intentions',
    kind: 'article',
    summary: 'Set at the New Moon, connect as the weeks pass, review at the Full Moon, and look back on your year.',
    keywords: ['practice', 'routine', 'new moon', 'full moon', 'sky task', 'energy calendar', 'year recap', 'ritual', 'workflow'],
    blocks: [
      { kind: 'p', text: 'Intentions fit naturally to the Moon\'s cycle, and the app supports that rhythm at every step. Here is one way to use them across a month.' },
      { kind: 'h', text: 'At the New Moon: set' },
      { kind: 'p', text: 'When you have no active intention, the New Moon Sky Task is **Set an intention**. Its **Open** button opens the Set an Intention sheet. Choose **One lunar cycle** or **Until the next Full Moon**, and the end date lands on the Moon.' },
      { kind: 'h', text: 'Through the weeks: connect' },
      { kind: 'p', text: 'Check **Your Intentions** on Today each morning. Save the suggestions that ring true and pass on the others. When a tarot reading or a number speaks to your intention, connect it with the **Intention** button. The Energy Calendar marks the days your intention starts, ends and comes up for review, so you can see them coming in the month view of the calendar, part of Atlas+.' },
      { kind: 'h', text: 'At the Full Moon: review' },
      { kind: 'p', text: 'With an active intention, the Full Moon Sky Task is **Review your intention**. Open the intention, read down its timeline, tap **Reflect**, and answer one prompt. Then choose: **Continue** for another cycle, **Complete** if it has done its work, or **Release** it.' },
      { kind: 'h', text: 'Across the year: look back' },
      { kind: 'p', text: 'After a year in the Atlas, **Your Year in the Atlas** on the Badges page counts the intentions you set, continued, completed and released, and the themes you connected most.' },
      { kind: 'go', link: { tab: 'profile', sub: 'badges', label: 'See Your Moon and Sky Tasks' } },
    ],
    related: ['your-moon-and-sky-tasks', 'energy-calendar', 'build-an-intention'],
  },

  // Today
  {
    slug: 'tour-today',
    title: 'A tour of Today',
    topic: 'today',
    kind: 'guide',
    summary: 'What each part of Today shows, from the tiles at the top to the Atlas Report.',
    keywords: ['today', 'home', 'daily', 'greeting', 'card of the day', 'your day', 'section'],
    blocks: [
      {
        kind: 'steps', steps: [
          { text: 'At the top: the date, your greeting and the **Section** selector. Choose **All**, or one part on its own: **Energy Calendar**, **Horoscope** or **Card of the Day**.', shot: S.today },
          { text: 'Tap a tile. **Numerology** opens your Life Path, **Eastern** your birth-year animal and **Western** your Big Three: Sun, Moon and Rising.', shot: S.energySheet },
          { text: 'Below the **Energy Calendar**, **Your Day** gives your daily horoscope with a line on love, and **Full horoscope** opens the whole reading in Stars.', shot: S.intReading },
          { text: 'The **Card of the Day** is drawn from the Traditional deck and stays the same all day. **Full tarot reading** opens Tarot; **Save to journal** keeps it.' },
          { text: 'Then **Your Moon**, which grows one night for each day you open the app, **Your Intentions**, and **The Atlas Report**.', shot: S.intToday },
        ],
      },
    ],
    related: ['energy-calendar', 'your-moon-and-sky-tasks', 'atlas-report'],
  },
  {
    slug: 'atlas-report',
    title: 'The Atlas Report',
    topic: 'today',
    kind: 'article',
    summary: 'Your chart, your numbers and three cards brought together in one life and love reading.',
    keywords: ['report', 'atlas report', 'life and love', 'core blueprint', 'three cards'],
    blocks: [
      { kind: 'p', text: 'The Atlas Report is an Atlas+ reading that brings your chart, your numbers and three tarot cards together. It opens from **Read my report** on Today, or **The Atlas Report** in the desktop menu.' },
      { kind: 'shot', shot: S.report },
      { kind: 'p', text: 'It reads your core blueprint, emotions, love, work and money, this year and your growth edge, then **Three Cards for This Season**. The header sums up your Sun, Moon and Rising signs and your Life Path.' },
      {
        kind: 'list', items: [
          '**Save report to journal** keeps a copy in your journal.',
          '**How this was calculated** lists the calculated facts behind each section and card.',
          'The report uses your full birth name for your numbers; add it in Settings under **Profile**.',
        ],
      },
      { kind: 'go', link: { tab: 'report', label: 'Open the Atlas Report' } },
    ],
    related: ['atlas-plus', 'journal'],
  },

  // Stars
  {
    slug: 'horoscopes',
    title: 'Read your horoscope',
    topic: 'stars',
    kind: 'guide',
    summary: 'Daily horoscopes for every sign, with weekly and monthly forecasts in Atlas+.',
    keywords: ['horoscope', 'daily', 'weekly', 'monthly', 'sign', 'zodiac', 'forecast', 'star number'],
    blocks: [
      {
        kind: 'steps', steps: [
          { text: 'Open **Stars**. With **Horoscope** in the Section selector, choose the **Period** (**Daily**, **Weekly** or **Monthly**) and the **Sign**.', shot: S.horoscope },
          { text: 'Read the overview, then **Focus**, **To reflect on**, **Love**, **Work & money** and **Wellbeing**, with ratings out of five and the **Star Number**.' },
          { text: 'Tap **Save to journal** to keep it, **Set an intention** or **Intention** to start or connect an intention, or the share button to send it as a card.' },
        ],
      },
      { kind: 'p', text: 'Daily horoscopes are part of every account. Weekly forecasts, and monthly forecasts with key dates, for every sign, are part of Atlas+.' },
      { kind: 'go', link: { tab: 'stars', sub: 'horoscope', label: 'Open horoscopes' } },
    ],
    related: ['share-a-reading', 'birth-chart'],
  },
  {
    slug: 'birth-chart',
    title: 'Your birth chart',
    topic: 'stars',
    kind: 'article',
    summary: 'The wheel, your Ascendant and Midheaven, elements, modalities, aspects and placements.',
    keywords: ['birth chart', 'natal chart', 'wheel', 'ascendant', 'rising', 'midheaven', 'houses', 'aspects', 'elements', 'modality', 'placements', 'planets'],
    blocks: [
      { kind: 'p', text: 'Open **Stars** and choose **Birth Chart**. The wheel shows the planets at your birth, with equal houses from your Ascendant (AC, at the left). Lines inside the wheel show aspects: blue lines flow, red lines push.' },
      { kind: 'shot', shot: S.chart },
      {
        kind: 'list', items: [
          '**Ascendant (AC)**: your approach to life and first impression.',
          '**Midheaven (MC)**: your public direction, career and reputation.',
          '**Element Balance** and **Modality**: how your placements spread across fire, earth, air and water, and cardinal, fixed and mutable. Tap any element or modality to read what it means, its signs and which of your placements are in it.',
          '**Aspects**: the angles between planets, each with its orb in degrees.',
          'Placements: Sun, Moon and Rising, and with Atlas+ every planet from Mercury to Pluto.',
        ],
      },
      { kind: 'p', text: 'Positions are calculated on your device with astronomy-engine. **How this was calculated** shows the details.' },
      { kind: 'go', link: { tab: 'stars', sub: 'chart', label: 'Open your birth chart' } },
    ],
    related: ['unknown-birth-time', 'transits-and-moon'],
  },
  {
    slug: 'day-chart',
    title: 'The Day Chart',
    topic: 'stars',
    kind: 'article',
    summary: 'A chart of the sky at noon today in your city: the wheel, placements, houses and aspects.',
    keywords: ['day chart', 'daily chart', 'current chart', 'today', 'noon', 'wheel', 'houses', 'aspects', 'city', 'planets now'],
    blocks: [
      { kind: 'p', text: 'Open **Stars** and choose **Day Chart**. The wheel shows the sky at 12:00 noon on the day, over the city named under the date. It is part of every account and needs no birth details.' },
      { kind: 'shot', shot: S.dayChart },
      {
        kind: 'list', items: [
          '**The arrows** beside the date open the day before or after. **Back to today** returns.',
          '**Change city**: the app starts with the largest city in your device\'s time zone. Choose another and the Ascendant, Midheaven and houses follow it. The choice stays on your device and is removed when you sign out.',
          '**Placements**: the Sun, Moon and every planet with sign, degree and house, then the Ascendant and Midheaven. ℞ marks a retrograde planet.',
          '**Aspects**: the angles between the planets that day, closest first.',
          '**Element Balance** and **Modality**: tap any element or modality to read what it means and which of the day\'s placements are in it.',
        ],
      },
      { kind: 'p', text: 'Houses are equal houses from the Ascendant, as on your birth chart. Charts from other sites may use another house system, such as Placidus, so a planet can be in a different house there. **How this was calculated** shows the details.' },
      { kind: 'go', link: { tab: 'stars', sub: 'day', label: 'Open the Day Chart' } },
    ],
    related: ['birth-chart', 'transits-and-moon'],
  },
  {
    slug: 'transits-and-moon',
    title: 'Transits and the Moon',
    topic: 'stars',
    kind: 'article',
    summary: 'Today\'s Moon phase, the sky right now and retrogrades.',
    keywords: ['transits', 'moon phase', 'sky right now', 'retrograde', 'illuminated', 'planets now'],
    blocks: [
      { kind: 'p', text: 'Open **Stars** and choose **Transits & Moon**.' },
      { kind: 'shot', shot: S.transits },
      {
        kind: 'list', items: [
          '**Moon Phase**: the phase, how much of the Moon is lit, the sign it is in and what the phase means, with a line on any planets in your Sun sign. Set or connect an intention from here.',
          '**The Sky Right Now**: the Sun, Moon and planets with their signs and degrees. ℞ marks a retrograde planet.',
          '**Retrogrades**: which planets are retrograde now.',
        ],
      },
      { kind: 'go', link: { tab: 'stars', sub: 'transits', label: 'Open Transits & Moon' } },
    ],
    related: ['day-chart', 'birth-chart', 'energy-calendar'],
  },
  {
    slug: 'compatibility',
    title: 'Compatibility',
    topic: 'stars',
    kind: 'article',
    summary: 'Compare two signs in Stars, or two Life Path numbers in Numbers.',
    keywords: ['compatibility', 'match', 'love match', 'synastry', 'partner', 'friend', 'score'],
    blocks: [
      { kind: 'h', text: 'Signs' },
      { kind: 'p', text: 'In **Stars**, choose **Compatibility**, then a sign under **You** and one under **Them**. You get a score out of 100 and a reading written for that pair.' },
      { kind: 'shot', shot: S.starsCompat },
      { kind: 'h', text: 'Numbers' },
      { kind: 'p', text: 'In **Numbers**, choose **Compatibility**, add **Their name** if you like and **Their birth date**. The app compares your Life Path with theirs and gives a score and a reading you can share or save.' },
      { kind: 'shot', shot: S.numbersCompat },
    ],
    related: ['saved-charts', 'core-numbers'],
  },

  // Numbers
  {
    slug: 'core-numbers',
    title: 'Your core numbers',
    topic: 'numbers',
    kind: 'guide',
    summary: 'Life Path, Expression, Soul Urge, Personality and Birthday, and how each is found.',
    keywords: ['numerology', 'life path', 'expression', 'soul urge', 'personality', 'birthday number', 'core numbers'],
    blocks: [
      {
        kind: 'steps', steps: [
          { text: 'Open **Numbers**. With **Core numbers** in the Section selector, choose a number under **Number**.', shot: S.numbersCore },
          { text: 'Read its keywords and meaning, then **Love**, **Work** and **Your challenge**. **How this was calculated** shows the reduction step by step.' },
          { text: 'Save it to your journal, connect it to an intention, or share it as a card.' },
        ],
      },
      {
        kind: 'list', items: [
          '**Life Path**: your core direction, from your full birth date.',
          '**Expression**: from every letter of your full birth name.',
          '**Soul Urge**: from the vowels of your name.',
          '**Personality**: from the consonants of your name.',
          '**Birthday**: from the day you were born.',
        ],
      },
      { kind: 'tip', text: 'Expression, Soul Urge and Personality use your full birth name. Add it in Settings under **Profile**, **Birth details**.' },
      { kind: 'go', link: { tab: 'numbers', sub: 'core', label: 'Open your numbers' } },
    ],
    related: ['personal-cycles', 'compatibility'],
  },
  {
    slug: 'personal-cycles',
    title: 'Personal Year, Month and Day',
    topic: 'numbers',
    kind: 'article',
    summary: 'The numbers that change with the calendar, and how they shape your days.',
    keywords: ['personal year', 'personal month', 'personal day', 'cycles', 'numerology cycles'],
    blocks: [
      { kind: 'p', text: 'Open **Numbers** and choose **Cycles**. Your **Personal Year** runs from January to December, your **Personal Month** follows the calendar month, and your **Personal Day** changes each day.' },
      { kind: 'shot', shot: S.numbersCycles },
      { kind: 'p', text: 'Each cycle has its own reading and an intention button. Your Personal Day also leads the Energy Calendar and the Daily insight notification.' },
      { kind: 'tip', text: 'An intention set for **This Personal Month** or **This Personal Year** runs exactly as long as that number.' },
      { kind: 'go', link: { tab: 'numbers', sub: 'cycles', label: 'Open your cycles' } },
    ],
    related: ['core-numbers', 'energy-calendar'],
  },
  {
    slug: 'lucky-numbers',
    title: 'Your Lucky Numbers',
    topic: 'numbers',
    kind: 'article',
    summary: 'Six numbers for you each day, and where each one comes from.',
    keywords: ['lucky numbers', 'lucky number', 'numbers today', 'daily numbers', 'numerology'],
    blocks: [
      { kind: 'p', text: '**Your Lucky Numbers** is on **Today**, and has its own section on **Numbers**: choose **Lucky numbers** in the Section selector. You get six different numbers from 1 to 49, the same all day, and a new set the next day.' },
      { kind: 'shot', shot: S.numbersLucky },
      { kind: 'p', text: 'Tap a number to see where it comes from. Each one is made from your own numbers and the date:' },
      {
        kind: 'list', items: [
          'Your **Personal Day**.',
          'Your **Life Path** times your Personal Day.',
          'Your **Personal Month** times the day of the month.',
          'Your **Expression** times the day of the month.',
          'Your **Soul Urge** times your Personal Day.',
          'Your **core numbers** added together, plus the day of the month.',
        ],
      },
      { kind: 'tip', text: 'Add your full birth name in Settings under **Profile**, **Birth details**. Without it, your Birthday and Personal Year numbers stand in for Expression and Soul Urge.' },
      { kind: 'p', text: 'The **Star Number** on a horoscope on Stars is a separate one, for the sign and the period.' },
      { kind: 'go', link: { tab: 'numbers', sub: 'lucky', label: 'Open your lucky numbers' } },
    ],
    related: ['core-numbers', 'personal-cycles'],
  },

  // Tarot
  {
    slug: 'tarot-reading',
    title: 'Draw a tarot reading',
    topic: 'tarot',
    kind: 'guide',
    summary: 'Choose a deck and a spread, then read, save, share or connect the cards.',
    keywords: ['tarot', 'cards', 'deck', 'spread', 'celtic cross', 'daily draw', 'past present future', 'love reading', 'draw again', 'reversed'],
    blocks: [
      {
        kind: 'steps', steps: [
          { text: 'Open **Tarot** and choose a deck: **The Whimsical Cats**, **Traditional**, **Silver Age**, **Neon Circuit** or **Provençal**. Every deck holds all 78 cards.', shot: S.tarot },
          { text: 'Under **How deep do you want to go?**, choose a spread: **Daily Draw** (1 card), **Past, Present, Future** (3), **Love Reading** (5), **Celtic Cross** (10) or **Life & Love Grand Spread** (14).' },
          { text: 'The deck shuffles and the cards are laid out, each in its position, upright or reversed. Read **What It Means** for each card and **Reading It Together** for the whole spread.' },
          { text: 'Tap any card to see it large. Double-tap it, or use the X, to close it.' },
          { text: '**Save to journal**, connect it to an intention, share it from the button at the top right, or tap **Draw Again**. **Start Over** returns to the choice of deck.' },
        ],
      },
      { kind: 'tip', text: 'Switch the **Deck** at the top after a draw to see the same cards in other art.' },
      { kind: 'p', text: 'Every account has the Daily Draw with the Traditional deck, one draw every 12 hours. Atlas+ opens every deck and spread, with 10 draws in any 24 hours. When you reach the limit, Tarot shows when your next draw is ready. The Card of the Day on Today is separate and does not count toward either limit.' },
      { kind: 'go', link: { tab: 'tarot', label: 'Open Tarot' } },
    ],
    related: ['journal', 'share-a-reading'],
  },

  // Energy Calendar
  {
    slug: 'energy-calendar',
    title: 'Use the Energy Calendar',
    topic: 'energy',
    kind: 'guide',
    summary: 'Numerology, the Moon and the Chinese calendar by day, with week, month and year in Atlas+.',
    keywords: ['energy calendar', 'calendar', 'day', 'week', 'month', 'year', 'chinese', 'eastern', 'animal', 'moon sign', 'lunation'],
    blocks: [
      {
        kind: 'steps', steps: [
          { text: 'On **Today**, find the **Energy Calendar**, or choose **Energy Calendar** in the Section selector to see it on its own.', shot: S.today },
          { text: 'Switch between **Day**, **Week**, **Month** and **Year**, and move with the arrows. **Today** brings you back. Week, Month and Year are part of Atlas+.' },
          { text: 'Tap a day, or **Open full reading**, for its sheet: your Personal Day, the Moon\'s sign and phase, the season, the day of the Chinese calendar and how it sits with your birth animal.' },
          { text: 'In the month view, dots mark the days an intention starts, ends or comes up for review; the day\'s sheet lists them.' },
        ],
      },
      {
        kind: 'list', items: [
          '**Day**: a seven-day strip and the day\'s reading.',
          '**Week**: each day\'s number, Moon sign and animal, the Moon\'s path through the signs and the week\'s Moon phases.',
          '**Month**: your Personal Month, the month of the Chinese calendar, the Sun\'s season and a grid of days with the Moon\'s phases.',
          '**Year**: your Personal Year, the year of the Chinese calendar, where Jupiter and Saturn are, and a button for each month.',
        ],
      },
      { kind: 'p', text: 'The tiles above the calendar open your Life Path, your birth-year animal and your Big Three.' },
    ],
    related: ['tour-today', 'intention-cycle-practice'],
  },

  // Journal
  {
    slug: 'journal',
    title: 'Keep a journal of your readings',
    topic: 'journal',
    kind: 'guide',
    summary: 'Save readings, add your own notes, and find them again.',
    keywords: ['journal', 'save', 'saved readings', 'notes', 'add a note', 'entry', 'delete entry', 'reflection'],
    blocks: [
      {
        kind: 'steps', steps: [
          { text: 'Tap **Save to journal** under any horoscope, number, card, tarot reading, compatibility reading or the Atlas Report. Once saved, the button reads **Saved to journal** and opens the entry.' },
          { text: 'Open **More**. The journal is the first section, with your saved readings newest first.', shot: S.intJournal },
          { text: 'Tap an entry to open it. Tap **Add a note** to write what the reading brings up for you, up to 2000 characters, then **Save note**. **Edit note** changes it later.', shot: S.journalEntry },
          { text: 'Connect the entry to an intention with its intention button, or remove it with **Delete entry**.' },
        ],
      },
      { kind: 'p', text: 'Reflections you write on intentions are journal entries too, of the type **Reflection**. A cloud icon on an entry means it is synced to your account.' },
      { kind: 'go', link: { tab: 'profile', label: 'Open your journal' } },
    ],
    related: ['review-and-reflect', 'tarot-reading'],
  },

  // Charts
  {
    slug: 'saved-charts',
    title: 'Keep charts for family and friends',
    topic: 'charts',
    kind: 'guide',
    summary: 'Add up to seven more charts, view the app through any of them, and switch back.',
    keywords: ['charts', 'saved charts', 'other charts', 'family', 'friends', 'partner', 'add a chart', 'view chart', 'viewing'],
    blocks: [
      {
        kind: 'steps', steps: [
          { text: 'Open **More** and choose **Charts** in the Section selector. **Your Chart** is at the top; **Other Charts** lists the rest.', shot: S.charts },
          { text: 'Tap **Add a chart**. Enter **Their full birth name**, their date and time of birth (or **I don\'t know their birth time**) and their birthplace, then **Save chart**.' },
          { text: 'Tap **View** on a chart. Today, Stars, Numbers and the Atlas Report now read from that chart, and a bar at the top shows whose chart you are viewing.' },
          { text: 'Tap **Back to my chart** in that bar to return to your own.' },
        ],
      },
      { kind: 'p', text: '**Edit** changes a saved chart; **Delete** removes it. Atlas+ keeps up to seven charts besides your own.' },
      { kind: 'go', link: { tab: 'profile', sub: 'charts', label: 'Open Charts' } },
    ],
    related: ['compatibility', 'atlas-plus'],
  },

  // Badges
  {
    slug: 'your-moon-and-sky-tasks',
    title: 'Your Moon, the Zodiac Wheel and Sky Tasks',
    topic: 'badges',
    kind: 'article',
    summary: 'How your Moon grows, lights constellations, and opens a Sky Task each quarter of the real Moon.',
    keywords: ['moon', 'your moon', 'nights', 'full moon', 'zodiac wheel', 'constellation', 'sky task', 'stars', 'wanes', 'streak', 'progress'],
    blocks: [
      { kind: 'p', text: 'Your Moon follows the days you spend with the Atlas. Each day you open the app it waxes by one night. Each day you miss, it wanes by one night. At 28 nights it is Full: it lights a constellation on your Zodiac Wheel and stays Full for seven days, even if you miss a day. Then a new Moon begins.' },
      { kind: 'shot', shot: S.badges },
      { kind: 'h', text: 'The stages' },
      { kind: 'p', text: '**New Moon**, **First Light**, **Waxing Crescent**, **First Quarter**, **Waxing Gibbous**, **Bright Gibbous**, **Nearly Full** and **Full Moon**. Each new stage shows its passage once.' },
      { kind: 'h', text: 'The Zodiac Wheel' },
      { kind: 'p', text: 'Each Full Moon lights the constellation of the sign the Sun is in that day. Light all twelve to complete the wheel and earn **The Turning Wheel**; a new ring then begins.' },
      { kind: 'h', text: 'Sky Tasks' },
      { kind: 'shot', shot: S.wheel },
      { kind: 'p', text: 'Once your Moon first reaches First Quarter, a Sky Task opens with each quarter of the real Moon. **Open** takes you to it. Each task you finish lights a star in the constellation of the Sun\'s current sign; four stars complete it.' },
      {
        kind: 'list', items: [
          '**Set an intention** and **Review your intention**.',
          '**Draw and record a card**: save a tarot reading to your journal.',
          '**Read an article** in the Reading Room.',
          '**Look at the sky now** in Transits & Moon.',
          '**Check your cycles** in Numbers.',
          '**Revisit an entry** saved at least a week ago.',
        ],
      },
      { kind: 'go', link: { tab: 'profile', sub: 'badges', label: 'Open Badges' } },
    ],
    related: ['badges', 'intention-cycle-practice'],
  },
  {
    slug: 'badges',
    title: 'Badges and event codes',
    topic: 'badges',
    kind: 'article',
    summary: 'Twenty-nine badges in nine groups, secret event badges, and your year recap.',
    keywords: ['badges', 'achievements', 'earned', 'event code', 'secret badge', 'year in the atlas', 'recap', 'share badge'],
    blocks: [
      { kind: 'p', text: 'Badges are small marks of time spent with the sky. Once earned, a badge stays. Open **More** and choose **Badges** to see them, with your count out of 29 and your constellation of earned badges.' },
      { kind: 'shot', shot: S.badgeGroups },
      { kind: 'p', text: 'They come in nine groups: **Practice**, **Journal**, **Tarot**, **Sky**, **The Sky\'s Calendar**, **Eastern Tradition**, **Your Chart and Numbers**, **Reading Room** and **Reflection**. Tap any badge for what earns it and your progress toward it. Earned badges have a **Share** button that makes a card of the badge.' },
      { kind: 'p', text: 'Each badge is a metal medal. In its window, **flick it to spin it**, drag it to turn it by hand, or tap it to turn it over. The back of an earned badge is engraved with your first name and the day you earned it. Your name appears there only for you: it is not on the card you share.' },
      { kind: 'h', text: 'Event codes' },
      { kind: 'p', text: 'Secret badges come from special events. Under **Special events**, tap **Enter a code**, type the code and tap **Unlock**.' },
      { kind: 'h', text: 'Your Year in the Atlas' },
      { kind: 'p', text: 'A year after your first visit you earn **A Year in the Atlas**, and **Your Year in the Atlas** appears on the page: days opened, badges earned, tarot cards seen, Sun-sign seasons, and your year of intentions.' },
    ],
    related: ['your-moon-and-sky-tasks', 'share-a-reading'],
  },

  // Reading Room
  {
    slug: 'reading-room',
    title: 'The Reading Room',
    topic: 'reading',
    kind: 'article',
    summary: 'Free articles on how readings are made, with search, categories and tags.',
    keywords: ['reading room', 'articles', 'learn', 'methodology', 'blog', 'search articles'],
    blocks: [
      { kind: 'p', text: 'The Reading Room holds free articles on how readings are made: the astronomy behind a chart, the traditions used to read it, and the limits of interpretation. Open **More** and choose **Reading Room**.' },
      { kind: 'shot', shot: S.readingRoom },
      {
        kind: 'list', items: [
          'Search by title, topic or tag in **Search articles**.',
          'Filter with the category chips, or tap a tag to see every article that carries it.',
          'Each article has **In this article** for its contents and **Related reading** at the end.',
        ],
      },
      { kind: 'p', text: 'Reading an article to the end earns **First Article**; one from each of the ten categories earns **Student of the Sky**. The Reading Room is also on the website at celestialatlas.app/reading-room.' },
      { kind: 'go', link: { tab: 'profile', sub: 'reading', label: 'Open the Reading Room' } },
    ],
    related: ['badges'],
  },

  // Sharing
  {
    slug: 'share-a-reading',
    title: 'Share a reading',
    topic: 'sharing',
    kind: 'guide',
    summary: 'Turn a horoscope, number, tarot reading or badge into a card and a link.',
    keywords: ['share', 'share card', 'link', 'facebook', 'x', 'twitter', 'bluesky', 'pinterest', 'whatsapp', 'email', 'copy link', 'save image'],
    blocks: [
      {
        kind: 'steps', steps: [
          { text: 'Tap the share button on a daily or weekly horoscope, a core number, your cycles, a numerology compatibility reading, a tarot reading or an earned badge.' },
          { text: '**Share this reading** opens with a preview of the card. Choose a network, **Share by email** or **Copy link**, or **Share image** to use your device\'s own share sheet.', shot: S.share },
          { text: 'The link opens a page with the reading and its card on celestialatlas.app. On Android with the app installed, it opens in the app.' },
        ],
      },
      { kind: 'p', text: 'Shared links carry the reading, never your birth details.' },
    ],
    related: ['horoscopes', 'badges'],
  },

  // Atlas+
  {
    slug: 'atlas-plus',
    title: 'What Atlas+ includes',
    topic: 'atlas',
    kind: 'article',
    summary: 'Weekly and monthly forecasts, your full chart, the full Energy Calendar, the Atlas Report, every tarot deck and spread, multiple intentions and saved charts.',
    keywords: ['atlas+', 'atlas plus', 'premium', 'subscription', 'price', 'trial', 'free trial', 'upgrade', 'membership'],
    blocks: [
      { kind: 'p', text: 'Atlas+ is one yearly plan, US$6.99 a year, with a 3-day free trial.' },
      { kind: 'shot', shot: S.paywall },
      {
        kind: 'list', items: [
          'Weekly forecasts, and monthly forecasts with key dates, for every sign.',
          'Your full birth chart, Mercury through Pluto.',
          'The Energy Calendar by week, month and year, with your intention dates marked in the month view.',
          'The Atlas Report: chart, numbers and tarot in one life and love reading.',
          'Every tarot deck and spread, from three cards to the Life & Love Grand Spread, with 10 draws in any 24 hours.',
          'Multiple intentions at once.',
          'Up to seven saved charts for family and friends.',
        ],
      },
      { kind: 'p', text: 'Every account has daily horoscopes, the Energy Calendar for the day, one intention, the Daily Draw once every 12 hours, the Card of the Day, numerology, the journal, badges and the Reading Room.' },
      { kind: 'h', text: 'Start Atlas+' },
      { kind: 'p', text: 'On **More**, tap the **Current plan** card (**Upgrade**), then **Start 3-day free trial**. On the website you complete it on Stripe\'s checkout page, where a promotion code can be entered; in the Android app you complete it in Google Play.' },
    ],
    related: ['manage-atlas-plus'],
  },
  {
    slug: 'manage-atlas-plus',
    title: 'Manage or cancel Atlas+',
    topic: 'atlas',
    kind: 'guide',
    summary: 'See your renewal date, update payment, cancel, or restore a Google Play purchase.',
    keywords: ['manage', 'cancel', 'billing', 'renewal', 'payment', 'invoice', 'restore purchases', 'google play', 'stripe', 'refund'],
    blocks: [
      {
        kind: 'steps', steps: [
          { text: 'Open **More**. The **Current plan** card shows **Atlas+**, its status and the date it renews or ends.', shot: S.more },
          { text: 'Tap the card (**Manage**). Members who subscribed on the website go to the billing portal, where you can update your payment method, see invoices or cancel. Members who subscribed in Google Play go to their Google Play subscriptions.' },
          { text: 'After you cancel, Atlas+ continues to the end of the paid period, and the card shows the date it ends.' },
        ],
      },
      { kind: 'tip', text: 'New Android phone? In the Atlas+ window, tap **Restore purchases** to bring your Google Play purchase back.' },
    ],
    related: ['atlas-plus', 'delete-account'],
  },

  // Account
  {
    slug: 'signing-in',
    title: 'Sign in and use more than one device',
    topic: 'account',
    kind: 'article',
    summary: 'Google or email sign-in, password resets, and how your data follows you.',
    keywords: ['sign in', 'login', 'log in', 'create account', 'google', 'email', 'password', 'forgot password', 'reset password', 'devices', 'sync', 'sign out'],
    blocks: [
      { kind: 'p', text: 'Sign in with **Continue with Google**, or with your email and a password of at least eight characters. New accounts confirm their email with a link we send.' },
      {
        kind: 'list', items: [
          'Forgot your password? Tap **Forgot password?**, enter your email, and open the reset link to **Choose a new password**.',
          'Your profile, saved charts, journal, intentions, badges and Atlas+ are kept with your account, so they are on every device where you sign in.',
          'Sign out in Settings under **Account**. Signing out removes your personal data from that device; it stays in your account.',
        ],
      },
      { kind: 'p', text: 'Emails from us come from no-reply@celestialatlas.app.' },
    ],
    related: ['privacy-and-data', 'delete-account'],
  },
  {
    slug: 'privacy-and-data',
    title: 'Your data and privacy',
    topic: 'account',
    kind: 'article',
    summary: 'What is kept, where it is calculated, and who can see it.',
    keywords: ['privacy', 'data', 'birth data', 'security', 'who can see', 'stored', 'gdpr'],
    blocks: [
      {
        kind: 'list', items: [
          'Charts, numbers and tarot draws are calculated on your device.',
          'Your name, email, birth profile, saved charts, journal, intentions, badges and membership are stored with your account. Only you can read them.',
          'Intentions keep their connected readings as references, such as a sign, a date or card names.',
          'Your birth details are never placed in shared links.',
        ],
      },
      { kind: 'p', text: 'The full policy is in [Privacy](app:privacy), linked from Settings under **Legal**.' },
    ],
    related: ['delete-account', 'signing-in'],
  },
  {
    slug: 'delete-account',
    title: 'Delete your account, or reset the app',
    topic: 'account',
    kind: 'guide',
    summary: 'Remove your account and its data, or clear this device and start over.',
    keywords: ['delete account', 'remove account', 'erase', 'reset', 'start over', 'danger zone', 'close account'],
    blocks: [
      {
        kind: 'steps', steps: [
          { text: 'Open **More**, tap the gear for **Settings**, and scroll to **Danger zone**.' },
          { text: 'Tap **Delete account**, type DELETE and confirm. Your profile, saved charts, journal, intentions and badges are removed, and the app returns to the start.' },
        ],
      },
      { kind: 'tip', text: 'If you subscribe to Atlas+, cancel it first in **Manage**. For your security, the app asks you to sign in again if you last signed in more than 15 minutes ago.' },
      { kind: 'h', text: 'Reset this device' },
      { kind: 'p', text: '**Reset app & start over** clears everything on this device and signs you out, and keeps your account as it is.' },
    ],
    related: ['manage-atlas-plus', 'privacy-and-data'],
  },

  // Settings
  {
    slug: 'notifications',
    title: 'Turn on the Daily insight',
    topic: 'settings',
    kind: 'guide',
    summary: 'A morning notification with your Personal Day and the Moon, at the time you choose.',
    keywords: ['notifications', 'daily insight', 'reminder', 'push', 'alert', 'notification time', 'news', 'iphone', 'home screen'],
    blocks: [
      {
        kind: 'steps', steps: [
          { text: 'Open **Settings** from the gear on **More**. Under **Notifications**, turn on **Daily insight**.', shot: S.notifications },
          { text: 'Choose your **Notification time**. Each day at that time you get your Personal Day and the Moon\'s sign, with a line when an intention is ready for review.' },
          { text: 'Turn on **News and announcements** for occasional updates, such as new features.' },
        ],
      },
      { kind: 'tip', text: 'On iPhone, add Celestial Atlas to your Home Screen (Share, then Add to Home Screen) and open it from there to turn on notifications.' },
    ],
    related: ['build-an-intention', 'personal-cycles'],
  },
  {
    slug: 'birth-details',
    title: 'Edit your birth details',
    topic: 'settings',
    kind: 'guide',
    summary: 'Change your name, birth date, time or place, and your chart updates everywhere.',
    keywords: ['birth details', 'profile', 'edit profile', 'change name', 'change birth date', 'birthplace', 'wrong time', 'time zone'],
    blocks: [
      {
        kind: 'steps', steps: [
          { text: 'Open **Settings** from the gear on **More** and find **Profile**.', shot: S.settings },
          { text: 'Open **Birth details**. Change your **Full birth name**, **Date of birth**, **Time of birth** or tick **I don\'t know my birth time**; **Change birthplace** picks a new city.' },
          { text: 'Check the time-zone line, then tap **Save changes**. **Profile updated** confirms it, and every reading uses the new details.' },
        ],
      },
      { kind: 'go', link: { tab: 'profile', sub: 'settings', label: 'Open Settings' } },
    ],
    related: ['build-your-atlas', 'unknown-birth-time'],
  },
  {
    slug: 'language-and-appearance',
    title: 'Language and appearance',
    topic: 'settings',
    kind: 'article',
    summary: 'Use the app in English, Spanish, French or German, in light or dark.',
    keywords: ['language', 'spanish', 'french', 'german', 'español', 'français', 'deutsch', 'theme', 'dark mode', 'light mode', 'appearance'],
    blocks: [
      { kind: 'p', text: 'In **Settings**, under **Preferences**:' },
      {
        kind: 'list', items: [
          '**Language**: English, Español, Français or Deutsch. The app starts in your device\'s language.',
          '**Appearance**: **System**, **Light** or **Dark**. Dark is the default.',
        ],
      },
      { kind: 'p', text: 'Support guides and Reading Room articles are written in English.' },
      { kind: 'go', link: { tab: 'profile', sub: 'settings', label: 'Open Settings' } },
    ],
    related: ['notifications'],
  },
];
