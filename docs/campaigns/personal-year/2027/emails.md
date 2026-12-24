# Emails: 2027 Personal Year

Three drafts: the launch, Personal Months and the Energy Calendar. **Nothing
here is sent.**

## Before any email can go out

The repository has no way to send marketing email today. A
`marketing_subscribers` table exists from the earlier website, but no code
sends to it and there is no unsubscribe page. Sending needs, in order:

1. The owner's decision to send marketing email at all.
2. A list of people who agreed to receive it, with the date and wording of
   that agreement.
3. A working unsubscribe link in every email, and the sender's postal address
   where the law requires it.
4. A sending service. Resend sends the app's account email; using it for
   marketing would be a separate decision.
5. The pages each email links to must be published.

The emails hold no personal data: no name, birth date or Personal Year number
is merged in, so the same text goes to everyone.

## Email 1: launch

- **Subject:** What is your 2027 Personal Year?
- **Preheader:** Find it with your birth month and day, then reflect on it month by month.
- **Header image:** the campaign link preview, 1200 × 630:
  `https://www.celestialatlas.app/api/og/personal-year?year=2027&format=landscape`
- **Header image alt text:** Celestial Atlas link preview on a dark indigo
  starfield. On the left, 2027 in large gold numerals inside a gold circle
  drawn with a nine-pointed star. On the right: Celestial Atlas, Numerology
  2027, Discover Your 2027 Personal Year, Free numerology calculator, Find the
  theme numerology associates with your year ahead, celestialatlas.app.
- **Button link:**
  `https://www.celestialatlas.app/numerology/2027?utm_source=email&utm_medium=email&utm_campaign=personal_year_2027&utm_content=email-launch`

```text
Hello,

A new year is a natural moment to take stock. In numerology, your Personal Year is a number from 1 to 9 that offers a theme for that reflection.

Celestial Atlas calculates it from three things: your birth month, your birth day and the calendar year. Each is reduced to one digit, the three are added, and the total is reduced again. In the app, 2027 itself is a 2 Universal Year (2 + 0 + 2 + 7 = 11, reduced to 2), a number associated with cooperation, patience and partnership.

Our free calculator needs only your birth month and day. It saves and sends nothing. Your result includes what your number is traditionally associated with, your twelve Personal Months for 2027 and a share card if you would like one.

[Find my 2027 Personal Year]

In the Celestial Atlas app, from now until March 31, Today and Numbers show your 2027 Personal Year with ten questions for the year ahead. Your answers are saved together in your journal.

Numerology is a symbolic tradition, offered here for reflection and never as prediction.

The Celestial Atlas team
```

## Email 2: Personal Months

- **Subject:** Twelve months, twelve smaller themes
- **Preheader:** How your Personal Months follow from your 2027 Personal Year.
- **Header image:** the campaign link preview, 1200 × 630 (as above), with the
  same alt text.
- **Button link:**
  `https://www.celestialatlas.app/numerology/2027/monthly-guide?utm_source=email&utm_medium=email&utm_campaign=personal_year_2027&utm_content=email-months`

```text
Hello,

Your Personal Year sets a theme for 2027. Inside it, each month has a number of its own.

Celestial Atlas finds your Personal Month by adding the calendar month (1 for January through 12 for December) to your Personal Year and reducing the total to one digit. For a Personal Year 1, January is a 2, February a 3, and so on. In September the count comes back around to 1.

Each month's number brings a smaller theme to the year's larger one: 1 beginnings, 2 patience and partnership, 3 expression, 4 structure, 5 change, 6 home and care, 7 reflection, 8 ambition, 9 completion. You might use them as prompts for a monthly check-in.

The 2027 monthly guide lists every month for every Personal Year.

[See the 2027 monthly guide]

In the app, the Numbers screen shows your Personal Year, Personal Month and Personal Day at any time.

Numerology is a symbolic tradition, offered here for reflection and never as prediction.

The Celestial Atlas team
```

The example months for Personal Year 1 (January 2, February 3, September 1)
come from the engine's 2027 table in
`editorial/campaigns/personal-year-2027/WRITING-BRIEF.md`.

## Email 3: the Energy Calendar

- **Subject:** Your year, one day at a time
- **Preheader:** See each day's personal number in the Energy Calendar.
- **Header image:** `store-listing/phone-04-energy.png` (1080 × 1920),
  cropped to 1200 × 630 around the calendar grid.
- **Header image alt text:** The Celestial Atlas Energy Calendar on a phone,
  showing January 2027 in the month view: a Personal Month 2 described as a
  month for patience and partnership, and a grid of days, each with its
  personal number.
- **Button link:**
  `https://www.celestialatlas.app/m/today?energy=2027-01&utm_source=email&utm_medium=email&utm_campaign=personal_year_2027&utm_content=email-calendar`

```text
Hello,

Your Personal Year and Personal Month have a third, smaller companion: the Personal Day. Celestial Atlas adds the day of the month to your Personal Month and reduces the total to one digit.

The Energy Calendar shows that number for every day, with a short theme, alongside the Moon's phase and the signs and animals of Western and Eastern tradition. The day view is free for everyone. With Atlas+, you can also see a whole week, month or year at once.

The button below opens the Energy Calendar at January 2027.

[Open January 2027]

Atlas+ is an optional yearly subscription with a 3-day free trial.

Numerology and astrology are symbolic traditions, offered here for reflection and never as prediction.

The Celestial Atlas team
```
