# Celestial Atlas: notes for Claude

@AGENTS.md

Before starting work, read the session records in `docs/sessions/`, newest
first. They hold the decisions, live production settings, working agreements
with the owner and open items from earlier Claude sessions. Start with
`docs/sessions/2026-11-24-celestialatlas-build.md`.

When a session makes decisions or production changes that the next session
needs, add or update a record in `docs/sessions/`. Leave out secrets and
personal details.

## Reading Room

The Reading Room is the home for Celestial Atlas's long-form articles about
how readings are made. Articles go on celestialatlas.app first, and on Medium
second.

### Editorial instructions

Every Reading Room article follows the methodology article writing guide.
That guide is the controlling editorial brief for audience, voice, structure,
style, citations, AI disclosure and the publication checklist:

@docs/editorial/methodology-article-writing-guide.md

These rules apply alongside the guide:

- Treat the code and the docs in this repository as the authority for
  every claim about the app: `docs/architecture/`, `docs/adr/`,
  `docs/daily-reading/`, `docs/weekly-reading/`, `docs/tarot/` and the
  calculation and reading code. Mark anything not yet confirmed
  `{Unverified}` in drafts, and note what would confirm it. Publish only
  after each mark is resolved or the claim is qualified.
- The product rules in `AGENTS.md` also govern articles. Astrology is
  presented as symbolic reflection, never as prediction. Recovery themes
  follow the recovery language rules.
- Cite only sources that have been opened and read. Never invent
  citations, credentials, personal anecdotes or features.
- Article prose uses no em dashes, as the guide requires.

### Build plan

1. **Editorial foundation (done in this change).** Keep the guide in
   `docs/editorial/` and load it through this file.
2. **Methodology research note.** Write `docs/editorial/methodology-facts.md`,
   a list of confirmed facts taken from the code. It covers the calculation
   engine and its data version, zodiac, house system, node type, aspects and
   orbs, how unknown birth times are handled, numerology reductions, tarot
   draws, and what the language model does and does not do. Give each fact a
   file reference. Articles cite this note, so a claim can be traced to the
   code it describes.
3. **First article draft.** "The Anatomy of a Reading" (working title from
   the guide), drafted from the research note. Unconfirmed claims are marked
   `{Unverified}`. Use a clearly labelled hypothetical worked example, unless
   the chart was calculated with the production engine. Add a reference list
   of the sources actually read.
4. **Owner review.** Run the guide's publication checklist, resolve every
   `{Unverified}` mark, and get the owner's approval of the text.
5. **Reading Room on the website.** Article pages on celestialatlas.app:
   - an index page and one page per article, rendered from Markdown in the
     repository;
   - a title, description, canonical address and share image for each page;
   - entries in the sitemap;
   - the site's security headers and accessibility checks;
   - no birth data and no reading content from members.

   The route name, navigation placement and languages are the owner's
   decisions. Settle them before this step.

6. **Medium.** Republish each article on Medium after it is live on the
   site, with its canonical link pointing to the celestialatlas.app page.
7. **Later articles.** Each one explores a single part of the methodology,
   using the same guide, research note and checklist.

Record decisions and progress in the session record as steps complete.
