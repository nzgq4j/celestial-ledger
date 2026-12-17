# Energy calendar and Eastern calendar conventions

The Today screen's energy calendar (`celestial-atlas/src/screens/Energy.tsx`)
shows symbolic themes for a day, week, month or year from three traditions:
numerology, Western astrology and the Chinese (Eastern) calendar. The themes
are for reflection. They are not predictions, and the screen says so under
every view (`energy.note` in the four string files).

All facts are calculated on the device from the date, and from the birth date
when there is a chart. The language model is not involved. Nothing new is
stored or sent.

## Numerology (`engine/energy.ts`, `cycles`)

- Personal year: reduce(reduce(birth month) + reduce(birth day) + reduce(year)).
- Personal month: reduce(personal year + month). Personal day: reduce(personal
  month + day). These match `numbersCore` (tested).
- With no chart, the universal cycle is used: universal year = reduce(year),
  then the same steps for month and day.

## Western (`engine/energy.ts`)

- Moon sign, phase and illumination for each day at noon local time, from
  astronomy-engine.
- Lunations (New, First Quarter, Full, Last Quarter) found with
  `SearchMoonPhase`, with the sign the Moon is in at that moment.
- Sun seasons: the sign the Sun is in, with the date it enters the next sign.
- Year view: Jupiter and Saturn sign changes in the year.

## Eastern (`engine/eastern.ts`)

- **Lunar New Year:** month 11 contains the December solstice. New Year is the
  second new moon after that solstice, or the third when a leap month (the
  first month of a 13-month year without a major solar term) falls in the
  first two months after it.
- **Time zone:** boundaries are taken in China time: UTC+8 from 1929, Beijing
  local mean time (116°25′ E) before.
- **Year animal and element:** the year's stem and branch change at Lunar New
  Year, not on 1 January. A person's birth animal uses the same boundary.
- **Solar month:** the month branch comes from the Sun's longitude. The Tiger
  month begins at 315° (Lichun, about 4 February), and each following month
  begins 30° later.
- **Day pillar:** the 60-day stem and branch cycle, index (JDN + 49) mod 60;
  1 January 2000 is 戊午 (index 54).
- **Relations with the birth animal:** same animal, secret friends (the six
  traditional pairs), trine (the four groups of three), clash (the opposite
  animal), or neutral.

### Verification

`engine/eastern.test.ts` holds golden fixtures produced with lunar-python
1.5.0, an independent implementation used offline only (it is not part of the
app): every Lunar New Year from 1900 to 2099, 120 sampled days (day pillar,
month branch, year branch) and the Fire Horse year beginning on 17 February 2026. A wider one-off comparison of 3,292 days and 200 New Year dates found no
differences.

## Text

Animal keywords and traits, element themes and relation texts are in
`engine/easternText.ts` (English) and `i18n/easternContent.ts` (Spanish,
French, German). Each animal is described as "traditionally linked with"
qualities, in keeping with the product rule that astrology is symbolic
reflection.
