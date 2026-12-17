Two people born on the same day can open the same astrology app and receive readings that agree in some places and differ in others. Even within a single chart, Mercury may be described as careful and exact while Neptune, a few lines later, is described as dreamy and elusive. A thoughtful reader will want to know how much of a reading is calculation, how much is tradition, and how much is the judgment of the person who designed it.

I developed Celestial Atlas, an app for astrology, numerology and tarot, and in this article I answer that question for the readings it produces. I follow a single reading from the birth details you enter to the text you read, and I identify the point at which measurement ends and convention begins. Some steps are more precise than many readers expect, and others are simpler. Understanding the difference is the most useful thing I can offer anyone who reads a horoscope and wonders how much weight to give it.

## Measurement and meaning

Astrologers have acknowledged the limits of their discipline for a very long time. Early in the _Tetrabiblos_, which became one of astrology's foundational texts, Ptolemy conceded that even a careful practitioner "may frequently err" and that the subject "is conjectural and not to be absolutely affirmed" ([Ptolemy, 1940](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ptolemy/Tetrabiblos/1A*.html)). He also argued that some outcomes "may be averted," and that foreknowledge is valuable precisely because it leaves room to act.

Modern research has reached a firmer conclusion. A 1988 review in the journal _Experientia_ found that astrology's foundations rest on "self-justification and anecdotal evidence" ([Carlson, 1988](https://doi.org/10.1007/BF01961265)). I accept that finding. Celestial Atlas presents astrology, numerology and tarot as symbolic traditions for reflection, and it offers none of them as a method of prediction.

This position still leaves considerable room for precision. The positions of the planets at the moment of your birth are astronomical facts that can be calculated and verified. The meanings attached to those positions are inherited conventions. A well-constructed reading keeps the two distinct, and this article does the same.

## The information you provide

A reading begins with four pieces of information: your name, your date of birth, your time of birth if you know it, and your place of birth.

Your place of birth gives the app your geographic coordinates and your time zone. The time zone matters more than most people realize. A birth certificate records local clock time, and local clock time has changed repeatedly over the years as regions adopted, abandoned and adjusted daylight saving time. The app converts your birth time to Universal Time using the standard international record of those changes, so a birth in 1962 is interpreted according to the rules in force in 1962.

These changes create two special cases. If your recorded time falls within the hour that was skipped when clocks moved forward, the app asks you to confirm the time. If it falls within the hour that occurred twice when clocks moved back, the app asks you which of the two you mean.

Your date of birth is used for both the astronomical and the numerological calculations. Your name is used only for numerology.

## Calculating the positions

Once the moment of birth is expressed in Universal Time, the app calculates where the Sun, the Moon and eight planets appeared in the sky as seen from Earth. A table of such positions is called an ephemeris. Celestial Atlas calculates its positions with Astronomy Engine, an open-source astronomy library whose authors report accuracy to within one arcminute, or one sixtieth of a degree ([Astronomy Engine, n.d.](https://github.com/cosinekitty/astronomy)). Automated tests compare the app's results with a reference ephemeris whenever the code changes.

Each position is then assigned to a sign of the zodiac. Celestial Atlas uses the tropical zodiac, the standard in Western astrology, which divides the Sun's annual path into twelve signs of 30 degrees each, beginning at the March equinox. A planet at 164 degrees, for example, lies 14 degrees into the sixth sign, Virgo. This step is simple arithmetic, although the choice of the tropical zodiac is itself a convention. Sidereal astrology measures the signs against the fixed stars instead ([Astrodienst, 2026](https://www.astro.com/swisseph/swisseph.htm)), and the same planet can therefore fall in a different sign.

When the birth time is known, the app also calculates two points that depend on it: the Ascendant, which is the degree of the zodiac rising on the eastern horizon, and the Midheaven, which is the degree at its highest point overhead. Starting from the Ascendant, the app divides the chart into twelve houses of exactly 30 degrees each, a method known as the equal house system. Astrologers have developed many other methods of dividing the houses ([Astrodienst, 2026](https://www.astro.com/swisseph/swisseph.htm)). Celestial Atlas adopted the equal house system in August 2026, and it is currently the only system the app offers.

Every chart is stored with a record of how it was calculated, including the calculation engine and its version, the zodiac, the house system, the coordinates, the time zone and the exact Universal Time used. This record appears in the app under "How this was calculated." The same birth details always produce the same record.

## Assigning meaning

Positions alone say nothing about a person. Meaning comes from conventions that astrology has developed over many centuries. Planets represent kinds of activity, signs represent styles of expression, houses represent areas of life, and the angles between planets represent relationships.

In Celestial Atlas these conventions take the form of text that I wrote for the app. Each planet has a short statement of the qualities tradition associates with it. Mercury, for instance, is described as governing "how you think, learn, and talk." Each sign has a description of its characteristic style, and Virgo's is "precise, practical, improvement-minded energy." Each sign also belongs to an element (Fire, Earth, Air or Water) and a modality (Cardinal, Fixed or Mutable), and the app shows how your placements are distributed among them.

To describe a placement, the app combines the planet's statement with the sign's description. Everyone with Mercury in Virgo therefore reads the same words about that placement. What makes a chart individual is the combination of placements, and that combination follows directly from the calculated positions.

The angles between planets are called aspects. Celestial Atlas recognizes five: the conjunction at 0 degrees, the sextile at 60 degrees, the square at 90 degrees, the trine at 120 degrees and the opposition at 180 degrees. Because two planets are rarely separated by an exact angle, each aspect has a permitted margin, called an orb. The app allows 8 degrees for conjunctions and oppositions, 7 degrees for squares and trines, and 5 degrees for sextiles. Each type of aspect has a one-sentence description. The square, for example, is described as friction "that pushes you to grow."

## Conflicting placements

Any chart with more than a few placements will include descriptions that seem to conflict, such as a Fire Sun alongside an Earth Moon, or a challenging square beside a harmonious trine. Readers often ask how the app determines which influence prevails.

Celestial Atlas leaves that judgment to the reader. The app assigns no additional weight to any planet or aspect and applies no rules for resolving conflicts. Each placement is described on its own terms, each aspect is listed with its orb, and the element balance shows where your placements are concentrated. When two descriptions conflict, both remain in the reading.

I consider this the most transparent approach. Experienced astrologers do interpret a chart as a whole, and doing so well requires considerable skill. Software that claimed to perform that synthesis would need a fixed rule for every possible combination, and each rule would be another convention presented as a conclusion. I prefer to present the individual elements and allow your own experience to determine which of them apply.

The Atlas report, available to Atlas+ members, is the one place where the app combines factors according to set rules. Each of its seven sections pairs specific placements with specific numerological values. The section on emotional life, for example, combines your Moon sign with your Soul Urge number. These pairings are fixed, so the same birth details always produce the same report.

## A worked example

The following chart is hypothetical. The positions are illustrative and do not belong to any real person.

Suppose that at the moment of birth, Mercury was at 164 degrees and Neptune was at 257 degrees.

The first step is to identify the signs. 164 degrees falls within the sixth sign, so Mercury is in Virgo. 257 degrees falls within the ninth sign, so Neptune is in Sagittarius. These are calculated facts about this hypothetical moment.

The second step is to identify the aspect. The two planets are 93 degrees apart, which is 3 degrees from an exact square and well within the square's orb of 7 degrees. The app therefore records a square between Mercury and Neptune. This step is also arithmetic, applied to a convention about which angles are significant.

The third step is symbolic. In Western astrology, Mercury is associated with communication and thought, Virgo with analysis and attention to detail, and Neptune with inspiration, dreams and intuition (Cafe Astrology, n.d., on [Mercury](https://cafeastrology.com/mercury.html), [Virgo](https://cafeastrology.com/zodiacvirgo.html) and [Neptune](https://cafeastrology.com/neptune.html)). The app's text reflects these associations. Mercury in Virgo is described as precise, practical thinking and communication, and Neptune is described as the part of the chart concerned with imagination and the search for meaning.

The fourth step concerns the relationship between the two planets. The square is described as friction that becomes a source of motivation. Taken together, the descriptions suggest a possible tension between structured reasoning and imaginative or intuitive thinking. The app presents these elements together and draws no further conclusion.

The final step is interpretation, which belongs to the reader. One person might recognize a tendency to check facts carefully while being drawn to ideas that resist verification. Another might find that the description applies at work but not at home. A third might find that it does not apply at all. The configuration invites reflection on how precision and imagination coexist in your own thinking. It does not establish that they do.

Numerology follows the same sequence. Consider a hypothetical birth date of 14 March 1987. The app reduces each part of the date to a single digit, retaining 11, 22 and 33 as master numbers. The month gives 3. The day gives 1 + 4 = 5. The year gives 1 + 9 + 8 + 7 = 25, which reduces to 2 + 5 = 7. The sum of 3, 5 and 7 is 15, which reduces to 6, the Life Path number. The arithmetic is exact, but the method is a convention. Celestial Atlas follows the Pythagorean system, which assigns the values 1 to 9 to the letters of the alphabet in sequence, and other systems calculate differently. The meaning of Life Path 6, like the meaning of Mercury in Virgo, is a written description shared by everyone with that number.

## How the text is produced

The text of a Celestial Atlas reading is written in advance, and the app completes it with your results, such as the name of a sign or the value of a number. No artificial intelligence writes, edits or adjusts any part of a reading. I state this explicitly because many readers now assume that astrology apps generate their text with artificial intelligence. Every sentence in a Celestial Atlas reading can be traced to a written template and to the calculation that completed it.

This design has practical consequences. Your birth chart and your numerology results are fully reproducible: if you enter the same details next year, you will receive the same placements, the same aspects and the same descriptions. The daily card is selected using your name and the date, so it remains the same throughout the day and changes the following day. Tarot spreads are drawn at random each time you request one.

Horoscopes are produced differently. The daily, weekly and monthly horoscopes are written for the twelve Sun signs, so everyone with the same Sun sign receives the same horoscope on a given day. The daily horoscope also includes a line about the sign the Moon currently occupies. The ratings and lucky number shown with each horoscope are selected in the same way and are not calculated from planetary positions.

I would rather readers understand this from the outset. A Sun-sign horoscope is a general prompt for reflection shared by one twelfth of the population. The birth chart and the numerology results are where a reading becomes specific to you.

## Limitations of the method

Several limitations follow from the method described above.

The most significant concerns birth time. Without it, the app cannot calculate the Ascendant, the Midheaven or the houses, and it omits them. The Moon moves approximately 13 degrees each day, so it may have changed signs during the day of your birth. When that is possible, the app lists every sign the Moon may have occupied without selecting one, and it omits the Moon's aspects because they depend on the exact time.

The second limitation concerns scope. Celestial Atlas calculates the positions of the Sun, the Moon and eight planets, five major aspects and equal houses. It does not currently calculate the lunar nodes, offer other house systems or the sidereal zodiac, compare current planetary positions with your birth chart, or use techniques such as progressions and solar returns. Each of these is a recognized part of astrological practice, and an astrologer may therefore address matters that the app does not.

The third limitation concerns dates. The app accepts birth dates from 1800 onward, the period for which its calculations have been verified.

The most fundamental limitation is that only the calculations can be verified. The calculations can be checked against astronomical references, and they have been. The meanings cannot be tested in the same way, because they are conventions. A reading can tell you accurately where Mercury was when you were born and what astrological tradition associates with that position. It cannot tell you, with comparable authority, who you are.

## Using a reading well

A reading is most useful when it is read actively. Notice which descriptions you recognize and which you question, and treat both responses as informative. Pay particular attention where two descriptions conflict, because those points often lead to the most productive reflection. Keep in mind which parts of the reading were calculated and which were inherited from tradition, and give the inherited parts only as much weight as your own experience supports.

I apply the same standard to the app. Every placement in a Celestial Atlas reading comes from a recorded calculation that you can inspect, and every sentence comes from a written convention. If you would like to see how this applies to your own details, you can [open the app](/m/today) and compare your chart with the method described here. Later articles in this series examine each stage in more detail, beginning with how a birth chart is calculated.

## References

Astrodienst. (2026). _Swiss Ephemeris_ (Version 2.10.04) [Documentation]. https://www.astro.com/swisseph/swisseph.htm

Astronomy Engine. (n.d.). _Astronomy Engine_ [Source code and documentation]. GitHub. https://github.com/cosinekitty/astronomy

Cafe Astrology. (n.d.). _Mercury_; _Neptune_; _About Virgo the Virgin_. https://cafeastrology.com/mercury.html, https://cafeastrology.com/neptune.html, https://cafeastrology.com/zodiacvirgo.html

Carlson, S. (1988). Astrology. _Experientia_, 44(4), 290–297. https://doi.org/10.1007/BF01961265

Ptolemy. (1940). _Tetrabiblos_ (F. E. Robbins, Trans.; Loeb Classical Library), Book I, chapters 1–3. LacusCurtius. https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ptolemy/Tetrabiblos/1A*.html
