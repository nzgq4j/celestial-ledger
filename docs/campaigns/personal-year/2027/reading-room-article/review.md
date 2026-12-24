# Review: How Celestial Atlas Calculates Your 2027 Personal Year

Status: `drafted`. Not in `editorial/articles/`, so the build does not publish
it. On approval: the owner assigns an id, the package moves to
`editorial/articles/<id>-<slug>/` with `status: published` and a publication
date, and the Medium copy follows the Reading Room's Medium workflow.

## Owner decisions needed

1. Approve the text, or ask for changes.
2. Assign the article id. CA-024 in the roadmap is a planned evergreen
   explainer on Personal Years; this article is specific to 2027, so it is
   treated as a separate campaign article unless the owner decides otherwise.
3. Confirm the pillar ("Time, cycles and change").
4. Confirm the image: the campaign link preview is proposed in place of a
   commissioned feature image.
5. The internal links (calculator, 2027 guide, monthly guide, reflection
   worksheet) must point at published pages before the article is published.

## Publication checklist (methodology article writing guide, section 15)

| Check                                          | Result                                                                                        |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Opening establishes a methodological question  | Yes: many birthdays share one number, so what does the number describe?                       |
| Consistent first-person perspective            | Yes, used for methodological decisions only                                                   |
| Terms defined                                  | Personal Year, reduction, Universal Year, master number, Personal Month and Day               |
| Calculations distinguished from interpretation | Yes: the arithmetic sections, then "From number to meaning"                                   |
| Application claims match the implementation    | Yes: every claim is in `sources.md` with its file reference                                   |
| Historical and scientific claims cited         | None made (owner decision 2026-12-24: no claims about numerology history or other traditions) |
| Worked example                                 | July 28, calculated with the production code; labelled a sample birthday                      |
| Contradictory influences considered            | A theme that does not fit is discussed as information                                         |
| Uncertainty and limits explained               | "What the number can and cannot tell you"                                                     |
| AI role disclosed                              | No language model writes or changes any reading                                               |
| Agency preserved                               | Yes; conditional language throughout                                                          |
| Brand references proportionate                 | Celestial Atlas named as the context; one closing section on the tools                        |
| No unresolved factual assertions               | No `{Unverified}` marks remain                                                                |
| Citations are consulted sources                | Only repository files                                                                         |

## Notes

- Length is about 1,330 words, under the guide's 2,500 to 3,000 for the long
  methodology essay. This is a focused campaign article; extending it would
  mean adding material the evidence register cannot support.
- The text uses no em or en dashes and none of the writing brief's banned
  words (checked by `tools/check-copy.mjs`).
- The opening's statement that 39 dates share Personal Year 1 in 2027 was
  computed over every valid month and day, including February 29.
