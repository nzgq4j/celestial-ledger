# CA-001 review

Status: drafted, awaiting owner review. Not published. Drafted 2026-12-16 from
`docs/editorial/methodology-facts.md` (the code as of main after PR 111).

## Decisions for the owner

1. **Author.** `author.name` and `author.url` are empty. The article is
   written in the first person as the person who builds Celestial Atlas. Give
   the byline and, if wanted, a profile link.
2. **AI-assisted drafting.** Claude drafted this text from the repository and
   the sources listed. The first-person voice is yours once you approve it.
   Decide whether the article carries a note on how it was drafted. The
   article states that no language model writes the app's readings, which is
   true of the app; it says nothing about how the article was written.
3. **Sun-sign horoscopes.** The article states plainly that the daily, weekly
   and monthly horoscopes are written per Sun sign, selected from prepared
   sentences by a seeded method, identical for everyone with that sign each
   day, and that their ratings and lucky numbers are not calculated from the
   sky. This is what the code does (`horoscope()` in `engine/atlas.ts`).
   Confirm you want this disclosed as written.
4. **No weighting or reconciliation.** The article says the app does not
   weigh or reconcile placements. That is true of the code. The writing guide
   assumes an interpretive synthesis; the thesis was adapted to the verified
   method, as the guide allows.
5. **Origin of the reading text.** The sources used when the sign, planet,
   aspect and number descriptions were written are not recorded. One
   `{Unverified}` mark asks for this. Either tell me the sources, or the
   sentence will say the descriptions are Celestial Atlas's own wording of
   common modern conventions.
6. **Engine decision wording.** The article says you approved Astronomy
   Engine and equal houses in August 2026, as the ADR records
   (`docs/adr/0001-server-authoritative-calculation.md`, approval dated
   2026-08-02). Confirm the first-person framing.

## Unresolved marks in `article.md`

Each needs a source that has been read, or the claim is removed or qualified:

- Ptolemy's dates.
- Printed ephemerides and their use by astrologers.
- The March equinox as 0° of the tropical zodiac.
- Sidereal astrology.
- Unequal house systems.
- Traditional associations of Mercury, Virgo and Neptune.
- Pythagorean and Chaldean numerology.
- Origin of the app's reading text (decision 5).

## Writing guide checklist (section 15)

| Check                                                                                                    | Result                                                                                |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Opening establishes a methodological question                                                            | Pass                                                                                  |
| Consistent first-person perspective                                                                      | Pass                                                                                  |
| Technical terms defined (ephemeris, ecliptic longitude, Ascendant, Midheaven, aspect, orb, equal houses) | Pass                                                                                  |
| Calculations distinguished from interpretation                                                           | Pass                                                                                  |
| App claims match the implementation                                                                      | Pass, against `methodology-facts.md`                                                  |
| Historical and scientific claims cited                                                                   | Open: see the marks above                                                             |
| Worked example                                                                                           | Pass: hypothetical Mercury–Neptune square and a hypothetical Life Path, both labelled |
| Contradictory influences considered                                                                      | Pass                                                                                  |
| Uncertainty and limits explained                                                                         | Pass                                                                                  |
| AI role disclosed                                                                                        | Pass for the app; decision 2 for the article                                          |
| Preserves agency                                                                                         | Pass                                                                                  |
| Brand proportionate                                                                                      | Pass: one app link, in the conclusion                                                 |
| Natural prose, no em dashes or listed filler words                                                       | Pass: no em dashes; none of the guide's listed words                                  |
| Conclusion advances understanding                                                                        | Pass                                                                                  |
| No unresolved assertions presented as fact                                                               | Open: the marks above                                                                 |
| Citations are consulted sources                                                                          | Pass: see `sources.md`                                                                |
| Format ready for publication                                                                             | Open: author, image and marks                                                         |

Length: 2,923 words without the reference list and marks (target
2,500–3,000).

## Roadmap prepublication items still open

- Feature image: not produced (`feature-image-brief.md`).
- Keyword research: the search phrases are hypotheses
  (`keyword_validation_status: pending`).
- Publication date, canonical and Medium URLs: set at publication.
- Translations into Spanish, French and German: after the English text is
  approved, each reviewed before publication.
