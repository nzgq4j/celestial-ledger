Two people born on the same day can open the same astrology app and get readings that overlap in places and part ways in others. Even inside one chart, Mercury might be described as careful and exact while Neptune, a few lines further down, sounds dreamy and hard to pin down. It is reasonable to ask how much of that is calculation, how much is tradition, and how much is somebody's judgment.

I build Celestial Atlas, an app for astrology, numerology and tarot, so I can answer that question for my own work. This article follows one reading from the details you type in to the sentences you read, and it shows where measurement stops and convention takes over. Some of it is more precise than you might expect. Some of it is simpler. Knowing which is which is the most useful thing I can offer anyone who reads a horoscope and wonders how far to trust it.

## Measurement and meaning

Astrologers have been candid about the limits of their craft for a long time. Ptolemy, whose _Tetrabiblos_ became one of astrology's founding texts, admitted at the outset that even a careful practitioner "may frequently err" and that the subject "is conjectural and not to be absolutely affirmed" ([Ptolemy, 1940](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ptolemy/Tetrabiblos/1A*.html)). He also argued that some things "may be averted," and that knowing about them in advance matters because it leaves room to act.

Modern research has been blunter. A 1988 review in the journal _Experientia_ concluded that astrology's foundations rest on "self-justification and anecdotal evidence" ([Carlson, 1988](https://doi.org/10.1007/BF01961265)). I accept that. Celestial Atlas presents astrology, numerology and tarot as symbolic traditions for reflection. None of them is offered as a way to predict events.

That still leaves plenty of room for precision. Where the planets stood at the moment you were born is an astronomical fact that can be calculated and checked. What those positions mean is a matter of inherited convention. A careful reading keeps the two apart, and so does this article.

## What you enter

A reading starts with four things: your name, your date of birth, your birth time if you know it, and your birthplace.

Your birthplace gives the app your coordinates and your time zone. The time zone matters more than most people expect. The time on a birth certificate is local clock time, and local clocks have a messy history of daylight saving rules and shifting offsets. The app converts your birth time to Universal Time using the standard international record of those changes, so a birth in 1962 is handled by the rules that applied in 1962.

Clock changes also create two awkward cases. If your recorded time falls in the hour that disappeared when the clocks sprang forward, the app asks you to check it. If it falls in the hour that happened twice when the clocks fell back, the app asks which one you mean.

Your date of birth feeds both the astronomy and the numerology. Your name is used only by numerology.

## Finding the planets

With the moment of birth fixed in Universal Time, the app works out where the Sun, the Moon and eight planets appeared in the sky as seen from Earth. Astrologers call a table of these positions an ephemeris. Celestial Atlas computes its own with Astronomy Engine, an open-source astronomy library whose authors report accuracy to within one arcminute, a sixtieth of a degree ([Astronomy Engine, n.d.](https://github.com/cosinekitty/astronomy)). The project's tests check those positions against a reference ephemeris every time the code changes.

Each position is then placed in the zodiac. Celestial Atlas uses the tropical zodiac, the usual choice in Western astrology, which divides the Sun's yearly path into twelve signs of 30 degrees each, starting from the March equinox. A planet at 164 degrees, for example, sits 14 degrees into the sixth sign, Virgo. That step is simple arithmetic. Using the tropical zodiac at all is a convention. Sidereal astrology measures the signs against the fixed stars instead ([Astrodienst, 2026](https://www.astro.com/swisseph/swisseph.htm)), and the same planet can land in a different sign.

If you know your birth time, the app also calculates two points that depend on it: the Ascendant, the degree of the zodiac rising on the eastern horizon, and the Midheaven, the degree overhead. From the Ascendant it divides the chart into twelve houses of exactly 30 degrees each, a method called equal houses. Astrologers have devised many other ways to draw the houses ([Astrodienst, 2026](https://www.astro.com/swisseph/swisseph.htm)). I chose equal houses in August 2026, and they are the only system the app offers today.

Every chart also keeps a record of how it was made: the calculation engine and its version, the zodiac, the house system, the coordinates, the time zone and the exact Universal Time used. You can read it in the app under "How this was calculated." The same birth details always produce the same record.

## Where meaning comes in

Positions on their own say nothing about a person. Meaning comes from conventions that astrology has built up over centuries. Planets stand for kinds of activity, signs for styles of expression, houses for areas of life, and the angles between planets for relationships.

In Celestial Atlas those conventions take the form of text I wrote for the app. Each planet has a short statement of what tradition associates it with. Mercury, for instance, governs "how you think, learn, and talk." Each sign has a description of its style, and Virgo's is "precise, practical, improvement-minded energy." Each sign also belongs to an element (Fire, Earth, Air or Water) and a modality (Cardinal, Fixed or Mutable), and the app shows how your placements are spread across them.

To describe a placement, the app joins the planet's statement to the sign's style. Everyone with Mercury in Virgo reads the same words about it. What makes your chart yours is the combination of placements, and that combination comes straight from the calculated positions.

The angles between planets are called aspects. Celestial Atlas recognizes five of them: the conjunction at 0 degrees, the sextile at 60, the square at 90, the trine at 120 and the opposition at 180. Two planets rarely sit at an exact angle, so each aspect allows some leeway, called an orb. The app allows 8 degrees for conjunctions and oppositions, 7 for squares and trines, and 5 for sextiles. Each aspect carries one sentence of meaning. The square, for instance, describes friction "that pushes you to grow."

## When a chart disagrees with itself

Any chart with more than a handful of placements will contain descriptions that pull against each other: a fiery Sun with an earthy Moon, or a tense square beside an easy trine. People often ask how the app decides which one wins.

It leaves that decision to you. Celestial Atlas gives no planet or aspect extra weight and has no rules for settling conflicts. Each placement is described on its own terms, each aspect is listed with its orb, and the element balance shows where your placements cluster. When two descriptions disagree, both stay on the page.

I think that is the honest approach. Experienced astrologers do weigh a chart as a whole, and doing it well is a real skill. Software that claimed to do it for you would need a fixed rule for every possible combination, and each of those rules would be one more convention presented as a conclusion. I would rather show you the pieces and let your own experience decide which of them fit.

The one place the app combines factors by rule is the Atlas report, which is available to Atlas+ members. Each of its seven sections pairs particular placements with particular numbers. The section on emotional life, for example, combines your Moon sign with your Soul Urge number from numerology. Those pairings are fixed, so the same details always produce the same report.

## A worked example

Here is a hypothetical chart. The positions are illustrative and do not belong to anyone.

Suppose that at the moment of birth Mercury stood at 164 degrees and Neptune at 257 degrees.

First come the signs. 164 degrees falls in the sixth sign, so Mercury is in Virgo. 257 degrees falls in the ninth, so Neptune is in Sagittarius. These are calculated facts about this imaginary moment.

Next comes the aspect. The two planets are 93 degrees apart. That is 3 degrees from a square, well inside the square's 7-degree orb, so the app records a square between Mercury and Neptune. This is still arithmetic, applied to a convention about which angles count.

Then comes the symbolism. In Western astrology, Mercury is associated with communication and thought, Virgo with analysis and attention to detail, and Neptune with inspiration, dreams and intuition (Cafe Astrology, n.d., on [Mercury](https://cafeastrology.com/mercury.html), [Virgo](https://cafeastrology.com/zodiacvirgo.html) and [Neptune](https://cafeastrology.com/neptune.html)). The app's text follows those associations. Mercury in Virgo reads as thinking and speaking with precision, and Neptune as the part of the chart concerned with imagination and meaning.

Finally comes the relationship. The square describes friction that turns into drive. Set side by side, the descriptions suggest a possible tension between careful reasoning and imaginative, intuitive thinking. The app places these pieces next to each other and goes no further.

The rest belongs to the reader. One person might recognize a habit of checking facts closely while being drawn to ideas that cannot be checked. Another might find that it fits at work and not at home. A third might find that it does not fit at all. The configuration invites you to consider how precision and imagination share space in your own thinking. It does not establish that they do.

Numerology follows the same pattern. Take a hypothetical birth date of 14 March 1987. The app reduces each part of the date to a single digit, keeping 11, 22 and 33 as master numbers. The month gives 3. The day gives 1 + 4 = 5. The year gives 1 + 9 + 8 + 7 = 25, and then 2 + 5 = 7. Adding 3, 5 and 7 gives 15, which reduces to 6, the Life Path number. The arithmetic is exact, and the method is a convention. Celestial Atlas follows the Pythagorean system, which numbers the letters of the alphabet from 1 to 9 in order, and other systems count differently. The meaning of a Life Path 6, like the meaning of Mercury in Virgo, is a written description shared by everyone with that number.

## From pieces to prose

The sentences in a Celestial Atlas reading are written in advance, and the app fills them in with your results: a sign name here, a number there. No AI writes, edits or adjusts any part of a reading. I say that plainly because many people now assume that astrology apps generate their text with AI. Every sentence in a Celestial Atlas reading can be traced to a template and to the calculation that filled it.

That design has practical consequences. Your birth chart and your numbers are fully repeatable: enter the same details next year and you will get the same placements, the same aspects and the same descriptions. The daily card is chosen from your name and the date, so it stays the same all day and changes the next. Tarot spreads are drawn at random each time you ask for one.

Horoscopes work differently. The daily, weekly and monthly horoscopes are written for the twelve Sun signs, so everyone with the same Sun sign sees the same horoscope on a given day. The daily horoscope adds a line about the sign the Moon is passing through. The ratings and lucky number that come with a horoscope are part of the same selection and are not calculated from the planets.

I would rather you know that than discover it later. A Sun-sign horoscope is a general prompt for reflection shared by a twelfth of the population. Your birth chart and your numerology are where a reading becomes specific to you.

## Where the method stops

A few limits follow from everything above.

Birth time is the biggest. Without it, the app cannot calculate your Ascendant, your Midheaven or your houses, so it leaves them out. The Moon moves about 13 degrees a day, so it may have changed sign during the day you were born. When that is possible, the app lists every sign the Moon could have been in instead of picking one, and it leaves out the Moon's aspects, which depend on the exact time.

Scope is another limit. Celestial Atlas calculates the Sun, the Moon and eight planets, five major aspects and equal houses. It does not currently offer the lunar nodes, other house systems, the sidereal zodiac, transits to your birth chart, or techniques such as progressions and solar returns. All of these are legitimate parts of astrological practice, and an astrologer may tell you things the app cannot.

The app also accepts birth dates only from 1800 onward, the range over which its calculations have been checked.

The deepest limit is this. The calculations can be checked against astronomy, and they have been. The meanings cannot be checked in the same way, because they are conventions. A reading can tell you accurately where Mercury was when you were born and what astrology associates with that position. It cannot tell you, with anything like the same authority, who you are.

## Getting the most from a reading

The best way to use a reading is actively. Notice which descriptions you recognize and which you push back against, and treat both reactions as useful. Pay attention where two descriptions disagree, because that is often where the most interesting reflection starts. Remember which parts were calculated and which were inherited, and give the inherited parts as much weight as your own experience supports.

That is the standard I hold the app to. Every placement in a Celestial Atlas reading comes from a recorded calculation you can inspect, and every sentence comes from a written convention. If you would like to see that with your own details, you can [open the app](/m/today) and compare your chart with what this article describes. Later articles in this series take each stage in turn, beginning with how a birth chart is calculated.

## References

Astrodienst. (2026). _Swiss Ephemeris_ (Version 2.10.04) [Documentation]. https://www.astro.com/swisseph/swisseph.htm

Astronomy Engine. (n.d.). _Astronomy Engine_ [Source code and documentation]. GitHub. https://github.com/cosinekitty/astronomy

Cafe Astrology. (n.d.). _Mercury_; _Neptune_; _About Virgo the Virgin_. https://cafeastrology.com/mercury.html, https://cafeastrology.com/neptune.html, https://cafeastrology.com/zodiacvirgo.html

Carlson, S. (1988). Astrology. _Experientia_, 44(4), 290–297. https://doi.org/10.1007/BF01961265

Ptolemy. (1940). _Tetrabiblos_ (F. E. Robbins, Trans.; Loeb Classical Library), Book I, chapters 1–3. LacusCurtius. https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ptolemy/Tetrabiblos/1A*.html
