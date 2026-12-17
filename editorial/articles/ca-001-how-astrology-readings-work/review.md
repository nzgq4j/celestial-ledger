# CA-001 review

Status: published 2026-12-17 on the owner's instruction ("PUBLISH THE ARTICLE no AI note"). Previously drafted, awaiting owner review. Drafted 2026-12-16 from
`docs/editorial/methodology-facts.md` (the code as of main after PR 111).

## Withdrawn, 2026-12-17

The owner removed this article from the site and replaced it with CA-051 "Beyond Your Sun Sign: Three Pillars of Your Birth Chart". `status` is `withdrawn`, so the build no longer publishes it, and its address redirects to `/reading-room/sun-moon-rising-signs`. The package stays here as the record.

## Rewrite, 2026-12-17

The owner found the published text pedantic and asked for a full rewrite. The new text keeps every claim about the app and the worked example, drops library, file and data-source detail that did not help the reader, and cuts the reference list to the five sources still cited. It is 2,439 words, slightly under the guide's 2,500 to 3,000 word target. `publication.date_modified` is set to 2026-12-17. No `{Unverified}` marks and no em dashes.

## Line edit, 2026-12-17

The owner found the plain-language rewrite poorly written. A full line edit corrected grammar, logic and register: the author line is now past tense ("I developed Celestial Atlas"), colloquial phrasing and sentence fragments are removed, and section headings are more formal. Facts, worked examples and citations are unchanged. 2,579 words; no em dashes; no contractions.

## Decisions for the owner

1. **Author.** Resolved 2026-12-17: the byline is "David Daniel - Lead
   Researcher at Celestial Atlas" (`author.name`, `author.title` and
   `author.affiliation`). No profile link.
2. **AI-assisted drafting.** Resolved 2026-12-17: no note (owner decision). Claude drafted this text from the repository and
   the sources listed. The first-person voice is yours once you approve it.
   Decide whether the article carries a note on how it was drafted. The
   article states that no language model writes the app's readings, which is
   true of the app; it says nothing about how the article was written.
3. **Sun-sign horoscopes.** Resolved 2026-12-17: published as written. The article states plainly that the daily, weekly
   and monthly horoscopes are written per Sun sign, selected from prepared
   sentences by a seeded method, identical for everyone with that sign each
   day, and that their ratings and lucky numbers are not calculated from the
   sky. This is what the code does (`horoscope()` in `engine/atlas.ts`).
   Confirm you want this disclosed as written.
4. **No weighting or reconciliation.** The article says the app does not
   weigh or reconcile placements. That is true of the code. The writing guide
   assumes an interpretive synthesis; the thesis was adapted to the verified
   method, as the guide allows.
5. **Origin of the reading text.** Resolved 2026-12-17: the owner confirmed
   that David Daniel, Lead Researcher at Celestial Atlas, wrote the sign,
   planet, aspect and number descriptions. The article now says "I wrote that
   text for the app." The owner then asked for the title in the
   byline: "David Daniel - Lead Researcher at Celestial Atlas".
6. **Engine decision wording.** Resolved 2026-12-17: published as written. The article says you approved Astronomy
   Engine and equal houses in August 2026, as the ADR records
   (`docs/adr/0001-server-authoritative-calculation.md`, approval dated
   2026-08-02). Confirm the first-person framing.

## Marks in `article.md`

All eight `{Unverified}` marks were resolved on 2026-12-17. Each source was
read; see `sources.md`.

| Mark                                    | Resolution                                                                                                                                                                          |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ptolemy's dates                         | Cited MacTutor (O'Connor & Robertson, 1999): recorded observations at Alexandria, AD 127 to 141.                                                                                    |
| Printed ephemerides used by astrologers | No readable source found. The historical sentence was removed; the paragraph now says the app computes its table with software.                                                     |
| March equinox as 0°                     | Cited Astronomy Engine's documentation (longitude measured from the equinox) and the Swiss Ephemeris documentation (0° Aries at the vernal point).                                  |
| Sidereal astrology                      | Cited the Swiss Ephemeris documentation (zodiac defined relative to the fixed stars; ayanamsha).                                                                                    |
| House systems                           | Cited the Swiss Ephemeris documentation (Placidus, Regiomontanus and more than a dozen other methods). "Many astrologers prefer" was dropped.                                       |
| Mercury, Virgo and Neptune associations | Cited Cafe Astrology. Wording changed to match the source: Mercury, communication and thought; Virgo, analysis and attention to detail; Neptune, inspiration, dreams and intuition. |
| Pythagorean and Chaldean numerology     | Cited Numerology.com: Chaldean uses 1 to 8 and the name a person uses now.                                                                                                          |
| Origin of the app's reading text        | Owner answer (decision 5).                                                                                                                                                          |

## Writing guide checklist (section 15)

| Check                                                                                                    | Result                                                                                |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Opening establishes a methodological question                                                            | Pass                                                                                  |
| Consistent first-person perspective                                                                      | Pass                                                                                  |
| Technical terms defined (ephemeris, ecliptic longitude, Ascendant, Midheaven, aspect, orb, equal houses) | Pass                                                                                  |
| Calculations distinguished from interpretation                                                           | Pass                                                                                  |
| App claims match the implementation                                                                      | Pass, against `methodology-facts.md`                                                  |
| Historical and scientific claims cited                                                                   | Pass: every mark resolved with a read source or removed                               |
| Worked example                                                                                           | Pass: hypothetical Mercury–Neptune square and a hypothetical Life Path, both labelled |
| Contradictory influences considered                                                                      | Pass                                                                                  |
| Uncertainty and limits explained                                                                         | Pass                                                                                  |
| AI role disclosed                                                                                        | Pass for the app; decision 2 for the article                                          |
| Preserves agency                                                                                         | Pass                                                                                  |
| Brand proportionate                                                                                      | Pass: one app link, in the conclusion                                                 |
| Natural prose, no em dashes or listed filler words                                                       | Pass: no em dashes; none of the guide's listed words                                  |
| Conclusion advances understanding                                                                        | Pass                                                                                  |
| No unresolved assertions presented as fact                                                               | Pass                                                                                  |
| Citations are consulted sources                                                                          | Pass: see `sources.md`                                                                |
| Format ready for publication                                                                             | Open: feature image and owner decisions 2, 3, 4 and 6                                 |

Length: 2,995 words without the reference list (target
2,500–3,000).

## Roadmap prepublication items still open

- Feature image: not produced (`feature-image-brief.md`).
- Keyword research: the search phrases are hypotheses
  (`keyword_validation_status: pending`).
- Publication date, canonical and Medium URLs: set at publication.
- Translations into Spanish, French and German: after the English text is
  approved, each reviewed before publication.
