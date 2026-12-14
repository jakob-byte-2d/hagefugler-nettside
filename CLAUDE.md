# CLAUDE.md – hagefugler-nettside

Nettstedet **https://hagefugler.no** for kortstokken og appen Hagefugler (Jakob Myking, ENK «Jakob Myking», org.nr. 938 664 641). GitHub Pages fra `main`, rot (`/`). Alt innhold er på norsk (bokmål). README.md har detaljene om hver fil; denne fila er det du må vite før du endrer noe.

## Slik jobber Jakob

- Han ber ofte om en plan først: «Hvordan har du tenkt å gjøre dette? Ikke endre noe enda.» Da svarer du med planen og venter på «Gjør dette».
- Leveres med egen gren → pull request → slå sammen («Slå sammen»). Ikke push rett til `main` uten at han ber om det.
- Test lokalt (`python3 -m http.server` + Playwright/Chrome, mobil 390 px og PC) før push. Se etter feil i konsollen og filer som mangler.
- Han leser på mobil: korte svar, ingen lange forklaringer.
- Skriftstørrelse på PC: egen blokk `@media(min-width:761px)` nederst i `style.css` (fra 14. desember 2026) gjør småteksten større. Ny småtekst må også inn der.

## Faste regler

- **`/appen/` må alltid finnes.** Adressen hagefugler.no/appen står som QR-kode på et kort i den trykte kortstokken (fra desember 2026). Siden sender Android til Google Play, viser iPhone veiledningen for Hjem-skjermen og viser begge valgene ellers, og teller besøket i GoatCounter som `/appen`. Innholdet kan endres når appen endres, men adressen må stå.
- **Ikke endre `/app/` eller `/.well-known/`.** `/app/` er bygget av `build.py --play` i repoet `fuglekort` (appen har fortsatt illustrasjoner; det er riktig). Kopien her har bare to egne endringer (personvernlenkene og `cards/000a.webp`, se README).
- **Bare ekte bilder på hjemmesiden** (fra 8. desember 2026). Ingen illustrasjoner i smakebitene, 3D-esken eller bestillingen. Bestillingen sender alltid `antall_illustrasjoner` = 0.
- **Fotografiene av de fysiske kortene** (`assets/fysisk-*.webp`: bord, det første bildet, gjeninnsatt 14. desember 2026; hand-3 (Jakobs bilde fra 11. desember 2026, beskåret og lysnet 14. desember) og vindu (Jakobs bilde fra 11. desember 2026); og delingsbildet `assets/deling-foto.jpg`). Feltet heter «Slik ser de ut (prototype)» er ekte bilder og skal ikke endres.
- **Behold** e-posten post.fuglekort@gmail.com og pakkenavnet `no.fuglekort.hagefugler`.
- **Tittelen** «hagefugler.no — Naturen på hånden» skal stå som den er (Jakob har valgt det).
- **Versjonsnummer:** endrer du CSS eller JS, sett opp `?v=` der fila lastes: `style.css?v=` og `app.js?v=` i `index.html`, `hagefugler-box.js?v=` i `app.js` og `embed.html`.
- **Vilkår og personvern:** endres noe der, oppdater «Sist endret»-datoen. De vedlikeholdes bare her (fuglekort.no videresender hit).
- Ord: kortstokken heter **Hagefugler**; skriv «fugler» og «eske» heller enn «kort» der det går (Jakob vil ikke ha «kort» for mange ganger).

## Hvor ting ligger

- `index.html`, `app.js`, `style.css`, `hagefugler-box.js` (3D-esken som web component): forsiden, smakebitene, «Mer om Hagefugler», bestillingsdialogen.
- `assets/cards.json`: de fem smakebitene (001, 002, 003, 004, 006), bare `photos`.
- `vilkar/`, `personvern/` (stil i `side.css`), `embed.html` (bare esken, `noindex`).
- `google-apps-script/bekreftelse.gs`: kopi av bekreftelses-e-posten. Den ekte ligger i Apps Script på post.fuglekort@gmail.com med en hemmelig kode som ikke er i repoet. Etter endring her må Jakob lime den inn og lage ny versjon selv.
- `supabase/forhandsbestillinger.sql`: bestillingslisten. Supabase-prosjektet heter **Fuglekort** (id `qfustbltxgbpwsntcrpd`). Nettsiden kan bare legge inn påmeldinger og lese telleren (`forhandsbestilling_status`); Jakob ser lista i `vipps_krav`. Ikke endre eller slett påmeldinger uten at han ber om det.
- Besøkstall: GoatCounter (jmyosl.goatcounter.com) på forsiden, vilkår og personvern. Bestillinger oppsummert i Supabase-visningene `oversikt` og `oversikt_per_uke`. Se README. Privat tallside: `tall/` (hagefugler.no/tall/) med `supabase/tall.sql`.
- Søk: `favicon.ico`, `icon-192.png`, `apple-touch-icon.png`, `robots.txt`, `sitemap.xml`, strukturerte data (`WebSite`, «Hagefugler») og Open Graph i `<head>`. Search Console: domeneeiendommen hagefugler.no er bekreftet.

## Verktøy (`verktoy/`)

- `bygg_smakebiter.py <Fuglekort-builder/ut/bgm>`: smakebitene, småbildene i `assets/thumbs/` og `assets/bildekreditering.webp` fra BoardGamesMaker-filene. Bygg Fuglekort-builder først (`python3 bygg.py --uten-pdf`). Oppdater så fotokrediteringen i `index.html` («Kilder og fotografer») hvis fotograf eller lisens er ny.
- `lag_delingsbilde.py [chrome]`: `verktoy/deling.html` → `assets/deling.jpg` (1200 × 630). Brukes ikke lenger: delingsbildet er nå fotografiet `assets/deling-foto.jpg` (fra 11. desember 2026).

## Andre repoer (jakob-byte-2d)

- `Fuglekort-builder` (privat): kortfabrikken. Regnearket, fotoene (`bilder_foto_ny/` med `kreditering.csv`), trykkfiler og appbilder.
- `fuglekort`: kildekoden til appen (`build.py`). Appen er på Google Play og på hagefugler.no/app.
- `fuglekort_nettside`: fuglekort.no, oversikten over kortstokk-serien (Hagefugler er ute, flere «kommer»). Play-appen (TWA) åpner fuglekort.no/app, så det nettstedet må stå.

## Åpne punkter (desember 2026)

- Ikon og navnet «Hagefugler» i Google-søket er riktig satt opp, men Google har ikke vist dem ennå.
- Forslag: én side per fugl, bygget fra kortdataene, for flere treff i søk.
- To påmeldinger fra før har bestilt illustrasjoner. Skal stå urørt.
