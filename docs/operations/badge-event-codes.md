# Special-event badges and codes

Special-event badges are secret badges unlocked with a code, for example at a
launch party or on an eclipse night. Members type the code in
**Account › Badges › Enter a code**. The server checks it; the app never holds
the list of codes, and members see an event only after they unlock it.

Tables (migration `20261216090000_atlas_badge_events.sql`):

| Table                               | Holds                                                        | Member access                                       |
| ----------------------------------- | ------------------------------------------------------------ | --------------------------------------------------- |
| `atlas_badge_events`                | name and one-line description in en/es/fr/de, icon, colour   | read, only events they earned                       |
| `atlas_badge_codes`                 | SHA-256 hash of each code, optional start, end and use limit | none                                                |
| `atlas_event_awards`                | member, event, time earned                                   | read their own; written only by `redeem_badge_code` |
| `private.atlas_badge_code_attempts` | failed tries                                                 | none                                                |

Ten failed tries in an hour block a member for the rest of that hour. Codes
are compared as capitals and digits only, so `eclipse-27`, `ECLIPSE 27` and
`Eclipse27` are the same code. Use at least 8 random characters for codes
that should not be guessable.

## Create an event and a code

Run in the Supabase SQL editor (production changes need the owner's approval):

```sql
insert into public.atlas_badge_events (id, names, blurbs, icon, color) values (
  'eclipse_2027',
  '{"en":"Eclipse Night","es":"Noche de eclipse","fr":"Nuit d’éclipse","de":"Finsternisnacht"}',
  '{"en":"You watched the sky on eclipse night.","es":"Miraste el cielo la noche del eclipse.","fr":"Vous avez regardé le ciel la nuit de l’éclipse.","de":"Du hast in der Finsternisnacht zum Himmel geschaut."}',
  'eclipse', 'violet');

-- event, code, starts (or null), ends (or null), maximum uses (or null)
select private.atlas_add_badge_code('eclipse_2027', 'ECLIPSE-27', null, '2027-08-03', 500);
```

- `id`: lowercase letters, digits and underscores, 2–40 characters.
- Names: up to 40 characters; descriptions: up to 160. All four languages are required.
- `icon`: `star`, `moon`, `sun`, `eclipse`, `comet`, `planet`, `gift`, `heart`, `flag`, `sparkles`.
- `color`: `gold`, `violet`, `teal`, `rose`, `blue`, `green`.
- Several codes can point at the same event. The plain code is never stored,
  so keep your own copy of the codes you hand out.

A redeemed code's `uses` count rises by one. To stop a code early, set its
`ends_at` to now:

```sql
update public.atlas_badge_codes set ends_at = now()
where code_hash = private.atlas_badge_code_hash('ECLIPSE-27');
```

Event badges are deleted with the member's account.
