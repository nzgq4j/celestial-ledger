# Personal Year 2027 pages: writing brief

This brief governs the text of the 2027 Personal Year campaign pages on
celestialatlas.app. Each page is one Markdown file in this folder. The site
build (`celestial-atlas/personal-year-pages.ts`) turns each file into a static
page. Pages are built as drafts (`noindex`, unlinked) until the owner approves
the text and marks them published in `celestial-atlas/src/campaigns/personalYear.ts`.

## File format

```markdown
---
status: drafted
title: "Personal Year 7 in 2027: Meaning and Themes | Celestial Atlas"
description: "Explore Personal Year 7 in 2027, including its themes of reflection, learning, relationships, personal growth and monthly numerology cycles."
heading: "Personal Year 7 in 2027: Reflection and Discovery"
lead: "One or two sentences under the heading, 30 to 55 words."
---

## What Personal Year 7 means in 2027

Paragraphs...

{{calculator}}

## Frequently asked questions

### Is a Personal Year 7 a quiet year?

Answer paragraphs...
```

- The header block is YAML between two `---` lines. Values in double quotes.
  `title` is at most 65 characters, `description` 120 to 160 characters, and
  each is unique across the folder.
- Body: Markdown subset only. `##` and `###` headings (the heading in the
  header block is the page's only h1), paragraphs, `-` and `1.` lists, `>`
  quotations, pipe tables, `**bold**`, `*italic*` and `[links](/path)`. No raw
  HTML.
- Placeholders, each alone on its own line, are replaced by live page parts:
  - `{{calculator}}`: the Personal Year calculator.
  - `{{months}}`: on a Personal Year page, the twelve Personal Months of 2027
    for that number, as a list with the app's one-line text for each month.
  - `{{cycle}}`: on a Personal Year page, links to the previous and next
    number and the full set of nine.
  - `{{years}}`: on the landing page, the nine Personal Years as linked cards.
  - `{{month-table}}`: on the monthly guide, the table of Personal Months for
    each Personal Year in 2027.
  - `{{worksheet}}`: on the reflection page, the printable worksheet.
- Questions under `## Frequently asked questions` are written as `###`
  headings followed by the answer. They are shown on the page and become the
  page's FAQ structured data, so each answer must stand on its own.
- Links to other campaign pages use site paths: `/numerology/2027`,
  `/numerology/2027/personal-year-1` to `-9`, `/numerology/2027/monthly-guide`,
  `/numerology/2027/reflection`, `/personal-year-calculator`. The build drops a
  link whose target is not published yet when the page holding it is
  published, so link freely.

## Facts (from the code; do not contradict them)

- Celestial Atlas calculates the Personal Year from the **birth month and day
  and the calendar year**. Month, day and year are each reduced to one digit
  by adding digits, the three are added, and the total is reduced to one
  digit. Source: `celestial-atlas/src/engine/cycles.ts`.
- **Annual numbers are always 1 to 9.** Celestial Atlas keeps 11, 22 and 33 as
  master numbers only for the Life Path and the name numbers, never for the
  Personal Year, Month or Day. So there is no Personal Year 11 or 22 in
  Celestial Atlas.
- **The 2027 Universal Year:** 2 + 0 + 2 + 7 = 11, reduced to 2. Celestial
  Atlas uses 2. Some numerologists keep 11 visible and write the year as
  "11/2"; you may say that, marked `{Unverified}` (no source has been read
  for it).
- **The Personal Year follows the calendar year**, January 1 to December 31.
  Some practitioners start it on the birthday instead; you may mention that,
  marked `{Unverified}`.
- **Personal Month** = Personal Year + calendar month number (1 to 12),
  reduced to one digit. **Personal Day** = Personal Month + day of the month,
  reduced. Both are in the app (Today, Numbers, Energy Calendar).
- The calculator asks only for birth month and day. Nothing is saved or sent.
  Once a birth date is added, the app's Numbers screen shows the Personal
  Year, Month and Day, and Today shows the Personal Day. No account is needed
  for either. The Energy Calendar shows month and year views for
  Atlas+ members.
- The nine-year cycle: each calendar year the Personal Year goes up by one,
  and after 9 it returns to 1.
- Per-number data for 2027 (verified by running the engine):

  - PY 1: months Jan 2, Feb 3, Mar 4, Apr 5, May 6, Jun 7, Jul 8, Aug 9, Sep 1, Oct 2, Nov 3, Dec 4. 2026 was 9, 2028 is 2. Example: March 5 -> month 3->3, day 5->5, year 2027 -> 2+0+2+7=11 -> 2; total 10 -> 1
  - PY 2: months Jan 3, Feb 4, Mar 5, Apr 6, May 7, Jun 8, Jul 9, Aug 1, Sep 2, Oct 3, Nov 4, Dec 5. 2026 was 1, 2028 is 3. Example: April 14 -> month 4->4, day 14->5, year 2027 -> 2+0+2+7=11 -> 2; total 11 -> 2
  - PY 3: months Jan 4, Feb 5, Mar 6, Apr 7, May 8, Jun 9, Jul 1, Aug 2, Sep 3, Oct 4, Nov 5, Dec 6. 2026 was 2, 2028 is 4. Example: September 1 -> month 9->9, day 1->1, year 2027 -> 2+0+2+7=11 -> 2; total 12 -> 3
  - PY 4: months Jan 5, Feb 6, Mar 7, Apr 8, May 9, Jun 1, Jul 2, Aug 3, Sep 4, Oct 5, Nov 6, Dec 7. 2026 was 3, 2028 is 5. Example: May 6 -> month 5->5, day 6->6, year 2027 -> 2+0+2+7=11 -> 2; total 13 -> 4
  - PY 5: months Jan 6, Feb 7, Mar 8, Apr 9, May 1, Jun 2, Jul 3, Aug 4, Sep 5, Oct 6, Nov 7, Dec 8. 2026 was 4, 2028 is 6. Example: July 14 -> month 7->7, day 14->5, year 2027 -> 2+0+2+7=11 -> 2; total 14 -> 5
  - PY 6: months Jan 7, Feb 8, Mar 9, Apr 1, May 2, Jun 3, Jul 4, Aug 5, Sep 6, Oct 7, Nov 8, Dec 9. 2026 was 5, 2028 is 7. Example: November 29 -> month 11->2, day 29->2, year 2027 -> 2+0+2+7=11 -> 2; total 6 -> 6
  - PY 7: months Jan 8, Feb 9, Mar 1, Apr 2, May 3, Jun 4, Jul 5, Aug 6, Sep 7, Oct 8, Nov 9, Dec 1. 2026 was 6, 2028 is 8. Example: June 8 -> month 6->6, day 8->8, year 2027 -> 2+0+2+7=11 -> 2; total 16 -> 7
  - PY 8: months Jan 9, Feb 1, Mar 2, Apr 3, May 4, Jun 5, Jul 6, Aug 7, Sep 8, Oct 9, Nov 1, Dec 2. 2026 was 7, 2028 is 9. Example: December 3 -> month 12->3, day 3->3, year 2027 -> 2+0+2+7=11 -> 2; total 8 -> 8
  - PY 9: months Jan 1, Feb 2, Mar 3, Apr 4, May 5, Jun 6, Jul 7, Aug 8, Sep 9, Oct 1, Nov 2, Dec 3. 2026 was 8, 2028 is 1. Example: January 24 -> month 1->1, day 24->6, year 2027 -> 2+0+2+7=11 -> 2; total 9 -> 9

## The app's existing wording (reconcile with it)

Personal Year lines (app, all four languages):

1. A year associated with beginnings. It can be a good time to start what you have been planning and to notice which direction feels like your own.
2. A year associated with patience and partnership. Relationships and shared work may ask for more attention, and some things may take longer to develop.
3. A year associated with expression. Invitations, conversations and creative work can be good places to put your attention.
4. A year associated with building. Routines, plans and steady effort may feel especially worthwhile, and foundations laid now can support what comes later.
5. A year associated with change. New places, people or routines may come into view, and staying flexible can help you meet them.
6. A year associated with home and responsibility. Family, commitments and the care you give and receive may take a more central place.
7. A year associated with reflection. Study, rest and rethinking can be rewarding, and there may be value in letting decisions take their time.
8. A year associated with ambition and resources. Work, money and your sense of your own worth may be themes worth considering.
9. A year associated with completion. Finishing, releasing and clearing out can make room for the new cycle that begins next year.

Share card title, themes and line per number:

| #   | Card title              | Themes                                 | Line                                               |
| --- | ----------------------- | -------------------------------------- | -------------------------------------------------- |
| 1   | New Beginnings          | Initiative, Independence, Direction    | A year to begin in your own direction.             |
| 2   | Connection & Patience   | Cooperation, Patience, Sensitivity     | A year to let things grow together.                |
| 3   | Expression & Joy        | Creativity, Communication, Enjoyment   | A year to share what you make.                     |
| 4   | Steady Foundations      | Structure, Discipline, Stability       | A year to build what will hold.                    |
| 5   | Change & Discovery      | Exploration, Adaptability, Freedom     | A year to meet the unfamiliar with curiosity.      |
| 6   | Care & Responsibility   | Relationships, Home, Care              | A year to tend what matters to you.                |
| 7   | Reflection & Discovery  | Introspection, Learning, Understanding | A year to make room for deeper questions.          |
| 8   | Achievement & Resources | Leadership, Resources, Accountability  | A year to consider what you are building, and why. |
| 9   | Completion & Release    | Release, Integration, Renewal          | A year to close one cycle with care.               |

Personal Month lines: 1 beginnings; 2 patience and partnership; 3 expression;
4 structure; 5 change; 6 home and care; 7 reflection; 8 ambition (work, money
and decisions); 9 completion.

## Voice and rules

The controlling guide is `docs/editorial/methodology-article-writing-guide.md`
(read sections 4, 7 and 9). In short:

- Natural, professional **American English**. Address the reader as "you",
  respectfully. Thoughtful, specific, calm. Sentence-case headings.
- Numerology is a **symbolic tradition offered for reflection**. Say "is
  traditionally associated with", "may", "can", "might", "you could".
  Never predict: no "you will", "this year brings", "expect", "destined",
  "fate", "guaranteed", "the universe".
- **No em dashes or en dashes** anywhere. Use commas, colons, parentheses or
  separate sentences.
- **No corrective-negation constructions** ("this isn't about X, it's about
  Y", "not X but Y", "less X than Y" used to set up a preferred framing).
  State the point directly.
- Never use the word "paradox" or the idea of it (no "seemingly
  contradictory", "both at once" framed as a puzzle).
- Avoid filler and stock phrasing: delve, tapestry, landscape, realm, unlock,
  harness, journey, embark, navigate (figurative), transformative, powerful,
  energy/vibration as a force, "in today's fast-paced world", "it's important
  to note".
- Avoid repetitive structure across sections and across pages. No formulaic
  three-item lists in every paragraph. Vary sentence length (5 to 35 words).
- **No advice** that is medical, psychological, legal or financial. On money
  and work, speak of attention, priorities and questions to consider, never
  of investing, spending, debt, diagnoses or therapy. No mention of
  substances, addiction or recovery.
- No fear: challenges are framed as things worth considering, never as
  dangers or warnings.
- No invented anecdotes, statistics, testimonials, studies, credentials or
  history. Any claim about the history or the conventions of numerology
  beyond the facts above is marked `{Unverified}` right after the claim. Keep
  such claims rare.
- Each page is a distinct piece of writing. Do not reuse paragraphs or
  sentence frames across numbers.

## Personal Year page structure

Path `/numerology/2027/personal-year-N`, file `personal-year-N.md`.

- `title`: "Personal Year N in 2027: Meaning and Themes | Celestial Atlas"
- `description`: unique, 120 to 160 characters, names the number, 2027 and
  two or three of its themes.
- `heading`: "Personal Year N in 2027: " plus the card title with "&"
  written as "and" (for example "Reflection and Discovery").
- Sections (`##`, in this order, sentence case, adapting the wording
  naturally):
  1. What Personal Year N means in 2027
  2. The central themes of your year
  3. How the 2027 Universal Year relates to Personal Year N (the Universal
     Year is 2: cooperation, patience, partnership; relate it to N honestly)
  4. Relationships and personal connections
  5. Work and creative expression
  6. Personal growth and reflection
  7. Challenges worth considering
  8. Your Personal Months in 2027: a short introduction, then `{{months}}`
     on its own line, then one or two paragraphs on the shape of this
     number's year (which months echo which themes, using the data above)
  9. Moving from Personal Year N−1 (the 2026 number; for 1 it is 9)
  10. Preparing for Personal Year N+1 in 2028 (for 9 it is 1)
  11. Questions for your journal: five to seven questions as a list, specific
      to the number
  12. How to calculate your Personal Year: the method in brief with the
      worked example for this number from the data above, then
      `{{calculator}}` on its own line
  13. Frequently asked questions: three or four `###` questions specific to
      this number, each answered in 40 to 90 words
- After section 13, put `{{cycle}}` on its own line.
- Length: 1,300 to 1,800 words of prose, without padding.
- Link at least once to `/numerology/2027` (the landing page), to
  `/numerology/2027/monthly-guide` and to `/numerology/2027/reflection`, and
  to the neighboring numbers' pages in sections 9 and 10.
