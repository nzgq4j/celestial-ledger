# Measurement guide: 2027 Personal Year

The method approved in Stage 0 (decision 1A) is a first-party aggregate
counter. This guide says what it records, how to read it, and what each number
can and cannot show. It also covers the other sources the campaign can use:
Google Play's reports and Stripe.

## What is recorded

`POST /api/campaign/count` adds 1 to one row of `public.campaign_event_counts`
per event. A row is a UTC day, a campaign tag and an event name, with a count.
Nothing else is sent or stored: no IP address, cookie, account, birth date,
Personal Year number, page address or `utm_` tag. The table was created in
production on 2026-12-24 (session record).

It follows that the counter cannot tell how many people did something, where
they came from, which number they had, or whether the same person did it
twice.

## Reading the counts

In the Supabase SQL editor (or with the service role):

```sql
select day, event, count
from public.campaign_event_counts
where campaign = 'personal_year_2027'
order by day, event;
```

Totals for the campaign so far:

```sql
select event, sum(count) as total
from public.campaign_event_counts
where campaign = 'personal_year_2027'
group by event
order by event;
```

The two test requests made on 2026-12-24 while the counter was being checked
were deleted on the same day with the owner's approval, so every row in the
table is a real count.

## Each event

| Event                  | Counted when                                                                                                                                               | It shows                         | It does not show                                                                                                       |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `calculator_result`    | The website calculator shows a result. This includes a result shown on load for a visitor whose birth date is saved on the device, and every recalculation | How many results were shown      | How many people used the calculator: one person trying three dates counts three times                                  |
| `share_click`          | "Share my Personal Year" is tapped on the result                                                                                                           | Interest in sharing              | A completed share. The person may close the share sheet, and the browser may not support sharing at all                |
| `download_click`       | The card download button is tapped                                                                                                                         | Download attempts                | That the file was saved or posted anywhere                                                                             |
| `copy_click`           | The copy link button is tapped                                                                                                                             | Copy attempts                    | That the link was pasted or sent                                                                                       |
| `play_click`           | The Google Play button under the result is tapped (not shown inside the Android app)                                                                       | Taps toward the Play listing     | An install. Many taps end on the listing; installs are in Play Console                                                 |
| `webapp_click`         | "Open the web app" under the result is tapped                                                                                                              | Taps toward the app on the web   | A sign-up or a return visit                                                                                            |
| `app_card_view`        | The Personal Year card is displayed in the app, at most once per app session                                                                               | How often the card was on screen | That it was read, or how many people saw it. Each app launch is a new session, so one person counts again the next day |
| `app_calendar_click`   | "Open 2027 in the Energy Calendar" is tapped on the card                                                                                                   | Use of the calendar link         | Whether the person saw the month view: without Atlas+ the calendar opens the day view on the 1st                       |
| `app_reflection_saved` | A reflection is saved to the journal from the card's sheet                                                                                                 | Saved reflections                | How many people saved one, or what they wrote. Nothing about the content is sent                                       |

## Limits that apply to every count

- **Not people.** Every number counts actions. There is no visitor or user
  count, by design.
- **No source.** The counter does not read `utm_` tags or the referring page.
  A rise on the day a post goes out suggests, at most, a connection in time.
- **UTC days.** A day runs from midnight to midnight UTC, which is the evening
  before in the Americas.
- **Can be inflated.** The route accepts only same-site requests with a valid
  event name, but anyone can script requests to it. Treat the counts as a
  guide, and look for sudden jumps that no post or change explains.
- **Can be lower than reality.** A blocked request, a closed tab or an offline
  phone sends nothing, and the person's action still works.
- **Test traffic.** Local builds and the screenshot tools do not count
  (`tools/capture.mjs` blocks the request). Manual checks on the live site do.

## Google Play

- The website's Play button sends people to the listing with an install
  referrer: `utm_source=website`, `utm_medium=calculator`,
  `utm_campaign=personal_year_2027` (`playUrl` in
  `celestial-atlas/src/campaigns/measure.ts`).
- Play Console reports store listing visits and installs. Google documents
  campaign attribution for links that carry `utm_` values in the referrer.
  Confirm in Play Console that `personal_year_2027` appears before relying on
  it; this was not checked here.
- During the promotion (December 26 to March 31), the button also adds
  `listing=personal-year-2027`, the custom store listing (see
  `store-listing.md`). Play shows the main listing until that listing is
  approved. The custom listing has its own figures in Play Console once it is
  live.
- A Play click is not an install, and an install is not an active member.

## Stripe and Google Play purchases

- Purchases carry no campaign information: neither the Stripe checkout nor the
  Play purchase records a campaign tag. A purchase cannot be traced to the
  campaign.
- Compare Atlas+ starts during the promotion (December 26 to March 31) with
  the weeks before it, and treat any difference as context, since many other
  things change over the same weeks.

## `utm_` tags on campaign links

Every link in `social.md`, `emails.md` and `videos.md` carries `utm_` tags.
Today, nothing reads them on the website: the site has no analytics, the
counter ignores them, and the page's canonical address drops the query. They
are kept so that:

- links to Google Play pass them on to Play Console;
- links stay consistent if the owner later approves a method that reads them
  (for example, decision 1C, a hosted analytics service, which needs explicit
  approval).

## A simple weekly review

1. Run the totals query and note the week's counts.
2. Note what went out that week (posts, emails, pages published).
3. Read Play Console's installs for the week and any campaign attribution.
4. Write the numbers and the context in the session record or a campaign log.
   Say "taps" and "saves", never "users" or "conversions".
