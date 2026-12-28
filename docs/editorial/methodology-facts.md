# Methodology facts for Reading Room articles

Confirmed facts about how Celestial Atlas produces its readings, taken from the
code on 2026-12-16 (main after PR 111). Articles cite this note, and each fact
points to the code it describes. When the code changes, update this note and
the articles that rely on it.

Paths are relative to the repository root. `engine/` means
`celestial-atlas/src/engine/`.

## 1. Where readings are calculated

- Readings in the app are calculated on the reader's device, in the app
  itself: the chart, the numbers and the sky are computed in
  `celestial-atlas/src/state/store.tsx` (`chart(profile)`,
  `numbers(profile, now)`, `sky(now)`) from the functions in
  `engine/atlas.ts`. No server calculates or writes a reading.
- No language model writes or edits any reading. No code path in the app or
  the server calls a language model: `lib/admin/settings.ts` holds a model
  setting (`getConfiguredModel`) that no code calls. The tarot combined
  reading states "Deterministic templates only; no generated text"
  (`engine/tarotSynthesis.ts`, header comment).
- Reading text is pre-written. The engine fills templates with calculated
  values (`fillTemplate` in `engine/content.ts`, the `EN` content pack in
  `engine/atlas.ts`). The Spanish, French and German text comes from content
  packs in `celestial-atlas/src/i18n/content/`.
- Out of date for the current app: `docs/daily-reading/` and
  `docs/weekly-reading/` describe a server-side daily reading with generated
  narrative that was built for the earlier website. That code is not in the
  current repository, and the app does not use it. `docs/architecture/system-overview.md`
  ("a Node route sends validated chart data to OpenAI") also describes the
  earlier website. Do not cite these documents as describing the app.

## 2. Astronomical calculation

- Engine: Astronomy Engine, version 2.1.19, MIT licence
  (`engine/ephemeris.ts`: `ENGINE_NAME`, `ENGINE_VERSION`;
  `docs/adr/0001-server-authoritative-calculation.md`).
- Bodies: Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune,
  Pluto (`engine/ephemeris.ts`, `BodyName`).
- Positions are geocentric apparent ecliptic longitudes of date
  (`longitude()`: `Ecliptic(GeoVector(body, date, true)).elon`). Each record
  states its frame as "geocentric apparent ecliptic of date" (`engine/atlas.ts`,
  `chart()` and `sky()`).
- Retrograde: a planet is marked retrograde when its longitude is decreasing,
  measured over one hour either side of the moment (`speed()`,
  `SPEED_SAMPLE_DAYS = 1 / 24`; `planetsAt()` uses `speed(...) < 0`).
- Ascendant and Midheaven are calculated from apparent sidereal time, the
  birthplace latitude and longitude, and the true obliquity of the ecliptic
  (`angles()` in `engine/ephemeris.ts`). They are not calculated at the
  geographic poles (|latitude| ≥ 89.999°).
- Lunar nodes are not calculated: every chart record states
  `nodeType: 'not calculated'` (`engine/atlas.ts`, `chart()`).
- Tests: the engine is checked against golden fixtures. Planetary longitudes
  match an Astrodienst-compatible 00:00 UT ephemeris within 0.2°
  (`__tests__/fixtures.json`, three dates); Ascendant, Midheaven and local
  sidereal time match values derived from the US Naval Observatory sidereal
  time service within 0.01° (`__tests__/angle-fixtures.json`, four charts).
  The tests are in `engine/engine.test.ts`.
- Supported birth dates: 1 January 1800 to today (`MIN_DATE` in
  `celestial-atlas/src/state/validation.ts`; the date picker in
  `celestial-atlas/src/screens/BirthFields.tsx`). The ADR records 1800–2050 as
  the validated production range.

## 3. Zodiac and houses

- Zodiac: tropical. Each sign is 30° of ecliptic longitude starting at 0°
  Aries (`place()` in `engine/atlas.ts`; records state `zodiac: 'tropical'`).
- House system: equal houses, each 30°, the first beginning at the Ascendant
  (`chart()`: `norm(ang.ascendant + h * 30)`; record
  `houseSystem: 'equal'`). The owner chose equal houses in place of Placidus
  on 2026-08-02 so that no AGPL-licensed house code is carried
  (`docs/adr/0001-server-authoritative-calculation.md`).
- Signs carry an element (Fire, Earth, Air, Water), a modality (Cardinal,
  Fixed, Mutable) and a traditional or modern ruler (`SIGNS` in
  `engine/atlas.ts`). Scorpio, Aquarius and Pisces list two rulers ("Pluto &
  Mars", "Uranus & Saturn", "Neptune & Jupiter").

## 4. Birth time, place and time zone

- Birthplaces come from a bundled GeoNames `cities15000` list (CC BY 4.0), with
  each place's latitude, longitude and IANA time zone (`engine/places.ts`).
- A local birth time is converted to UTC with the IANA time-zone database
  (luxon), so historical daylight saving rules apply (`engine/time.ts`).
- A local time that did not exist (clocks moved forward) is refused with an
  explanation; a local time that occurred twice (clocks moved back) must be
  resolved by choosing the earlier or later instant (`resolveBirthTime()`).
- Unknown birth time:
  - local noon is used as a date anchor (`resolution: 'noon-anchor'`);
  - no Ascendant, Midheaven or houses are calculated (`chart()`:
    `if (timeKnown)`; `houseSystem: 'none'`);
  - the Moon's sign is checked at the start and end of the local birth date;
    when it could have changed sign that day, every possible sign is listed
    and the Moon's sign is not stated (`possibleSigns`, `uncertain`;
    `report()` uses `moonUncertain` text: "Without a birth time your Moon
    could be in {signs}, so it is left out here.");
  - aspects to the Moon are left out, "because the Moon moves about 13° in a
    day" (`chartAspects()`), and an uncertain Moon is left off the chart
    wheel and the element balance (`chartBodies()` in
    `celestial-atlas/src/screens/Stars.tsx`).

## 5. Aspects and orbs

- Five aspects, with these orbs (`ASPECTS` in `engine/atlas.ts`):

  | Aspect      | Angle | Orb |
  | ----------- | ----: | --: |
  | Conjunction |    0° |  8° |
  | Sextile     |   60° |  5° |
  | Square      |   90° |  7° |
  | Trine       |  120° |  7° |
  | Opposition  |  180° |  8° |

- The angular separation is the shorter arc (0°–180°). The first aspect in the
  list whose orb contains the separation is used (`findAspects()`).
- The same orbs apply to every pair of bodies. There is no weighting of
  aspects or planets, no applying or separating distinction, and no
  prioritisation between aspects (`findAspects()`).
- Each aspect is described with one sentence for its kind (for example the
  square: "create friction that pushes you to grow. Tension here becomes
  drive."), whatever planets are involved (`ASPECTS[].text`).
- Bodies used for aspects: on the free plan, the Sun and Moon; with Atlas+,
  the Sun, Moon and the eight planets (`chartBodies()` in `Stars.tsx`). The
  Ascendant is not aspected.

## 6. Chart interpretation (Stars › Birth chart)

- Each placement is described by combining the planet's pre-written meaning
  (`PLANETS[].governs`, `practical`) with the sign's pre-written description
  (`SIGNS[]`).
- Element and modality balance: a count of the displayed bodies (and the
  Ascendant when known) by element and modality, with a note on the dominant
  element (`Stars.tsx`, `bal()`, `elementNotes`).
- There is no weighting system. Each placement and each aspect is shown and
  described separately; the app does not resolve tensions between them.

## 7. The Atlas report (Today, Atlas+)

- Seven sections built from fixed combinations, each listing the evidence it
  uses (`report()` in `engine/atlas.ts`):
  1. Core: Sun sign and Life Path.
  2. Emotional: Moon sign and Soul Urge (or the uncertain-Moon text).
  3. How others see you: Ascendant (when the time is known) and Personality
     number.
  4. Love: Venus sign, Sun sign and Life Path.
  5. Work and money: Sun sign, Life Path and Saturn sign.
  6. This year: Personal Year, planets now in the Sun sign, and the current
     Moon phase.
  7. Growth: Life Path challenge and the Sun sign's "shadow".
- Three tarot cards, drawn with a seed made from the name and the date
  (`seed = name|date|report`), so the report gives the same cards all day.
- The report is how astrology and numerology meet in the app: sections pair
  an astrological placement with a number by fixed rule. There is no rule
  that compares or reconciles them.

## 8. Sun-sign horoscopes (Today and Stars)

- Daily, weekly and monthly horoscopes are written for the twelve Sun signs,
  not for an individual chart (`horoscope()` in `engine/atlas.ts`).
- Sentences are chosen from pre-written lists by a seeded pseudo-random
  generator (`rng()`), keyed by sign, period and date, so everyone with the
  same Sun sign sees the same horoscope that day.
- The daily horoscope adds one sentence on the current Moon sign, chosen by
  how its element relates to the Sun sign's element (same, supportive or
  tense: `elemRel()`; Fire–Air and Earth–Water count as supportive).
- The "ratings" (Love, Work, Energy, 2 to 5) and the "Star Number" are also
  chosen by the seeded generator (`rate()`, `starNumber`). They are not calculated
  from the sky.

## 9. The current sky

- Moon phase is calculated from the Sun–Moon elongation and shown as one of
  eight phases; illumination is (1 − cos elongation) / 2 (`sky()`).
- Retrograde planets each have a pre-written note (`RETRO`).
- Planets currently in the reader's Sun sign are named on Stars and in the
  report (`inSun`).

## 10. Numerology

- Method: Pythagorean letter values, a = 1 to i = 9, then repeating
  (`letterVal()`: `index % 9 + 1`). Records state `method: 'pythagorean'`.
- Names are lower-cased, accents removed, and only the letters a–z kept
  (`clean()`); letters outside a–z are dropped.
- Vowels are a, e, i, o, u; y is always a consonant (`isVowel()`).
- Reduction: digits are summed until one digit remains, except that 11, 22
  and 33 are kept as master numbers (`reduce()`; records state
  `masterNumbers: [11, 22, 33]`).
- Numbers:
  - Life Path: month, day and year are each reduced (masters kept), added and
    reduced again (`lifePathOf()`).
  - Expression: every letter of the full birth name. Soul Urge: the vowels.
    Personality: the consonants. Birthday: the day of the month.
  - Personal Year: month + day + the current calendar year, each reduced and
    summed, reduced with no master numbers. Personal Month adds the current
    month; Personal Day adds the day of the month (`numbersCore()`).
- Lucky numbers (Today and Numbers): six different numbers from 1 to 49 for
  one person and one day, made from the numbers above and the day of the month
  by a fixed rule (`luckyNumbers()` in `engine/lucky.ts`). The Star Number
  on a horoscope is separate: 1 to 9, seeded by sign and period.
- Compatibility between Life Path numbers uses a fixed table
  (`numCompatKind()`); sign compatibility uses fixed scores by element
  relation (`signCompat()`).

## 11. Tarot

- Card of the day (Today): one card from the selected deck, drawn with a seed
  made from the name and the date, so it stays the same all day; reversed
  with probability 0.35 (`drawCards()`; seed `name|date|cod`).
- Spreads (Tarot): cards drawn at random without replacement
  (`drawSpread()` with `Math.random`), each reversed with probability 0.5.
- Free plan: one spread and one deck; Atlas+ unlocks the rest
  (`Tarot.tsx`, `deckLocked`, `spreadLocked`).
- Combined reading: built from templates that describe the spread's shape
  (share of Major Arcana, suit balance, repeated numbers, court cards), a
  story across positions, and the elemental relation between key positions
  (`engine/tarotSynthesis.ts`).

## 12. Records and evidence

- Every calculation produces a record stating the calculation version
  (`celestial-atlas-android-v1`), engine and version, zodiac, frame, house
  system, node type, place source and ID, coordinates, time zone, local date
  and time, UTC, UTC offset and how the time was resolved
  (`BirthChartRecord`, `chart()`).
- Records and evidence entries get IDs derived from their content, so the
  same input gives the same ID (`contentId()`, `sealRecord()` in
  `engine/records.ts`). The hash is a non-cryptographic 106-bit identifier
  (cyrb53, two seeds).
- Each report section carries the evidence entries behind it
  (`ReportSection.evidenceIds`).
- Readers can see the records: a "How this was calculated" panel
  (`CalcDetails` in `celestial-atlas/src/ui/components.tsx`) shows every
  field of the chart record on Stars and in Settings, the numerology record
  on Numbers, the sky record on Stars, and on the report every record plus
  each evidence entry with its value (`screens/Report.tsx`).

## 13. Not in the app (do not describe as features)

- Lunar nodes, house systems other than equal, sidereal zodiac, Chaldean
  numerology, transits to the natal chart, progressions, solar returns,
  dignities, dispositors, minor aspects, aspect or planet weighting.
- Generated (language-model) text of any kind.
