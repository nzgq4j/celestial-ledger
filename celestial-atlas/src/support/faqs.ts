// Frequently asked questions for Support. English. Answers link to guides and articles by
// slug ([label](slug)) or to app screens ([label](app:path)).

import type { Faq } from './types';

export const FAQ_LIST: Faq[] = [
  // Getting started
  { id: 'need-account', topic: 'start', q: 'Do I need an account?', a: 'An account keeps your chart, journal, intentions, badges and Atlas+ on every device where you sign in. To see the app first, tap **Look around first** on the welcome screen: Today, horoscopes for every sign, compatibility and tarot are open to you, and so are the Reading Room and Support.', keywords: ['guest', 'look around', 'without account'] },
  { id: 'why-full-name', topic: 'start', q: 'Why does the app ask for my full birth name?', a: 'Numerology reads every letter of the name on your birth certificate: all of it for your Expression number, the vowels for your Soul Urge and the consonants for your Personality. See [Your core numbers](core-numbers).', keywords: ['name', 'middle name', 'maiden name'] },
  { id: 'why-birth-time', topic: 'start', q: 'Why does my birth time matter?', a: 'Your birth time sets your rising sign (Ascendant), your Midheaven and your houses. Without it, the app reads everything else. See [If you do not know your birth time](unknown-birth-time).', keywords: ['rising', 'ascendant', 'time'] },
  { id: 'find-settings', topic: 'start', q: 'Where are Settings?', a: 'Tap **More**, then the gear button at the top right of the page.', keywords: ['gear', 'preferences', 'options'] },
  { id: 'find-journal', topic: 'start', q: 'Where is my journal?', a: 'Tap **More**. The journal is the first section there; the **Section** selector also leads to the Reading Room, Intentions, Charts and Badges.', keywords: ['saved', 'more'] },
  { id: 'computer', topic: 'start', q: 'Can I use Celestial Atlas on a computer?', a: 'Yes. Open celestialatlas.app/m in your browser and sign in. In a wide window the app becomes a three-column dashboard with a menu on the left. See [Celestial Atlas on a computer](desktop-dashboard).', keywords: ['desktop', 'laptop', 'browser', 'mac', 'windows'] },
  { id: 'iphone', topic: 'start', q: 'How do I use Celestial Atlas on iPhone?', a: 'Open celestialatlas.app/m in Safari. Add it to your Home Screen (Share, then **Add to Home Screen**) and it opens like an app, with notifications.', keywords: ['ios', 'ipad', 'apple', 'safari', 'home screen'] },

  // Intentions
  { id: 'int-what', topic: 'intentions', q: 'What is an intention?', a: 'A short statement of what you want to give your attention to for a while, with themes and a period. Readings that share its themes are suggested as connections, and you look back on it with reflections. See [What an intention is](what-is-an-intention).' },
  { id: 'int-cost', topic: 'intentions', q: 'Are intentions part of Atlas+?', a: 'Every account holds one intention, with every feature: themes, connections, reflections, the timeline and reminders. Atlas+ holds up to 200.', keywords: ['free', 'premium', 'price', 'limit'] },
  { id: 'int-how-many', topic: 'intentions', q: 'How many intentions can I have?', a: 'Every account holds one intention. To set a new one, delete the one you have. With Atlas+, you can keep as many active intentions as you like, and up to 200 in your account in all. Today shows three and a link to the rest; More, Intentions lists them all.', keywords: ['limit', 'maximum', 'number'] },
  { id: 'int-word', topic: 'intentions', q: 'How should I word an intention?', a: 'One sentence, in your own words, about something you will give your attention to, such as "Make time for the work I love". See [How to build an intention](build-an-intention) for more examples.', keywords: ['wording', 'examples', 'write'] },
  { id: 'int-themes-count', topic: 'intentions', q: 'How many themes should I choose?', a: 'Up to five. One to three focused themes bring fewer, closer suggestions; four or five bring more. See [Choose themes](choose-themes).' },
  { id: 'int-suggest', topic: 'intentions', q: 'How does the app decide which readings connect?', a: 'Every reading carries themes from its tradition: a sign, a number, a card or a phase of the Moon. When one of today\'s readings shares a theme with an active intention, Today suggests it, choosing the pair with the most themes in common. See [Choose themes](choose-themes).', keywords: ['matching', 'suggestion', 'algorithm'] },
  { id: 'int-not-now', topic: 'intentions', q: 'What happens when I tap Not now?', a: 'The suggestion closes and that reading is not suggested again for that intention. You can still connect it yourself with its **Intention** button.', keywords: ['dismiss', 'skip'] },
  { id: 'int-connect-any', topic: 'intentions', q: 'Can I connect a reading that was not suggested?', a: 'Yes. Tap **Intention** under the reading and choose the intention under **Connect this reading to**. See [Connect readings to an intention](connect-readings).', keywords: ['manual', 'link'] },
  { id: 'int-remove-conn', topic: 'intentions', q: 'How do I remove a connection?', a: 'Open the intention, find the reading in its **Timeline** and tap **Remove**.', keywords: ['unlink', 'disconnect'] },
  { id: 'int-reminder', topic: 'intentions', q: 'How will I know when it is time to review?', a: 'The intention shows **Ready for review** on Today and in More, Intentions. With **Remind me on the review date** on and the **Daily insight** turned on in Settings, that morning\'s notification says an intention is ready for review. The notification never includes your intention\'s words.', keywords: ['reminder', 'notification', 'review date'] },
  { id: 'int-extend', topic: 'intentions', q: 'My intention\'s period is ending. Can I keep going?', a: 'Yes. Open it, tap **More actions** and choose **Continue**. A new period starts today, for any length you choose. See [Look after your intentions](manage-intentions).', keywords: ['continue', 'extend', 'renew'] },
  { id: 'int-change-words', topic: 'intentions', q: 'Can I change the wording later?', a: 'Yes, with **Edit**. The change is recorded in the timeline as **Revised**, and the earlier words are kept there.', keywords: ['edit', 'revise', 'rename'] },
  { id: 'int-complete-release', topic: 'intentions', q: 'What is the difference between Complete and Release?', a: '**Complete** closes an intention that has done its work. **Release** closes one you are letting go. Both move it to **Closed**, with its timeline kept.', keywords: ['close', 'finish', 'end'] },
  { id: 'int-delete', topic: 'intentions', q: 'If I delete an intention, do I lose my reflections?', a: 'No. Deleting removes the intention and its timeline; your reflections stay in your journal.', keywords: ['delete', 'reflection'] },
  { id: 'int-calendar', topic: 'intentions', q: 'Do intentions appear in the Energy Calendar?', a: 'Yes. In the month view, part of Atlas+, dots mark the days an intention starts, ends and comes up for review, and the day\'s sheet lists them.', keywords: ['calendar', 'dots', 'marks'] },
  { id: 'int-other-chart', topic: 'intentions', q: 'Where did my intentions go while I was viewing someone else\'s chart?', a: 'Intentions belong to you, so they rest while you view another chart. Tap **Back to my chart** and they are there.', keywords: ['viewing', 'charts', 'hidden'] },

  // Today
  { id: 'card-same', topic: 'today', q: 'Why is the card of the day the same each time I open the app?', a: 'The Card of the Day is drawn once each day and stays with you all day. For a fresh draw, open [Tarot](app:tarot).', keywords: ['card of the day', 'tarot', 'same card'] },
  { id: 'greeting', topic: 'today', q: 'Can I see only one part of Today?', a: 'Yes. Use the **Section** selector at the top of Today: **Energy Calendar**, **Horoscope** or **Card of the Day**. **All** brings everything back.' },
  { id: 'moon-wane', topic: 'badges', q: 'Why did my Moon get smaller?', a: 'Your Moon waxes one night for each day you open the app and wanes one night for each day you miss. Once it is Full, it stays Full for seven days. See [Your Moon, the Zodiac Wheel and Sky Tasks](your-moon-and-sky-tasks).', keywords: ['moon', 'wane', 'missed', 'streak'] },
  { id: 'sky-tasks-when', topic: 'badges', q: 'When do Sky Tasks start?', a: 'When your Moon first reaches First Quarter (night 9). After that a new Sky Task opens with each quarter of the real Moon.', keywords: ['sky task', 'quarter'] },

  // Stars, Numbers, Tarot
  { id: 'same-sign-different', topic: 'stars', q: 'Why is my reading different from a friend\'s with the same Sun sign?', a: 'Your birth chart places every planet, your rising sign and your houses from your own date, time and place. Your numbers come from your own name and birth date. Two people with the same Sun sign share one part of a much larger picture.', keywords: ['sun sign', 'same sign', 'personal'] },
  { id: 'calc', topic: 'stars', q: 'How are the positions calculated?', a: 'On your device, with astronomy-engine, for your birth time and place. **How this was calculated** under the chart shows the details.', keywords: ['accuracy', 'ephemeris', 'astronomy'] },
  { id: 'other-sign', topic: 'stars', q: 'Can I read the horoscope for another sign?', a: 'Yes. In **Stars**, choose the sign under **Sign**. See [Read your horoscope](horoscopes).' },
  { id: 'weekly', topic: 'stars', q: 'Where are the weekly horoscopes?', a: 'In **Stars**, choose **Weekly** under **Period**. Weekly forecasts for every sign are part of Atlas+.', keywords: ['week', 'forecast', 'premium'] },
  { id: 'monthly', topic: 'stars', q: 'Where are the monthly horoscopes?', a: 'In **Stars**, choose **Monthly** under **Period**. Monthly forecasts, with key dates for every sign, are part of Atlas+.', keywords: ['month', 'forecast'] },
  { id: 'numbers-missing', topic: 'numbers', q: 'Why do I see only my Life Path and Birthday numbers?', a: 'Expression, Soul Urge and Personality come from your full birth name. Add it in [Settings](app:profile/settings) under **Profile**, **Birth details**.', keywords: ['expression', 'soul urge', 'personality', 'name'] },
  { id: 'master', topic: 'numbers', q: 'Does the app use master numbers?', a: 'Yes: 11, 22 and 33 each have their own reading. **How this was calculated** under a number shows each step of the reduction.', keywords: ['11', '22', '33', 'reduction'] },
  { id: 'tarot-reversed', topic: 'tarot', q: 'What does a reversed card mean?', a: 'Any card can land upright or reversed. Each card\'s reading is written for the way it landed, under **What It Means**.', keywords: ['reversed', 'upside down'] },
  { id: 'tarot-decks', topic: 'tarot', q: 'Which decks and spreads are there?', a: 'Five decks, each with all 78 cards, and five spreads from the one-card Daily Draw to the fourteen-card Life & Love Grand Spread. See [Draw a tarot reading](tarot-reading).' },
  { id: 'tarot-limit', topic: 'tarot', q: 'How many tarot readings can I draw?', a: 'Every account has one draw every 12 hours. Atlas+ has 10 draws in any 24 hours. When you reach the limit, Tarot shows the time your next draw is ready. The Card of the Day on Today does not count.', keywords: ['limit', 'draws', 'how many', 'again', '12 hours', 'premium'] },

  // Journal
  { id: 'journal-edit', topic: 'journal', q: 'Can I add my own thoughts to a saved reading?', a: 'Yes. Open the entry and tap **Add a note**. Notes hold up to 2000 characters and can be edited at any time.', keywords: ['note', 'comment', 'write'] },
  { id: 'journal-keep', topic: 'journal', q: 'How long are journal entries kept?', a: 'A year from when they were last saved. Save a reading again to keep it longer.', keywords: ['expire', 'retention', 'delete'] },
  { id: 'journal-sync', topic: 'journal', q: 'Is my journal on all my devices?', a: 'Yes, while you are signed in. A cloud icon on an entry shows it is synced to your account.', keywords: ['sync', 'devices', 'cloud'] },

  // Charts
  { id: 'charts-how-many', topic: 'charts', q: 'How many charts can I keep?', a: 'Atlas+ keeps up to seven charts besides your own. See [Keep charts for family and friends](saved-charts).', keywords: ['family', 'friends', 'limit'] },
  { id: 'charts-back', topic: 'charts', q: 'How do I go back to my own chart?', a: 'Tap **Back to my chart** in the bar at the top of the screen.', keywords: ['viewing', 'switch'] },

  // Badges
  { id: 'badge-code', topic: 'badges', q: 'Where do I enter an event code?', a: 'On **More**, choose **Badges**, then under **Special events** tap **Enter a code**.', keywords: ['code', 'secret', 'event'] },
  { id: 'badge-lose', topic: 'badges', q: 'Can I lose a badge?', a: 'No. Once earned, a badge stays.', keywords: ['lose', 'expire'] },
  { id: 'badge-share', topic: 'badges', q: 'How do I share a badge?', a: 'Tap an earned badge, then **Share**. See [Share a reading](share-a-reading).' },

  // Reading Room
  { id: 'rr-free', topic: 'reading', q: 'Are Reading Room articles free?', a: 'Yes, every article, with or without an account. They are also on the website at celestialatlas.app/reading-room.', keywords: ['articles', 'free'] },

  // Sharing
  { id: 'share-what', topic: 'sharing', q: 'What can I share?', a: 'Daily and weekly horoscopes, your core numbers and cycles, numerology compatibility, tarot readings and earned badges, each as a card with a link.', keywords: ['share', 'card'] },
  { id: 'share-private', topic: 'sharing', q: 'Does a shared link include my birth details?', a: 'No. A shared link carries the reading, never your birth details.', keywords: ['privacy', 'link'] },

  // Atlas+
  { id: 'atlas-price', topic: 'atlas', q: 'How much is Atlas+?', a: 'US$6.99 a year, with a 3-day free trial. Google Play shows the price in your currency.', keywords: ['price', 'cost', 'trial'] },
  { id: 'atlas-includes', topic: 'atlas', q: 'What does Atlas+ include?', a: 'Weekly and monthly forecasts, your full birth chart, the Energy Calendar by week, month and year, the Atlas Report, every tarot deck and spread with 10 draws in any 24 hours, up to 200 intentions, and up to seven saved charts. See [What Atlas+ includes](atlas-plus).' },
  { id: 'atlas-promo', topic: 'atlas', q: 'Where do I enter a promotion code?', a: 'On the website, tap **Start 3-day free trial**; Stripe\'s checkout page has a field for a promotion code.', keywords: ['promo', 'discount', 'coupon', 'code'] },
  { id: 'atlas-cancel', topic: 'atlas', q: 'How do I cancel Atlas+?', a: 'On **More**, tap the **Current plan** card (**Manage**) and cancel in the billing page or in Google Play, wherever you subscribed. Atlas+ continues to the end of the paid period. See [Manage or cancel Atlas+](manage-atlas-plus).', keywords: ['cancel', 'stop', 'unsubscribe'] },
  { id: 'atlas-devices', topic: 'atlas', q: 'Does Atlas+ work on all my devices?', a: 'Yes. Atlas+ is linked to your account, so it is there wherever you sign in, on Android, iPhone or a computer.', keywords: ['devices', 'transfer'] },
  { id: 'atlas-restore', topic: 'atlas', q: 'I changed Android phones. How do I get Atlas+ back?', a: 'Sign in to the same account. If you subscribed in Google Play, open the Atlas+ window and tap **Restore purchases**.', keywords: ['restore', 'new phone', 'google play'] },

  // Account
  { id: 'forgot-password', topic: 'account', q: 'I forgot my password.', a: 'On the sign-in window, tap **Forgot password?** and enter your email. Open the link we send and choose a new password.', keywords: ['password', 'reset', 'login'] },
  { id: 'confirm-email', topic: 'account', q: 'I did not get the confirmation email.', a: 'Emails come from no-reply@celestialatlas.app; check your spam or promotions folder. If it is not there, write to us with **Email us** below.', keywords: ['email', 'confirmation', 'spam'] },
  { id: 'delete-what', topic: 'account', q: 'What is removed when I delete my account?', a: 'Your profile, saved charts, journal, intentions and badges. See [Delete your account, or reset the app](delete-account).', keywords: ['delete', 'data'] },
  { id: 'sign-out-data', topic: 'account', q: 'What happens when I sign out?', a: 'Your personal data is removed from that device and stays in your account. Sign in again and it all returns.', keywords: ['sign out', 'logout'] },

  // Settings
  { id: 'notif-time', topic: 'settings', q: 'How do I change the time of my daily notification?', a: 'In **Settings**, under **Notifications**, change **Notification time**. See [Turn on the Daily insight](notifications).', keywords: ['notification', 'time', 'morning'] },
  { id: 'notif-blocked', topic: 'settings', q: 'Notifications are turned on but none arrive.', a: 'Check that notifications for Celestial Atlas are allowed in your phone or browser settings. On iPhone, open the app from your Home Screen to turn them on.', keywords: ['not working', 'blocked', 'push'] },
  { id: 'language', topic: 'settings', q: 'How do I change the language?', a: 'In **Settings**, under **Preferences**, choose **Language**: English, Español, Français or Deutsch.', keywords: ['spanish', 'french', 'german'] },
  { id: 'dark-mode', topic: 'settings', q: 'How do I switch to light mode?', a: 'In **Settings**, under **Preferences**, set **Appearance** to **Light**, **Dark** or **System**.', keywords: ['theme', 'light', 'dark'] },
  { id: 'wrong-details', topic: 'settings', q: 'I entered the wrong birth details.', a: 'Change them in [Settings](app:profile/settings) under **Profile**, **Birth details**, and tap **Save changes**. See [Edit your birth details](birth-details).', keywords: ['mistake', 'fix', 'change'] },
];
