# Praat-dieet

Houd je eten bij door het in te spreken. Zeg bijvoorbeeld *"2 sneetjes brood en 2 gekookte eieren, voeg toe"* en de app rekent calorieën, eiwit, koolhydraten en vet voor je uit.

**Open de app:** https://arjenaea-art.github.io/praat-dieet/

## Wat kan het

- **Inspreken met één knop**: tik op de microfoon, praat, en na een korte stilte rekent de app het uit. Eindig met "voeg toe" om direct op te slaan. Met slimme modus zie je live wat je zegt (Gemini Live) en neemt de app je stem ook zelf op als reserve; dat werkt ook betrouwbaar in de app op je iPhone-beginscherm. Zonder slimme modus gebruikt hij de spraakherkenning van je browser, die op iPhone niet altijd werkt vanaf het beginscherm.
- **Gratis en offline**: een ingebouwde lijst van bijna 200 gangbare Nederlandse producten (ruim 800 zoekwoorden) en porties (sneetje, plak, glas, handje, bord…).
- **Aanpassen door te praten**: "geen banaan", "150 gram havermout", "en nog een appel". Of pas de grammen per product aan.
- **Eerdere maaltijden overnemen**: "hetzelfde ontbijt als gisteren" of "wat ik dinsdag als lunch had, maar zonder banaan". Of tik op **Naar vandaag** bij een oude dag.
- **Eigen producten**: kent de app iets niet, dan vul je het één keer in en onthoudt hij het.
- **Dagdoelen**: kies je calorieën en een verdeling, de grammen eiwit, koolhydraten en vet worden automatisch berekend.
- **Slimme modus (aanbevolen, gratis)**: met een eigen Google Gemini-sleutel verstaat de app je spraak veel beter, snapt hij lange en losse zinnen, en kun je **foto's** van je bord maken.

Alles staat alleen op je eigen telefoon. Iedereen die de app opent, heeft zijn eigen dagboek. Maak af en toe een back-up via **Back-up**. Met **Kopieer dagboek** zet je de laatste 60 dagen op je klembord om in een andere app te plakken.

## Doorsturen naar je eigen spreadsheet (optioneel)

Onder **Doorsturen** plak je de link van een eigen Google Apps Script. Daarna gaat elke gewijzigde dag vanzelf naar je eigen Google-spreadsheet. Het script staat in [`koppeling/Koppeling.gs`](koppeling/Koppeling.gs):

1. Maak een lege Google-spreadsheet en zet in rij 1: `datum`, `bijgewerkt`, `gegevens`.
2. Kies **Extensies > Apps Script**, vervang alles door het script en sla op.
3. Kies **Implementeren > Nieuwe implementatie > Web-app**. Uitvoeren als: **ik**. Toegang: **iedereen**.
4. Kopieer de link die eindigt op `/exec` en plak hem in de app.

De link is een geheim: wie hem heeft, kan in je spreadsheet schrijven. Lezen kan er niet mee.

## Op je telefoon zetten

- **iPhone**: open de link in **Safari** → tik op **Deel** → **Zet op beginscherm**.
- **Android**: open de link in **Chrome** → **⋮** → **App installeren** (of **Toevoegen aan startscherm**).

## Slimme modus aanzetten (gratis)

1. Ga naar https://aistudio.google.com/apikey en log in met je Google-account.
2. Tik op **Create API key** en kopieer de sleutel.
3. Open in de app **Slimme modus**, plak de sleutel en tik op **Opslaan & testen**.

De sleutel blijft alleen op je eigen apparaat. In de gratis versie mag Google verzoeken gebruiken om hun producten te verbeteren.

## Voor ontwikkelaars

Pure HTML/JS, geen build-stap.

- `index.html` — de app
- `foods.js` — voedingsdatabase (waarden per 100 g, standaardporties)
- `parser.js` — zet gesproken zinnen om in producten en hoeveelheden
- `sw.js`, `manifest.webmanifest`, `icons/` — installeerbaar en offline

Voedingswaarden zijn afgeronde schattingen, geen exacte labelwaarden.
