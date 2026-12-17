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
second. They are free content: on the website at `/reading-room` and in the
app under More › Reading Room, with no account needed to read an article.

The editorial roadmap and publication standards (`editorial/roadmap.md`) are
the production backlog and specification: the article list CA-001 to CA-050,
the ten pillars (the Reading Room's categories), the article package format,
SEO metadata, images, internal linking, the Medium workflow and the
checklists. `editorial/README.md` explains how a package becomes a page and
which rules the build enforces. The owner provides the list of articles to
produce; write only those.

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
   code it describes. (Done 2026-12-16.)
3. **First article draft.** "The Anatomy of a Reading" (working title from
   the guide), drafted from the research note. Unconfirmed claims are marked
   `{Unverified}`. Use a clearly labelled hypothetical worked example, unless
   the chart was calculated with the production engine. Add a reference list
   of the sources actually read. (Drafted 2026-12-16 in
   `editorial/articles/ca-001-how-astrology-readings-work/`, status
   `drafted`; open items in its `review.md`.)
4. **Owner review.** Run the guide's publication checklist, resolve every
   `{Unverified}` mark, and get the owner's approval of the text. (Done: CA-001
   published 2026-12-17.)
5. **Reading Room on the website and in the app (built; see
   `editorial/README.md`).** Packages in `editorial/articles/` with
   `status: published` and a publication date are built into:
   - `/reading-room`: the index, grouped by pillar, with search, category and
     tag filters;
   - `/reading-room/<slug>`: one page per article, with canonical address,
     Open Graph and social card, BlogPosting JSON-LD, tags, contents list,
     inline links to other published articles, related reading and the CTA;
   - sitemap entries, the site's security headers and accessibility checks;
   - `/reading-room/articles.json` and `/reading-room/<slug>.json`, which the app
     reads, so a new article reaches the app with a website deploy.

   Owner decisions: the section sits second in the app's More menu (the tab
   formerly labelled Account); every article is on the site and also on
   Medium; all articles are free; the route stays `/reading-room`; the
   website's header and footer link to it; every article is published in
   all four app languages (English, Spanish, French, German). English is the
   source text, written to the guide and approved by the owner first; each
   translation is reviewed before it is published. Not built yet: the
   translated article pages and the app's choice of language. Proposed
   addresses: `/es/reading-room/<slug>` (and `/fr/`, `/de/`) with the same
   slug in every language and `hreflang` links between versions; English
   keeps the unprefixed address. Until translations exist, the app's Reading
   Room says the articles are in English.

6. **Medium.** Republish each article on Medium after it is live on the
   site, with its canonical link pointing to the celestialatlas.app page.
7. **Later articles.** Each one explores a single part of the methodology,
   using the same guide, research note and checklist.

Record decisions and progress in the session record as steps complete.
