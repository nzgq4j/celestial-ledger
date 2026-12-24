# Personal Year 2027 pages: editorial review

All fourteen pages were published on 2026-12-24 at the owner's request
("Publish the 2027 campaign pages"). Before that, every page was built at its
address as a draft: `noindex`, a draft notice at the top, no sitemap entry,
and no links to it from published pages.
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

| Page                               | File                             | Words | Status    | Marks |
| ---------------------------------- | -------------------------------- | ----: | --------- | ----: |
| `/numerology`                      | `numerology.md`                  |   213 | published |     0 |
| `/numerology/2027`                 | `landing.md`                     | 1,131 | published |     0 |
| `/numerology/2027/personal-year-1` | `personal-year-1.md`             | 1,700 | published |     0 |
| `/numerology/2027/personal-year-2` | `personal-year-2.md`             | 1,681 | published |     0 |
| `/numerology/2027/personal-year-3` | `personal-year-3.md`             | 1,717 | published |     0 |
| `/numerology/2027/personal-year-4` | `personal-year-4.md`             | 1,898 | published |     0 |
| `/numerology/2027/personal-year-5` | `personal-year-5.md`             | 1,837 | published |     0 |
| `/numerology/2027/personal-year-6` | `personal-year-6.md`             | 1,877 | published |     0 |
| `/numerology/2027/personal-year-7` | `personal-year-7.md`             | 1,702 | published |     0 |
| `/numerology/2027/personal-year-8` | `personal-year-8.md`             | 1,708 | published |     0 |
| `/numerology/2027/personal-year-9` | `personal-year-9.md`             | 1,700 | published |     0 |
| `/numerology/2027/monthly-guide`   | `monthly-guide.md`               |   837 | published |     0 |
| `/numerology/2027/reflection`      | `reflection.md`                  |   812 | published |     0 |
| `/personal-year-calculator`        | text in `personal-year-pages.ts` |       | published |     0 |

Word counts are the page body, headings included.

## The marks (resolved 2026-12-24)

The owner decided to remove every `{Unverified}` sentence. All eleven marks,
covering four claims, were removed: "11/2" years (landing page, pages 2, 4,
6 and 7), starting the Personal Year on the birthday (landing page, pages 1,
4, 5 and 8), other traditions doing the steps differently (landing page) and
the 6 and beauty (page 6). Two unmarked sentences making the same kind of
claim went too: the landing page FAQ line on other traditions and master
numbers, and a line in the calculator's working ("Some traditions keep 11
and 22 as master numbers"). Where a following sentence depended on a removed
one, it was reworded. No page now carries a mark.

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
