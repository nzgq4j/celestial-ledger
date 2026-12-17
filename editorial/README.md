# Reading Room editorial

The Reading Room is Celestial Atlas's free long-form articles. Each article is
written once here and published in three places:

- on the website, at `https://www.celestialatlas.app/reading-room/<slug>`, which
  is the primary (canonical) address;
- in the app, under More › Reading Room;
- on Medium, republished after the website, with the canonical link pointing
  to the website address where Medium supports it (roadmap, sections 6 and 9).

## The documents that govern the articles

- `editorial/roadmap.md`: the editorial roadmap and publication standards (the
  article list CA-001 to CA-050, the ten pillars, the package format, SEO,
  images, linking, Medium and the checklists).
- `docs/editorial/methodology-article-writing-guide.md`: the writing guide
  (audience, voice, structure, style, citations and AI disclosure).
- `CLAUDE.md`, section "Reading Room": the rules for claims about the app.

## Article packages

Each article is a folder in `editorial/articles/`, named
`<id in lowercase>-<slug>`, for example `ca-001-how-astrology-readings-work`.
It holds the files listed in the roadmap, section 10:

| File                     | Used by the build | Contents                                                        |
| ------------------------ | ----------------- | --------------------------------------------------------------- |
| `metadata.yaml`          | yes               | The manifest, in the roadmap's format (example in section 10).  |
| `article.md`             | yes               | The article text, without a `# ` title (the title is metadata). |
| `images/`                | yes               | The feature image and any figures, served with the article.     |
| `sources.md`             | no                | The evidence register.                                          |
| `feature-image-brief.md` | no                | The image brief, rights and provenance.                         |
| `distribution.md`        | no                | Newsletter and social copy, discussion prompt and CTA.          |
| `review.md`              | no                | The completed checklist, open items and approval.               |

## What goes live

Only an article whose `metadata.yaml` has `status: published` and a
`publication.date_published` date goes on the website and in the app. Every
other status (planned, research in progress, drafted, review in progress,
approved, scheduled, revision required, archived) stays in the repository only.
Setting `status: published` and deploying the website publishes the article; no
app update is needed.

A published article stops the website build, with a list of what to fix, when:

- `title`, `subtitle`, `excerpt`, `slug`, `seo.title`, `seo.description`,
  `author.name` or `publication.date_published` is missing;
- `pillar` is not one of the roadmap's ten pillar names;
- `topics` does not list one to five tags;
- the slug is not lowercase words joined by hyphens, or another article uses it;
- `seo.canonical_url` is set to anything other than the website address;
- an image is not a file in the package's `images/` folder (the site serves
  images from itself only), or the feature image has no `image.alt_text`;
- `article.md` has a `# ` title, an em dash or an `{Unverified}` mark (with or
  without a note, such as `{Unverified: cite a source}`).

## Writing `article.md`

The text supports `##` to `####` headings, paragraphs, `-` and `1.` lists,
`> ` quotations, pipe tables, `---` rules, **bold**, _italic_ and `code`. A
figure is a line holding only `![alt text](images/file.webp "Caption")`. Raw
HTML is shown as text.

Links:

- another article: `[link text](CA-006)` or `[link text](CA-006#section-id)`.
  The link resolves to that article's page once it is published. Until then the
  link text appears as plain text, and the build lists the unpublished IDs, as
  the roadmap's linking rules require.
- outside sources: `https://...` links open in a new tab.
- the site: `/support`, `/m/today` and so on.
- a cross link with a popup card: `[link text](link:key)`, where `key` is defined
  in metadata.yaml under `links:`. Each entry has `kind` (`app` or `source`),
  `meta` (a short line of context, such as "Nature · 1985"), `title`, `summary`
  and `url`. App links use an app address (`/m/stars/chart`); sources use an
  `https://` address, or `#bibliography` when the source has no address to link
  to. An undefined key stops the build. Links to published articles get the same
  kind of card automatically, from the other article's title and excerpt.

On the website the card opens on hover or keyboard focus, and on a touch screen
the first tap opens it and a second tap follows the link. In the app a tap opens
the card and its button follows the link (app addresses open that screen).

Each `##` heading gets an address (`#section-id`, from its text), and articles
with three or more `##` sections show a contents list.

## Checking an article before publishing

From `celestial-atlas/`, `npm run build` builds the website pages into
`dist/reading-room/` and reports any rule above that an article breaks.

## Languages

Every article is published in English, Spanish, French and German. Write and
approve the English text first; it is the source for the translations. Each
translation is reviewed before it is published. The translated article pages
are not built yet: the proposed addresses are `/es/reading-room/<slug>`,
`/fr/reading-room/<slug>` and `/de/reading-room/<slug>`, with the same slug in
every language and `hreflang` links between the versions.

## Byline

`author.name` is the person. An optional `author.title` and
`author.affiliation` follow the name in the byline ("By David Daniel - Lead
Researcher at Celestial Atlas"); either can stand alone. Search engines receive
the title as the author's `jobTitle` and the affiliation as the author's
organisation. `author.url`, when set, links the name.
