Two people born on the same day can open the same astrology app and see readings that differ in some places and match word for word in others. Within a single chart, one placement can be described as careful and exacting while another, a few lines further down, is described as dreamy and diffuse. Both observations raise the same question. What, exactly, was calculated, what was looked up in a symbolic tradition, and what was decided by the person who built the reading?

I build Celestial Atlas, an app for astrology, numerology and tarot, and this article answers that question for my own work. It follows a reading from the details you enter to the sentences you read, and it marks the point at which measurement ends and convention begins. Some of what follows is reassuringly precise. Some of it is simpler than you might expect. Knowing which is which is the most useful thing I can offer anyone who reads a horoscope and wonders how far to trust it.

## What a reading can and cannot claim

Astrology has argued about its own limits for a very long time. Ptolemy, the Greek astronomer who made his recorded observations at Alexandria between AD 127 and 141 ([O'Connor & Robertson, 1999](https://mathshistory.st-andrews.ac.uk/Biographies/Ptolemy/)) and whose _Tetrabiblos_ became a foundational astrological text, opened his astrological handbook by conceding that even a careful practitioner "may frequently err," and that any science dealing with the quality of its subject "is conjectural and not to be absolutely affirmed" (Ptolemy, _Tetrabiblos_ I.2, [Loeb edition, 1940](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ptolemy/Tetrabiblos/1A*.html)). In the next chapter he separated events he thought inevitable from those that "may be averted," and argued that foreknowledge has value precisely because it leaves room to act.

Modern research has been less generous. A 1988 review in the journal _Experientia_ concluded that investigation had found astrology's foundation to rest on "self-justification and anecdotal evidence" ([Carlson, 1988](https://doi.org/10.1007/BF01961265)). I take that finding seriously, and Celestial Atlas presents astrology, numerology and tarot as symbolic traditions for reflection. None of them is offered as a scientific method of prediction.

That position shapes everything below. Treating astrology as symbolism leaves the arithmetic fully intact. A chart can be calculated with real astronomical precision even when the meanings attached to it are conventions. The useful question is which parts of a reading are measurements, which are inherited symbols, and which are choices made by whoever built the system.

## The information you provide

A reading in Celestial Atlas starts with four pieces of information: your name, your date of birth, your time of birth if you know it, and your place of birth. Each one does a specific job.

The place supplies coordinates and a time zone. The app looks birthplaces up in a bundled list derived from GeoNames, a geographical database published under a Creative Commons Attribution licence, whose `cities15000` file covers "all cities with a population > 15000 or capitals" ([GeoNames, n.d.](https://download.geonames.org/export/dump/readme.txt)). Each place in the list carries its latitude, its longitude and its time zone.

The time zone matters more than most people expect. A birth certificate records local clock time, and local clock time has a history. Countries have adopted daylight saving time, abandoned it and changed their offsets from Universal Time. The app converts your local birth time to Universal Time with the IANA Time Zone Database, which records "the history of local time for many representative locations worldwide" ([IANA, n.d.](https://www.iana.org/time-zones)). Two awkward cases follow from that history. When clocks jumped forward, some local times never existed, and the app asks you to check the recorded time. When clocks fell back, some local times happened twice, and the app asks which of the two you mean.

The name is used only by numerology, which turns letters into numbers. The date feeds both the astronomy and the numerology.

## From birth data to positions

Once the birth moment is expressed in Universal Time, the app calculates where the Sun, the Moon and eight planets appeared from Earth at that instant. The technical term for the result is a set of geocentric ecliptic longitudes: positions measured along the ecliptic, the apparent path of the Sun across the sky, as seen from the center of the Earth.

The calculations come from Astronomy Engine, an open-source library released under the MIT licence. Its documentation describes it as "accurate to within ±1 arcminute" and based on the VSOP87 and NOVAS C 3.1 models, with unit tests against NOVAS and NASA's JPL Horizons ([Astronomy Engine, n.d.](https://github.com/cosinekitty/astronomy)). In August 2026 I approved it to replace the Swiss Ephemeris packages the project had used before. Celestial Atlas uses version 2.1.19. The project's tests compare its planetary positions with a reference ephemeris to within 0.2 degrees, and its rising and culminating degrees with values derived from the United States Naval Observatory's sidereal time service to within 0.01 degrees, and they run on every change to the code.

An ephemeris is a table of celestial positions at specified times. In Celestial Atlas that table is computed by software rather than read from a book, but the idea is the same: for a given moment, the position of each body is a matter of measurement, and any two careful methods should agree closely.

The positions are then placed in the tropical zodiac, which divides the ecliptic into twelve equal signs of 30 degrees, counted from the point where the Sun crosses the celestial equator in March. Astronomy Engine measures ecliptic longitude "starting at 0 from the equinox" ([Astronomy Engine, n.d.](https://github.com/cosinekitty/astronomy/tree/master/source/js)), and Western astrology's tropical zodiac fixes 0 degrees Aries at that same point ([Astrodienst, 2026](https://www.astro.com/swisseph/swisseph.htm)). If Mercury sits at 164 degrees of longitude, it occupies the sixth sign, Virgo, at 14 degrees. That step is arithmetic. The decision to use the tropical zodiac at all is a convention, and sidereal astrology uses a zodiac "defined relative to the fixed stars," obtained by subtracting a correction called the ayanamsha from tropical positions ([Astrodienst, 2026](https://www.astro.com/swisseph/swisseph.htm)).

With a known birth time and place, two more points can be calculated. The Ascendant is the degree of the zodiac rising on the eastern horizon at that moment, and the Midheaven is the degree culminating overhead. From the Ascendant, Celestial Atlas divides the chart into twelve houses using the equal house system, in which each house spans exactly 30 degrees. The documentation for the Swiss Ephemeris, an astrological calculation library, describes more than a dozen other house methods, such as Placidus, which divides the arcs that points travel above and below the horizon, and Regiomontanus, which divides the celestial equator rather than the zodiac ([Astrodienst, 2026](https://www.astro.com/swisseph/swisseph.htm)). I adopted equal houses in August 2026, a decision recorded in the project's architecture notes, and they are the only system the app currently offers.

Every calculation also produces a record of how it was made: the engine and its version, the zodiac, the house system, the coordinates, the time zone, the Universal Time used and how an ambiguous local time was resolved. Each record receives an identifier derived from its contents, so the same birth details always produce the same identifier. You can read these records in the app: the chart, the numbers and the report each have a panel headed "How this was calculated."

## The symbolic layer

Positions alone say nothing about personality. Meaning enters through conventions that astrology has accumulated over centuries: the planets as principles, the signs as styles, the houses as areas of life, and the angles between planets as relationships.

In Celestial Atlas these conventions exist as written text, and I wrote that text for the app. Each planet has a short statement of what it is traditionally associated with. Mercury, for example, is described as governing "how you think, learn, and talk." Each sign has a description of its characteristic style; Virgo's is "precise, practical, improvement-minded energy." Each sign also carries an element (Fire, Earth, Air or Water) and a modality (Cardinal, Fixed or Mutable), and the app counts how your placements are distributed across them.

When the app describes a placement, it joins the planet's statement to the sign's style. This is the most important thing to understand about the symbolic layer: it is a lookup. The words attached to Mercury in Virgo are the same for everyone who has Mercury in Virgo. What makes your chart yours is the combination of placements, and the combination depends entirely on the calculated positions.

Aspects add relationships. An aspect is an angle between two bodies that astrology treats as significant, and an orb is the tolerance allowed around the exact angle. Celestial Atlas recognizes five aspects: the conjunction at 0 degrees with an orb of 8, the sextile at 60 degrees with an orb of 5, the square at 90 degrees with an orb of 7, the trine at 120 degrees with an orb of 7, and the opposition at 180 degrees with an orb of 8. Each kind of aspect has one sentence of meaning. The square, for instance, is described as friction "that pushes you to grow."

## When placements pull in different directions

Any chart with more than a few placements will contain descriptions that seem to disagree. A Fire Sun and an Earth Moon, a square beside a trine, a careful Mercury beside an expansive Jupiter. Readers often ask how these tensions are reconciled.

In Celestial Atlas, they are not reconciled by the software. The app does not assign weights to planets or aspects, does not rank one influence above another, and does not apply rules for resolving conflicts. Each placement is described on its own terms, each aspect is listed with its orb, and the element balance shows where the placements cluster. Where two descriptions pull in different directions, both remain on the page.

I think it is worth being plain about this, because a great deal of astrological writing implies a hidden layer of judgment that weighs every factor. Some human astrologers do develop that kind of synthesis, and it is a skill. Software that claims to do it on your behalf would need explicit rules for every combination, and those rules would themselves be conventions dressed up as conclusions. Leaving the tension visible gives you the raw material and lets you decide which descriptions fit your experience.

There is one place where the app combines factors by rule. The Atlas report, available to Atlas+ members, has seven sections, and each section pairs particular placements with particular numbers. The section on emotional life, for example, combines the Moon's sign with the Soul Urge number from numerology. These pairings are fixed: the same combination of inputs always produces the same section, and the report's "How this was calculated" panel lists every calculation the report draws on.

## A worked example

To make this concrete, consider a hypothetical chart. The positions below are illustrative and were not calculated for any real person.

Suppose that at the recorded moment of birth, Mercury occupied 164 degrees of ecliptic longitude and Neptune occupied 257 degrees.

The first step is placement. 164 degrees falls in the sixth 30-degree segment, so Mercury is in Virgo at 14 degrees. 257 degrees falls in the ninth segment, so Neptune is in Sagittarius at 17 degrees. These are calculated facts about the hypothetical moment.

The second step is the aspect. The shorter arc between the two positions is 93 degrees. The nearest aspect is the square at 90 degrees, and the 3-degree difference falls within the square's orb of 7, so the app records a Mercury–Neptune square with an orb of 3.0 degrees. This is still calculation, applied to a convention about which angles matter and how much tolerance to allow.

The third step is symbolic. Within Western astrological tradition, Mercury is associated with communication and thought, Virgo with analysis and attention to detail, and Neptune with inspiration, dreams and intuition (Cafe Astrology, n.d., on [Mercury](https://cafeastrology.com/mercury.html), [Virgo](https://cafeastrology.com/zodiacvirgo.html) and [Neptune](https://cafeastrology.com/neptune.html)). The app's text reflects those associations: Mercury in Virgo reads as thinking and talking expressed through precise, practical energy, and Neptune is described as the part of the chart concerned with imagination and with looking for meaning.

The fourth step is the relationship. The square's sentence describes friction that becomes drive. Placed side by side, the descriptions suggest a possible tension between structured reasoning and imaginative or intuitive thinking. The app presents those pieces together and does not decide between them.

The fifth step belongs to the reader. One person with this configuration might recognize a habit of checking facts closely while being drawn to ideas that resist checking. Another might find that the description fits only in certain settings, at work but not at home, or in writing but not in conversation. A third might find that it does not fit at all. The configuration offers an opportunity to consider how precision and imagination coexist in your own thinking. It does not establish that they do.

Numerology works through a similar sequence. For a hypothetical birth date of 14 March 1987, the app reduces each part of the date to a single digit, keeping 11, 22 and 33 as master numbers: the month gives 3, the day gives 1 + 4 = 5, and the year gives 1 + 9 + 8 + 7 = 25, then 2 + 5 = 7. Adding 3, 5 and 7 gives 15, which reduces to 6, the Life Path number. The arithmetic is exact. The method is a convention: Celestial Atlas follows the Pythagorean system, which assigns the values 1 to 9 to the letters of the alphabet in order, and other traditions calculate differently. The Chaldean system, for example, uses the numbers 1 to 8 and works from the name a person uses now ([Numerology.com, n.d.](https://www.numerology.com/articles/about-numerology/what-is-numerology/)). The meaning attached to a Life Path of 6 is, like the meaning of Mercury in Virgo, a written description shared by everyone who has that number.

## How the pieces become prose

The sentences you read in Celestial Atlas are written in advance. The app fills them in with the results of the calculations: a sign name here, a number there, a description of a Moon phase. No language model writes, edits or adjusts any part of a reading. I want to state this directly because readers increasingly assume that astrology apps generate text with artificial intelligence. Celestial Atlas does not, and every sentence in a reading can be traced to a template and to the calculation that filled it.

That design has consequences worth knowing. The birth chart and the numbers are fully reproducible: enter the same details tomorrow or next year and you will receive the same placements, the same aspects and the same descriptions. The daily card of the day is chosen by a method seeded with your name and the date, so it stays the same all day and changes the next. Tarot spreads are drawn at random each time you draw. The daily, weekly and monthly horoscopes are written for the twelve Sun signs. Their sentences are selected from prepared lists by a seeded method keyed to the sign and the date, so everyone with the same Sun sign sees the same horoscope that day, and the daily version adds a line about the current Moon's sign. The ratings and lucky number shown with a horoscope come from the same selection process and are not calculated from planetary positions.

I would rather you know that than discover it. A Sun-sign horoscope is a general reflection prompt for a twelfth of the population. The birth chart, the aspects and the numerology are where the reading becomes specific to your details.

## Where the method stops

Several limits follow directly from the method.

The first is birth time. Without it, the app cannot calculate the Ascendant, the Midheaven or the houses, and it omits them. It uses local noon only to anchor the date. The Moon moves about 13 degrees a day, so without a time it may have changed sign during the day of birth; when that is possible, the app lists every sign the Moon could have occupied and leaves its sign out of the reading. Aspects involving the Moon are also left out, because they depend on the exact time.

The second is scope. Celestial Atlas calculates the ten traditional bodies, five major aspects and equal houses. It does not currently calculate the lunar nodes, use other house systems, offer the sidereal zodiac, follow transits against your natal chart, or apply techniques such as progressions, solar returns or planetary dignities. Each of these is a legitimate part of astrological practice, and their absence means some things an astrologer might tell you are outside what the app can tell you.

The third is the date range. The app accepts birth dates from 1800 onward, the range across which its calculations have been checked.

The fourth limit is the most fundamental. The calculations can be checked against astronomical references, and they have been. The meanings cannot be checked in the same way, because they are conventions. A reading can tell you, accurately, where Mercury was when you were born and what astrological tradition associates with that position. It cannot tell you, with any comparable authority, who you are.

## What to do with a reading

If a reading is a structured set of prompts, the most useful way to read it is actively. Notice which descriptions you recognize and which you resist, and treat both responses as information. Pay attention to where two descriptions disagree, since that is often where the most interesting reflection begins. Keep in mind which parts were calculated and which were inherited, and give the inherited parts exactly the weight your own experience supports.

That is also the standard I hold the app to. Every placement in a Celestial Atlas reading comes from a recorded calculation you can inspect, and every sentence from a written convention. If you would like to see how that applies to your own details, you can [open the app](/m/today) and compare the chart with what this article describes. The articles that follow in this series take each stage in turn, beginning with [how a birth chart is calculated](CA-006).

## References

Astrodienst. (2026). _Swiss Ephemeris_ (Version 2.10.04) [Documentation]. https://www.astro.com/swisseph/swisseph.htm

Astronomy Engine. (n.d.). _Astronomy Engine_ [Source code and documentation]. GitHub. https://github.com/cosinekitty/astronomy

Cafe Astrology. (n.d.). _Mercury_; _Neptune_; _About Virgo the Virgin_. https://cafeastrology.com/mercury.html, https://cafeastrology.com/neptune.html, https://cafeastrology.com/zodiacvirgo.html

Carlson, S. (1988). Astrology. _Experientia_, 44(4), 290–297. https://doi.org/10.1007/BF01961265

GeoNames. (n.d.). _readme.txt_ [Data export documentation]. https://download.geonames.org/export/dump/readme.txt

Internet Assigned Numbers Authority. (n.d.). _Time zone database_. https://www.iana.org/time-zones

Numerology.com. (n.d.). _Numerology 101_. https://www.numerology.com/articles/about-numerology/what-is-numerology/

O'Connor, J. J., & Robertson, E. F. (1999). _Claudius Ptolemy_. MacTutor History of Mathematics, University of St Andrews. https://mathshistory.st-andrews.ac.uk/Biographies/Ptolemy/

Ptolemy. (1940). _Tetrabiblos_ (F. E. Robbins, Trans.; Loeb Classical Library), Book I, chapters 1–3. LacusCurtius. https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ptolemy/Tetrabiblos/1A*.html
