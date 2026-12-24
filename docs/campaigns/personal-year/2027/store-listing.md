# Google Play custom store listing: 2027 Personal Year

A campaign version of the Play listing for people who arrive from 2027
Personal Year links. It is a document only. **Nothing here changes the main
listing** (`docs/store/google-play/listing.json`) or any Play Console setting,
and the Play listing workflow does not read this file.

## How it would be used

- The owner creates a custom store listing in Play Console and pastes in the
  text and images below.
- Run it only during the promotion (December 26, 2026 to March 31, 2027). The
  text describes the Personal Year card, which the app shows only on those
  dates (`promotion` in `celestial-atlas/src/campaigns/personalYear.ts`).
- In Play Console (Grow users › Store presence › Store listings › Create
  store listing), choose the audience "Unique URL" with the parameter
  `personal-year-2027`. Its address is
  `https://play.google.com/store/apps/details?id=com.celestialatlas.app&listing=personal-year-2027`.
- The website's campaign Play button already adds `listing=personal-year-2027`
  during the promotion dates (`playListing` in `personalYear.ts`, `playUrl` in
  `measure.ts`), keeping the `referrer` value. On 2026-12-24 that address
  showed the main listing, because the custom listing did not exist yet. For
  posts with a Play link, use the same address.
- The Spanish, French and German text needs a native-speaker review before it
  is used, as the app's translations do.

## Facts the text relies on

Each was checked in the code or the live site on 2026-12-24.

| Claim                                                                                                                                    | Where                                                      |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Personal Year = birth month + birth day + calendar year, each reduced to one digit, total reduced to 1 to 9; no 11 or 22 for this number | `celestial-atlas/src/engine/cycles.ts`                     |
| Celestial Atlas treats 2027 as a 2 Universal Year                                                                                        | `universalYear(2027)` in `cycles.ts`                       |
| Today and Numbers › Cycles show a 2027 Personal Year card from December 26 to March 31                                                   | `src/ui/PersonalYearCard.tsx`, `promotion.ts`              |
| The card's reflection has ten questions (one from each of eight areas, two for the person's number), saved as one journal entry          | `src/campaigns/reflection.ts`                              |
| An entry can be connected to an active intention; one intention with every account, more with Atlas+                                     | `PersonalYearCard.tsx`; main listing                       |
| Numbers shows the Personal Year, Month and Day                                                                                           | `src/screens/Numbers.tsx`                                  |
| Energy Calendar: day view for everyone; week, month and year views with Atlas+                                                           | `src/screens/Energy.tsx`                                   |
| The website calculator needs only birth month and day, no account, and sends nothing                                                     | `/personal-year-calculator`, `src/campaigns/calculator.ts` |
| The app asks people to sign in (Google or email) to keep their chart and journal                                                         | main listing; session record, "First run and splash"       |
| Atlas+ is an optional yearly subscription with a 3-day free trial                                                                        | main listing                                               |
| The app is in English, Spanish, French and German                                                                                        | `src/i18n/`                                                |

## Text

Character counts are checked by `tools/check-copy.mjs` (Play limits: 30, 80
and 4,000).

### English (en-US)

**App name:** Celestial Atlas: Numerology

**Short description:** Find your 2027 Personal Year and reflect on it in your journal, month by month.

**Full description:**

```text
What is your 2027 Personal Year? Celestial Atlas calculates it from your birth month and day, then gives you a calm place to think about the year ahead.

YOUR 2027 PERSONAL YEAR
• Through March 31, Today and Numbers show a card with your 2027 Personal Year and what the number is traditionally associated with
• Write your 2027 reflection: ten questions, one from each of eight areas of life and two for your number. Answer as many as you like
• Your answers are saved together as one entry in your journal
• Connect the entry to an intention if you want to follow it through the year

HOW THE NUMBER IS CALCULATED
Your birth month, your birth day and the calendar year are each reduced to one digit by adding their digits. The three are added and reduced again, to a number from 1 to 9. Celestial Atlas treats 2027 as a 2 Universal Year (2 + 0 + 2 + 7 = 11, reduced to 2) and reduces every Personal Year to a single digit.

MONTH BY MONTH
• Numbers shows your Personal Year, Personal Month and Personal Day
• The Energy Calendar shows each day's personal number with its theme, with numerology alongside Western and Eastern tradition
• Open January 2027 in the Energy Calendar straight from the card

ALSO IN CELESTIAL ATLAS
• Your Life Path, Expression, Soul Urge, Personality and Birthday numbers
• Daily horoscopes for every sign and your birth chart
• A free Daily Draw from the tarot, one draw every 12 hours
• Intentions, a journal, and badges you earn by exploring

ATLAS+
An optional yearly subscription with a 3-day free trial adds the Energy Calendar by week, month and year, weekly and monthly forecasts, every tarot deck and spread, multiple intentions and more.

PRIVATE BY DESIGN
Your chart and numbers are calculated on your device. You sign in with Google or an email address to keep your chart and journal, and you can delete your account at any time in the app.

In English, Spanish, French and German.

Numerology and astrology are symbolic traditions offered for reflection. Celestial Atlas makes no predictions, and nothing here replaces professional advice.
```

### Spanish (es-ES)

**App name:** Celestial Atlas: Numerología

**Short description:** Descubre tu Año personal 2027 y reflexiona sobre él en tu diario, mes a mes.

**Full description:**

```text
¿Cuál es tu Año personal 2027? Celestial Atlas lo calcula a partir de tu mes y día de nacimiento y te ofrece un espacio tranquilo para pensar en el año que empieza.

TU AÑO PERSONAL 2027
• Hasta el 31 de marzo, Hoy y Números muestran una tarjeta con tu Año personal 2027 y lo que la tradición asocia con ese número
• Escribe tu reflexión de 2027: diez preguntas, una por cada una de ocho áreas de la vida y dos para tu número. Responde las que quieras
• Tus respuestas se guardan juntas como una sola entrada en tu Diario
• Vincula la entrada a una intención si quieres seguirla durante el año

CÓMO SE CALCULA EL NÚMERO
Tu mes de nacimiento, tu día de nacimiento y el año en curso se reducen cada uno a una cifra sumando sus dígitos. Las tres cifras se suman y se reducen de nuevo a un número del 1 al 9. Celestial Atlas trata 2027 como un Año universal 2 (2 + 0 + 2 + 7 = 11, reducido a 2) y reduce todo Año personal a una sola cifra.

MES A MES
• Números muestra tu Año personal, tu Mes personal y tu Día personal
• El Calendario de energía muestra el número personal de cada día con su tema, junto a la tradición occidental y la oriental
• Abre enero de 2027 en el Calendario de energía directamente desde la tarjeta

TAMBIÉN EN CELESTIAL ATLAS
• Tus números de Camino de Vida, Expresión, Impulso del Alma, Personalidad y Día de Nacimiento
• Horóscopos diarios para todos los signos y tu carta natal
• Una tirada diaria de tarot gratuita, una cada 12 horas
• Intenciones, un diario e insignias que ganas explorando

ATLAS+
Una suscripción anual opcional con 3 días de prueba gratuita añade el Calendario de energía por semana, mes y año, previsiones semanales y mensuales, todas las barajas y tiradas de tarot, varias intenciones y más.

PRIVACIDAD DESDE EL DISEÑO
Tu carta y tus números se calculan en tu dispositivo. Inicias sesión con Google o con un correo electrónico para conservar tu carta y tu diario, y puedes eliminar tu cuenta en cualquier momento desde la app.

En inglés, español, francés y alemán.

La numerología y la astrología son tradiciones simbólicas para la reflexión. Celestial Atlas no hace predicciones y nada de lo que ofrece sustituye el consejo profesional.
```

### French (fr-FR)

**App name:** Celestial Atlas : Numérologie

**Short description:** Découvrez votre Année personnelle 2027 et réfléchissez-y mois après mois.

**Full description:**

```text
Quelle est votre Année personnelle 2027 ? Celestial Atlas la calcule à partir de votre mois et de votre jour de naissance, puis vous offre un espace calme pour penser à l’année qui commence.

VOTRE ANNÉE PERSONNELLE 2027
• Jusqu’au 31 mars, Aujourd’hui et Nombres affichent une carte avec votre Année personnelle 2027 et ce que la tradition associe à ce nombre
• Écrivez votre réflexion pour 2027 : dix questions, une pour chacun de huit domaines de la vie et deux pour votre nombre. Répondez à celles que vous voulez
• Vos réponses sont enregistrées ensemble, en une seule entrée de votre Journal
• Reliez l’entrée à une intention si vous souhaitez la suivre au fil de l’année

COMMENT LE NOMBRE EST CALCULÉ
Votre mois de naissance, votre jour de naissance et l’année en cours sont chacun réduits à un chiffre en additionnant leurs chiffres. Les trois sont additionnés puis réduits à nouveau, à un nombre de 1 à 9. Celestial Atlas considère 2027 comme une Année universelle 2 (2 + 0 + 2 + 7 = 11, réduit à 2) et réduit toute Année personnelle à un seul chiffre.

MOIS APRÈS MOIS
• Nombres affiche votre Année personnelle, votre Mois personnel et votre Jour personnel
• Le Calendrier des énergies montre le nombre personnel de chaque jour et son thème, aux côtés des traditions occidentale et orientale
• Ouvrez janvier 2027 dans le Calendrier des énergies directement depuis la carte

AUSSI DANS CELESTIAL ATLAS
• Votre Chemin de vie, votre nombre d’Expression, votre Nombre intime, votre nombre de Personnalité et votre Jour de naissance
• Des horoscopes quotidiens pour chaque signe et votre thème natal
• Un tirage de tarot quotidien gratuit, un toutes les 12 heures
• Des intentions, un journal et des badges gagnés en explorant

ATLAS+
Un abonnement annuel facultatif, avec 3 jours d’essai gratuit, ajoute le Calendrier des énergies par semaine, mois et année, les prévisions hebdomadaires et mensuelles, tous les jeux et tirages de tarot, plusieurs intentions et plus encore.

CONFIDENTIALITÉ DÈS LA CONCEPTION
Votre thème et vos nombres sont calculés sur votre appareil. Vous vous connectez avec Google ou une adresse e-mail pour conserver votre thème et votre journal, et vous pouvez supprimer votre compte à tout moment dans l’application.

En anglais, espagnol, français et allemand.

La numérologie et l’astrologie sont des traditions symboliques proposées pour la réflexion. Celestial Atlas ne fait aucune prédiction et ne remplace pas un avis professionnel.
```

### German (de-DE)

**App name:** Celestial Atlas: Numerologie

**Short description:** Finde dein Persönliches Jahr 2027 und reflektiere Monat für Monat im Tagebuch.

**Full description:**

```text
Was ist dein Persönliches Jahr 2027? Celestial Atlas berechnet es aus deinem Geburtsmonat und -tag und gibt dir einen ruhigen Ort, um über das kommende Jahr nachzudenken.

DEIN PERSÖNLICHES JAHR 2027
• Bis zum 31. März zeigen Heute und Zahlen eine Karte mit deinem Persönlichen Jahr 2027 und dem, was die Tradition mit dieser Zahl verbindet
• Schreibe deine Reflexion für 2027: zehn Fragen, je eine zu acht Lebensbereichen und zwei zu deiner Zahl. Beantworte so viele, wie du möchtest
• Deine Antworten werden gemeinsam als ein Eintrag in deinem Tagebuch gespeichert
• Verbinde den Eintrag mit einer Absicht, wenn du ihn durch das Jahr begleiten möchtest

SO WIRD DIE ZAHL BERECHNET
Geburtsmonat, Geburtstag und das laufende Kalenderjahr werden jeweils durch Addieren ihrer Ziffern auf eine Ziffer reduziert. Die drei Werte werden addiert und erneut reduziert, auf eine Zahl von 1 bis 9. Celestial Atlas behandelt 2027 als Universelles Jahr 2 (2 + 0 + 2 + 7 = 11, reduziert auf 2) und reduziert jedes Persönliche Jahr auf eine einzige Ziffer.

MONAT FÜR MONAT
• Zahlen zeigt dein Persönliches Jahr, deinen Persönlichen Monat und deinen Persönlichen Tag
• Der Energiekalender zeigt für jeden Tag deine persönliche Zahl und ihr Thema, neben westlicher und östlicher Tradition
• Öffne den Januar 2027 im Energiekalender direkt von der Karte aus

AUSSERDEM IN CELESTIAL ATLAS
• Dein Lebensweg sowie deine Ausdrucks-, Seelen-, Persönlichkeits- und Geburtstagszahl
• Tägliche Horoskope für jedes Zeichen und dein Geburtshoroskop
• Eine kostenlose tägliche Tarotziehung, eine alle 12 Stunden
• Absichten, ein Tagebuch und Abzeichen, die du beim Entdecken erhältst

ATLAS+
Ein optionales Jahresabo mit 3 Tagen kostenlosem Test fügt den Energiekalender nach Woche, Monat und Jahr hinzu, wöchentliche und monatliche Vorschauen, alle Tarotdecks und Legesysteme, mehrere Absichten und mehr.

PRIVATSPHÄRE VON ANFANG AN
Dein Horoskop und deine Zahlen werden auf deinem Gerät berechnet. Du meldest dich mit Google oder einer E-Mail-Adresse an, um Horoskop und Tagebuch zu behalten, und kannst dein Konto jederzeit in der App löschen.

Auf Englisch, Spanisch, Französisch und Deutsch.

Numerologie und Astrologie sind symbolische Traditionen zum Nachdenken. Celestial Atlas macht keine Vorhersagen und ersetzt keinen fachlichen Rat.
```

The number names in the translations are the labels the app's Numbers screen
uses (`src/i18n/content/es.ts`, `fr.ts`, `de.ts`), and the feature names are
the app's own (Hoy, Números, Diario, Calendario de energía; Aujourd’hui,
Nombres, Journal, Calendrier des énergies; Heute, Zahlen, Tagebuch,
Energiekalender).

## Screenshots

Six phone screenshots, 1080 × 1920 PNG, in `store-listing/`. They were
captured from the app with the clock set to January 5, 2027, the fictional
sample profile used for the main listing (born July 28, so Personal Year 1)
and demo Atlas+, then framed on the owner's background art. Regenerate them
with `tools/capture.mjs` and `tools/compose.mjs` (see `README.md`).

| #   | File                      | Eyebrow                  | Headline                                    | Screen                                                                  |
| --- | ------------------------- | ------------------------ | ------------------------------------------- | ----------------------------------------------------------------------- |
| 1   | `phone-01-card.png`       | Personal Year 2027       | Your 2027 Personal Year, right on Today     | Today with the Personal Year card                                       |
| 2   | `phone-02-reflection.png` | Reflection               | Ten questions for the year ahead            | The reflection sheet with two answers written in                        |
| 3   | `phone-03-journal.png`    | Journal                  | Your answers, saved as one entry            | The saved entry "My 2027 reflection", opened                            |
| 4   | `phone-04-energy.png`     | Energy Calendar · Atlas+ | Each month of 2027, day by day              | The Energy Calendar month view at January 2027                          |
| 5   | `phone-05-numbers.png`    | Numbers                  | Your Personal Year, Month and Day           | Numbers › Cycles with the card above the Personal Year                  |
| 6   | `phone-06-calculator.png` | On the website           | Try the calculator first, no account needed | The public calculator at celestialatlas.app with the result for July 28 |

The month view in screenshot 4 is an Atlas+ feature, so its eyebrow says so.
The headlines are in English; the other listings can use the English images
at first, as the main listing does.

### Headline translations (for localized images later)

| #   | Spanish                                | French                                         | German                                       |
| --- | -------------------------------------- | ---------------------------------------------- | -------------------------------------------- |
| 1   | Tu Año personal 2027, en Hoy           | Votre Année personnelle 2027, dans Aujourd’hui | Dein Persönliches Jahr 2027, direkt in Heute |
| 2   | Diez preguntas para el año que empieza | Dix questions pour l’année qui commence        | Zehn Fragen für das kommende Jahr            |
| 3   | Tus respuestas, en una sola entrada    | Vos réponses, en une seule entrée              | Deine Antworten in einem Eintrag             |
| 4   | Cada mes de 2027, día a día            | Chaque mois de 2027, jour après jour           | Jeder Monat 2027, Tag für Tag                |
| 5   | Tu Año, Mes y Día personales           | Votre Année, Mois et Jour personnels           | Dein Persönliches Jahr, Monat und Tag        |
| 6   | Prueba la calculadora, sin cuenta      | Essayez le calculateur, sans compte            | Probiere den Rechner, ohne Konto             |

## Feature graphic concept

`store-listing/feature-graphic-concept.png` (1024 × 500), drawn in code by
`tools/compose.mjs`:

- the midnight-blue ground and Cormorant Garamond and Work Sans type of the
  main listing;
- on the right, the numbers 1 to 9 on a fine gold ring around "2027", with 2
  marked in gold because Celestial Atlas treats 2027 as a 2 Universal Year;
- on the left, "Celestial Atlas", "Your 2027 Personal Year" and "A theme for
  reflection, from your birth month and day."

It is decorative. It shows no one's result and no calculated chart. Before use,
check it on a phone: Play may crop the edges or place a play button over the
center if a promo video is added.
