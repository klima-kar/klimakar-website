# Szron: changes after the migration, from 2026-10-13 (brand sites)

These differ from `homepage.dc.html` and the component previews on purpose. Don't revert them from the design files. Earlier changes: [changes-after-migration-1.md](changes-after-migration-1.md).

## Brand sites, 2026-10-13

- webasto.wroclaw.pl and eberspaecher.wroclaw.pl are rebuilt in Szron as one-page sites (`sites/`,
  see the main README). `szron.css` is unchanged; their own layout (editorial hero over a wide photo
  with the partner plate, model ticker, bento service grid, water/air heaters in the season-module
  halves) is scoped CSS in `sites/shared/MicrositePage.astro`, using tokens only.
- The main site's footer bottom bar links both brand sites ("Nasze serwisy"); their footers link back.
- **Heater models** (owner request): "Które ogrzewanie dla Ciebie" shows the models we fit as ProductCards
  (`HeaterModels.astro`, data in `src/data/ogrzewanie.ts`). Wodne: Webasto Thermo Top Evo, Eberspächer
  Hydronic S3. Powietrzne: Webasto Air Top Pro 25, Eberspächer Airtronic S3 D2L. /ogrzewanie-postojowe
  shows one model per type with a Webasto | Eberspächer pill switch (both cards switch together; the owner
  rejected 4 narrow tiles and wide photo-left rows). /webasto/, /eberspacher/ and each brand site show only
  that brand's two models in the season-module halves (`HeaterTypes.astro`), one per half.
  Owner feedback: models of one type use the same "Label: value" rows in the same order and words (only
  values differ, labels bold via ProductCard `labels`), and each card is chipped "Przykładowy model". Features and packshots come from webasto.com and
  eberspaecher.com (product pages, datasheets, press releases, Media service).

## Owner corrections, 2026-10-14

- **Ogrzewanie postojowe:** the PageHero photo is `2009-autoryzacja.webp` (the same as 2009 in the history), not the workshop photo.
- **Airtronic S3 D2L:** automatic altitude correction up to 4000 m n.p.m. (owner, 2026-10-29; was 3000 m per the owner on 2026-10-14). Its controls list the EasyStart Remote or Remote+ remote; no "R+ TP7" (owner, 2026-10-16).
- **Eberspächer controllers** (main site and brand site): EasyStart Pro no longer lists "Sterowanie maksymalnie dwoma urządzeniami grzewczymi". EasyStart Select and Timer show "Odczyt błędów urządzenia" instead of the feedback function; Remote+ lists it too; Remote keeps "Funkcja informacji zwrotnej". EasyStart Web: "Aplikacja dostępna w Google Play i App Store" replaces "Bezpłatna aplikacja na smartfony" (it needs a subscription).
- **Mobile call bar:** it slides away while the homepage hero buttons or the brand-site hero's "Zadzwoń"
  button (`data-callbar-hide`) are on screen, so the first screen stays clean and doesn't show two blue
  call buttons (owner, 2026-10-14). Near the
  contact card and the CTABanner it stays, by the owner's choice. Its shadow is the new `--shadow-callbar` token: a white
  ring plus a navy drop shadow, so it stays distinct over brand-blue cards (it used `--shadow-brand` and
  blended in). The mobile header has no phone button; the call bar covers it.

## Disinfection overview, 2026-10-14

- **/dezynfekcja/** (new, also the Google Ads landing page for "Odgrzybianie i dezynfekcja"): methods in the
  owner's order, TUNAP (recommended, the one brand card) › ultradźwiękowa › BG, then the /cennik disinfection
  rows. Copy is recombined from /tunap/, /dezynfekcja-bg/, /klimatyzacja/, /konserwacja/ and /cennik/.
- **Ozonowanie** is offered only as an add-on to a regular disinfection and is not promoted (owner): one
  `kk-fineprint` line under the method cards, nothing else (no card, heading, price, image, hero, CTA or meta text).
- **Ultrasound does not remove fungus** (owner): the device only turns the disinfecting liquid into a mist. Never
  write "odgrzybimy … ultradźwiękami"; "metodą ultradźwiękową" is only the method's name and is fine
  ("Odgrzybimy klimatyzację metodą TUNAP lub ultradźwiękową", the /dezynfekcja/ hero lead and the May tip in
  `Seasons.astro`).
- Linked from the header match list, the footer, the /klimatyzacja/ ultrasonic card and the /cennik "Dezynfekcja"
  group (`PriceGroup` `link` prop). /tunap/ and /dezynfekcja-bg/ breadcrumbs go through it.
  `szron.css` is unchanged.

## Cookies and measurement, 2026-10-14

- Production builds of the main site and both brand sites load Google Tag Manager (`GTM-WCWVTWN`: Google Ads
  conversions, GA4) behind Consent Mode v2 (`ConsentHead.astro`, in BaseLayout and MicroLayout).
  `CookieConsent.astro` is a frost-form card, bottom left; on phones it is full width above the call bar. "Odrzuć" is the neutral `kk-btn--frost` button and "Akceptuj" the primary one (owner, 2026-10-14); both have the same size and sit side by side, so rejecting is as easy as accepting (EU requirement).
  "Ustawienia cookies" in every footer and on /rodo/ (new "Pliki cookies i narzędzia Google" section) reopens it;
  on the brand sites the banner's policy link goes to the main site's /rodo/#cookies.
  `szron.css` is unchanged; the styles are scoped in the component.

## Content corrections, 2026-10-15

- Street name is hyphenated everywhere: "ul. Grota-Roweckiego 129" (TERYT spelling). The design files still say
  "Grota Roweckiego"; don't copy that back.
- TUNAP: the lance works with workshop compressed air, so no "pod wysokim ciśnieniem".
- R12 itself is banned: the site names R134a, R1234yf, R744 and "zamiennik R12", and /klimatyzacja/ mentions
  the R12 → R134a retrofit. R744 service has no UV dye.
- "Jak pracujemy": booking by phone or e-mail, cars are also taken without an appointment.
- /gwarancja/: the 24 months cover every service and part, not only AC repairs (owner, 2026-10-15):
  "24 miesiące gwarancji na wykonane usługi"; title and meta description say the same.
- /konserwacja/: oil circulates with the refrigerant (it isn't part of it); the yearly loss is permeation
  through rubber and seals, not "parowanie".
- /rodo/ rewritten as a full art. 13 clause (owner, 2026-10-15): purposes with legal bases (b, c, f, a),
  recipients (OVH, accounting/IT, Google), transfer outside the EEA (DPF), retention, objection and consent
  withdrawal rights, no automated decisions. GTM stays in advanced Consent Mode (loads before consent,
  cookieless pings, `url_passthrough`); the cookies section describes that and the Google Maps embed.
  If ConsentHead changes, update that section.

## Owner requests, 2026-10-16

- **Live opening status** next to the phone numbers and hours (`OpenStatus.astro`, logic in
  `src/scripts/open-status.ts`): Mon–Fri 9:00–17:00 Wrocław time, closed on Polish public holidays
  (incl. 24 December). Open: pulsing brand dot, "Teraz otwarte (do 17:00) — zadzwoń" (tel link).
  Closed: grey still dot, "Teraz nieczynne — otwieramy dziś / jutro / w poniedziałek o 9:00 (zostaw
  wiadomość w formularzu)"; the brand sites say "napisz e-mail" (mailto, they have no form). The phone
  numbers always stay visible (owner). Shown in ContactSection's hours tile, the CTABanner, both footers,
  under /kontakt's hours and in the brand-site hero and contact tile. Hidden without JS. The owner's
  green dot is the brand blue: no other hues.
- **Mobile call bar when closed:** "Zostaw wiadomość" (brand sites: "Napisz e-mail") leads the bar, the
  number stays beside it as a second tap target; during opening hours the bar is unchanged.
- **Month banner** (`Seasons.astro`): CTAs that invite a visit ("Umów …") link to /kontakt/; the
  informational ones ("Ogrzewanie postojowe", "Dezynfekcja klimatyzacji", …) still go to the service page.
- **Ultrasound wording:** "dezynfekcja metodą ultradźwiękową", never "dezynfekcja ultradźwiękowa" or
  "ultradźwiękami" (homepage card, /dezynfekcja/ meta description, the Odgrzybianie ad).
- **Contact on the same page** (owner): where the page has the ContactSection (homepage, /kontakt), the
  buttons to /kontakt/ ("Umów wizytę" in the header and hero, the month banner's "Umów …", "Kontakt") scroll
  to `#kontakt` and "zostaw wiadomość" to `#contact-form`; menu and breadcrumb links stay. The mobile menu
  closes on a link tap.
- `szron.css`: new `.kk-open`, `.kk-open-dot` (reuses `.kk-dot`) after the chip rules.
- **Brand-site contact form** (owner): the Kontakt section's right card is the main site's `ContactForm`,
  with the installation prices and the enquiry note as its intro (the old numbered list, cut to one
  sentence on 2026-11-18: make, model and year have a form field; engine and AC type go in the message) (default slot) and without the
  fine print. "Napisz e-mail" and the second "Zadzwoń" button are gone; the status and call bar say
  "zostaw wiadomość" and point to `#contact-form`.

## Owner requests, 2026-10-17

- **Panel** (`/panel/`, README › Panel): the owner types the notice and adds extra days off. The notice shows
  whenever it isn't empty, whatever the dates (owner); the days off feed the opening status like public
  holidays. After a break of a week or more the status names the date ("otwieramy 26 października o 9:00").
  The panel page uses the Szron form classes; its own small styles are scoped. `szron.css` is unchanged.
- `Komunikat.astro` now holds the notice styles (they were scoped in index.astro and MicrositePage, which
  no longer render the element); `start` keeps it left-aligned in the brand-site hero.

## Owner requests, 2026-11-25

- /cennik: the price groups sit in two independent columns (Dezynfekcja, Diagnostyka usterek, Robocizna |
  Naprawy, Ogrzewanie postojowe), so the tall "Naprawy" leaves no hole next to "Robocizna"; on mobile
  they stack in that order (Robocizna now comes before Naprawy). Styles scoped.
- /cennik: "Nieodebranie pojazdu" (30 / 60 zł netto za dzień roboczy after two weeks) is a full-width
  `--brand-tint` band under the groups, apart from the gross service prices.
