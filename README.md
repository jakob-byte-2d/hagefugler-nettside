# hagefugler-nettside

Nettstedet **https://hagefugler.no**, servert med GitHub Pages fra `main`, rot (`/`).

Kopiert fra repoet fuglekort_nettside (fuglekort.no) 13. november 2026, med navnet byttet fra Fuglekort til Hagefugler. fuglekort.no står fortsatt: Play-appen (TWA) åpner fuglekort.no/app, så det domenet og repoet må ikke tas ned.

| Sti | Hva |
|---|---|
| `/` (`index.html`, `style.css`, `app.js`, `hagefugler-box.js`, `assets/`) | Hjemmesiden: 3D-esken, fem smakebitkort, kilder, appen, personvern og bestillingslisten (dialogen «Sett deg på listen»). `embed.html` viser bare esken (til iframe). |
| `assets/google-play-nb-NO.svg` | Googles norske merke «Last ned på Google Play» med lenke til appen i Play-butikken (https://play.google.com/store/apps/details?id=no.fuglekort.hagefugler). Fra Googles merkeside (play.google.com/intl/en_us/badges), som SVG fra [pioug/google-play-badges](https://github.com/pioug/google-play-badges) (synket februar 2026). Brukes uendret; Google krever linjen «Google Play og Google Play-logoen er varemerker for Google LLC.» under. Ved siden av står «For iPhone». Begge vises for alle, så alle ser at appen finnes for begge. På telefoner viser «For iPhone» veiledningen for Hjem-skjermen på iPhone; PC og nettbrett går rett til appen. |
| `/app/` | Play-versjonen av Hagefugler (Google Play, TWA med pakkenavnet `no.fuglekort.hagefugler`). **Lages av `build.py --play` i repoet fuglekort.** Kopien her har to endringer: de to lenkene til personvernerklæringen peker til https://hagefugler.no/personvern/ (ikke fuglekort.no), og kortet «Om kortene» (`cards/000a.webp`) er bygget på nytt fra Fuglekort-builder med tittelen «Hagefugler». Bygger du på nytt hit, må lenkene byttes igjen; 000a kommer med av seg selv når Fuglekort-builder er bygget først. |
| `/personvern/` | Personvernerklæringen for appen og bestillingslisten. Lenket fra appen og fra Play-oppføringen. `#slett` er siden Google krever for sletting, `#bestillingslisten` er delen om lista. |
| `/vilkar/` | Vilkårene for bestillingslisten: pris, frakt, ingen garanti for trykk, Vipps, angrerett og selgeropplysninger. |
| `google-apps-script/bekreftelse.gs` | Skriptet som sender bekreftelsen på e-post fra post.fuglekort@gmail.com. Ligger som Google Apps Script i den kontoen; denne kopien har ikke den hemmelige koden. |
| `supabase/forhandsbestillinger.sql` | Tabellen, tilgangsreglene, telleren og Vipps-lista for bestillingslisten. Kjøres i Supabase-prosjektet til appen. |
| `/.well-known/assetlinks.json` | Kobler domenet til Android-appen. Har SHA-256 for opplastingsnøkkelen fra PWABuilder og de tre fra Play Console → Appsignering → «Kopier alle sertifikatfingeravtrykk» (appsigneringsnøklene til Google). Mangler Googles nøkkel, viser appen en adresselinje øverst. Bare gyldige fingeravtrykk i lista. |
| `side.css` | Stilen til personvernerklæringen og vilkårene, i samme stil som hjemmesiden (bare systemfonter) |
| `CLAUDE.md` | Overblikk og faste regler for Claude, så en ny tråd kan fortsette arbeidet. |
| `verktoy/` | `bygg_smakebiter.py` (smakebiter og bildekreditering fra Fuglekort-builder) og `lag_delingsbilde.py` + `deling.html` (delingsbildet). |
| `CNAME` | `hagefugler.no` |
| `.nojekyll` | Uten den publiserer ikke Pages mappen `.well-known` |

## Oppdatere appen

I repoet fuglekort (ved siden av dette):

    python3 build.py
    python3 build.py --play ../hagefugler-nettside/app
    python3 tests/play_test.py ../hagefugler-nettside

Bytt så `https://fuglekort.no/personvern/` til `https://hagefugler.no/personvern/` i `app/index.html` (to steder).

Så commit og push her. Den gamle nettversjonen på jakob-byte-2d.github.io/fuglekort/ publiseres fra repoet fuglekort som før.

## Domenet

Domenet ligger på dette repoet, ikke på fuglekort-repoet: får et prosjektrepo eget domene, sender GitHub den gamle github.io-adressen videre dit, og brukerne mister dataene sine (de lagres per adresse). Lag heller ikke et `jakob-byte-2d.github.io`-repo med domene; da flytter alle prosjektsidene under det domenet.

DNS for hagefugler.no hos registraren: A-poster for `@` til 185.199.108.153, 185.199.109.153, 185.199.110.153 og 185.199.111.153, AAAA-poster til 2606:50c0:8000::153, 2606:50c0:8001::153, 2606:50c0:8002::153 og 2606:50c0:8003::153, CNAME `www` → `jakob-byte-2d.github.io.`, og TXT-posten for verifisering (`_github-pages-challenge-jakob-byte-2d.hagefugler.no`, verdien får du under GitHub → Settings → Pages → Verified domains). Ingen wildcard.

## Smakebitene og bildene

- `assets/001_Kjottmeis-photos.webp` m.fl. (751 × 1051) er BoardGamesMaker-filene fra Fuglekort-builder (`ut/bgm/*.png`, 822 × 1122) beskåret 35 px på hver side. Småbildene i `assets/thumbs/` er de samme skalert til 180 × 252. `assets/bildekreditering.webp` er `ut/bgm/000?_Bildekreditering.png` uendret (skriptet finner den etter navn; fra desember 2026 er den 000b).
- Sist bygget fra Fuglekort-builder 5b83249 (8. desember 2026). Kommer det nye foto til 001–004 eller 006, bygg dem på nytt og oppdater fotokrediteringen under «Kilder og fotografer» i `index.html`.
- Hjemmesiden viser bare ekte bilder. Illustrasjonene er fjernet fra hjemmesiden (ikke fra appen i `/app/`).

## Bestillingslisten

Folk setter seg på listen i bestillingsdialogen på forsiden uten å betale. hagefugler.no og fuglekort.no bruker samme Supabase-prosjekt og samme tabell, så alle påmeldinger havner i én liste og telleren er felles. SQL-fila trenger ikke kjøres på nytt for hagefugler.no. Pris, frakt og mål står øverst i den nye delen av `app.js` (`PRICE`, `SHIPPING`, `GOAL`, `MAX`) og i vilkårene og SQL-fila (visningen `vipps_krav`). Endrer du dem, endrer du alle tre stedene.

Skjemaet spør bare om navn, e-post, mobil, antall og levering. Adressen spør du om på e-post når det blir trykk (se `mangler_adresse` i `vipps_krav`). Det krever versjon 3 av SQL-fila: kjør den på nytt, eller bare `alter table public.forhandsbestillinger drop constraint if exists adresse_ved_post;`, før endringen publiseres. Ellers avvises påmeldinger med post.

Tellerne vises på forsiden, i bestillingsdialogen og på takkeskjermen, men bare for en versjon med minst `SHOW_FROM` (25) bestilte kortstokker, så ingen ser «3 av 100» og tror at ingen vil ha esken. Fra halvveis teller de ned («64 bestilt · 36 igjen»). Under terskelen står det «Du er blant de første på listen» på takkeskjermen. Vilkårene nevner 25; endrer du `SHOW_FROM`, endre dem også.

- **Oppsett:** Supabase → SQL Editor → lim inn `supabase/forhandsbestillinger.sql` → Run. Må gjøres før endringen publiseres, ellers virker ikke skjemaet. Fila kan kjøres på nytt, og flytter påmeldinger fra den første versjonen (ett antall og én versjon) over til antall per versjon.
- **Se lista:** Supabase → Table Editor → `vipps_krav`. Viser navn, mobil, antall av hver versjon, levering, `mangler_adresse`, beløp per versjon (antall × 199 kr), frakt (76 kr ved post, 69 kr for påmeldinger før endringen 12. desember 2026), `belop_begge` og adresse.
- **Oversikt:** Supabase → Table Editor → `oversikt` (én linje med påmeldinger, kortstokker, nye siste 7 dager, post/henting, beløp totalt) og `oversikt_per_uke`. Bare tall. Ligger nederst i SQL-fila.
- **Tallsiden:** https://hagefugler.no/tall/ (`tall/`, `noindex`, ingen GoatCounter). Innlogging med e-post og passord i Supabase; funksjonen `tall_oversikt()` i `supabase/tall.sql` gir bare tall, og bare til post.fuglekort@gmail.com (bekreftet, ikke anonym). Brukeren lages i Supabase → Authentication → Users → Add user, med «Auto Confirm User».
- **Besøk på tallsiden:** Edge-funksjonen `besokstall` (`supabase/functions/besokstall/index.ts`, `verify_jwt` av fordi den sjekker innloggingen selv) henter tall fra GoatCounter-API-et med hemmeligheten `GOATCOUNTER_TOKEN` (Supabase → Edge Functions → Secrets; nøkkel med «Read statistics» fra GoatCounter → brukeren → API). Endres koden, rull den ut på nytt i Supabase.
- **QR-kortet:** `appen/index.html` (hagefugler.no/appen) er adressen på QR-kortet i kortstokken og må alltid finnes. Android sendes til Google Play, iPhone får Hjem-skjerm-veiledningen, PC og annet får begge valgene. Telles som `/appen` i GoatCounter, før videresendingen.
- **Besøkstall:** GoatCounter, https://jmyosl.goatcounter.com. Skriptet står i `<head>` på forsiden, `vilkar/` og `personvern/` (ikke `/app/` eller `embed.html`). Hendelser: `bestill-apnet`, `bestilling-sendt`, `app-iphone`, `app-iphone-apne`, `app-google-play`. Ingen informasjonskapsler, så ikke noe samtykkebanner. Står i personvernerklæringen under «Besøkstall».
- **Adresser ved trykk:** de med `mangler_adresse` = true skal ha kortene i posten, men har ikke gitt adresse. Spør dem på e-post sammen med beskjeden om trykk, og legg adressen inn i tabellen `forhandsbestillinger`.
- **Mål:** 100 kortstokker. Fra 8. desember 2026 kan bare versjonen med ekte bilder bestilles (opptil 20 per påmelding); skjemaet sender alltid `antall_illustrasjoner` = 0. Kolonnen og påmeldinger fra før med illustrasjoner står urørt i tabellen.
- **Vipps-krav:** send betalingsforespørsel fra Vipps' bedriftsportal til mobilnummeret. Blir begge versjonene trykket, bruk `belop_begge`. Blir bare én trykket, bruk beløpet for den versjonen + `frakt`.
- **Status:** endre `status` i tabellen `forhandsbestillinger` til `betalt`, `sendt` eller `trukket`. Trukne påmeldinger telles ikke med.
- **Sletting:** påmeldinger som ikke er trykket etter 12 måneder skal slettes, og alt slettes hvis det ikke blir trykk. SQL-en står nederst i fila.
- **Nettsiden** kan bare legge inn påmeldinger og hente telleren. Navn, e-post, mobil og adresse kan ikke leses derfra.

## Bekreftelse på e-post

Hver ny påmelding får en bekreftelse fra post.fuglekort@gmail.com. Det er ett skript og én webhook for begge nettstedene, så teksten (nå «Hagefugler» og hagefugler.no) gjelder også påmeldinger fra fuglekort.no. Supabase sender påmeldingen til et Google Apps Script i den kontoen, og skriptet sender e-posten med Gmail (høyst 100 mottakere per dag).

1. **Skriptet:** logget inn som post.fuglekort@gmail.com → script.google.com → Nytt prosjekt → lim inn `google-apps-script/bekreftelse.gs` → sett `HEMMELIG` til en lang, tilfeldig kode → lagre.
2. **Tillatelse og test:** velg `testEpost` i funksjonslisten → Kjør → gi tillatelse. En testbekreftelse kommer til post.fuglekort@gmail.com.
3. **Publiser:** Distribuer → Ny distribusjon → Nettapp → Kjør som: meg → Hvem har tilgang: Alle → Distribuer. Kopier adressen som slutter på `/exec`.
4. **Webhook i Supabase:** Database → Webhooks → ny webhook på tabellen `forhandsbestillinger`, hendelse Insert, HTTP Request, POST til `<adressen>?hemmelig=<koden>`, tidsavbrudd 5000 ms.

Endrer du skriptet senere: Distribuer → Administrer distribusjoner → rediger → Ny versjon. Da beholder du samme adresse.

## Søk og deling

- `favicon.ico`, `icon-192.png` og `apple-touch-icon.png` i roten er laget fra appikonet (`app/icons/icon-512.png`). Google viser favorittikonet ved søkeresultatet.
- Forsiden har strukturerte data (`WebSite`, navn «Hagefugler») og Open Graph-tagger. Delingsbildet er `assets/deling.jpg` (1200 × 630).
- `sitemap.xml` og `robots.txt` ligger i roten. Forsiden, vilkårene og personvernerklæringen har `rel="canonical"` til hagefugler.no. `embed.html` har `noindex`.
