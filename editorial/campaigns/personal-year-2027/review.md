# Personal Year 2027 pages: editorial review

Every page below is built at its address as a draft: `noindex`, a draft notice
at the top, no sitemap entry, and no links to it from published pages.
`{Unverified}` marks are highlighted on the draft pages. To publish a page,
the owner approves its text, each mark on it is resolved (confirmed from a
source that has been read, or the sentence is removed or qualified), its
`status` becomes `published`, and its date goes into `published` in
`celestial-atlas/src/campaigns/personalYear.ts`. A test fails if a published
page still holds a mark.

Publish the hub (`/numerology`) with or before the landing page, and the
landing page with or before the other pages: each page's breadcrumbs point to
them.

## Pages

| Page                               | File                             | Words | Status           | Marks |
| ---------------------------------- | -------------------------------- | ----: | ---------------- | ----: |
| `/numerology`                      | `numerology.md`                  |   213 | drafted          |     0 |
| `/numerology/2027`                 | `landing.md`                     | 1,131 | drafted          |     3 |
| `/numerology/2027/personal-year-1` | `personal-year-1.md`             | 1,700 | drafted          |     1 |
| `/numerology/2027/personal-year-2` | `personal-year-2.md`             | 1,681 | drafted          |     1 |
| `/numerology/2027/personal-year-3` | `personal-year-3.md`             | 1,717 | drafted          |     0 |
| `/numerology/2027/personal-year-4` | `personal-year-4.md`             | 1,898 | drafted          |     2 |
| `/numerology/2027/personal-year-5` | `personal-year-5.md`             | 1,837 | drafted          |     1 |
| `/numerology/2027/personal-year-6` | `personal-year-6.md`             | 1,877 | drafted          |     2 |
| `/numerology/2027/personal-year-7` | `personal-year-7.md`             | 1,702 | drafted          |     1 |
| `/numerology/2027/personal-year-8` | `personal-year-8.md`             | 1,708 | drafted          |     1 |
| `/numerology/2027/personal-year-9` | `personal-year-9.md`             | 1,700 | drafted          |     0 |
| `/numerology/2027/monthly-guide`   | `monthly-guide.md`               |   837 | drafted          |     0 |
| `/numerology/2027/reflection`      | `reflection.md`                  |   812 | drafted          |     0 |
| `/personal-year-calculator`        | text in `personal-year-pages.ts` |       | built in Stage 1 |     0 |

Word counts are the page body, headings included.

## The marks

Four different claims are marked. None has been checked against a
source.

1. **"11/2".** Some numerologists keep the 11 visible and write 2027 as an
   "11/2" year. Landing page, and pages 2, 4, 6 and 7. To confirm: a
   published numerology reference that writes years this way. Without one,
   remove the sentence; the pages still explain that 2 + 0 + 2 + 7 = 11 and
   that Celestial Atlas reduces it to 2.
2. **Birthday start.** Some practitioners start the Personal Year on the
   birthday rather than January 1. Landing page FAQ, and pages 1, 4, 5 and 8.
   To confirm: a published reference describing that convention. Without one,
   remove the sentence.
3. **Other traditions differ.** The landing page's method section says other
   traditions handle the steps differently. Same treatment.
4. **The 6 and beauty.** Page 6, "Work and creative expression": the 6 is
   often associated with beauty and comfort in everyday surroundings. This
   goes beyond the app's own wording for the 6 (home, responsibility, care).
   Confirm from a source or delete.

## Points for the owner's reading

- Each Personal Year page was written as a separate piece, from the app's own
  wording for the number (Personal Year line, share card title, themes and
  line). A test checks that no sentence of 12 words or more repeats across
  the nine pages.
- Page 8 handles money and work as subjects for reflection only, and says
  that it gives no financial, career or legal guidance.
- Pages 1, 2, 3 and 9 have three questions each; pages 4 to 8 have four.
- The landing page FAQ answers "Is my Personal Year a prediction?" with
  "No.", followed by the reason.
- The reflection page says nothing about saving to the app's journal, since
  that feature is Stage 3 and not yet approved.
- Translations: the pages are English only, as approved in Stage 0.
