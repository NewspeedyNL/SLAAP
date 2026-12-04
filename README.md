<p align="center"><img src="icons/icon-192.png" width="96" alt="Slaap-logo"></p>

# Slaap

**S**amen **L**euke **A**vond **A**ctiviteiten **P**ret. Elke avond één rustige activiteit voor het halfuurtje voor het slapengaan, passend bij de leeftijd van je kinderen (2 tot 14 jaar).

**Live: https://slaap.gelukspoor.nl** · Familie: [Gelukspoor](https://github.com/NewspeedyNL/gelukspoor) en [Vonk](https://github.com/NewspeedyNL/vonk)

## Hoe het werkt
1. Je vult je kinderen in met naam en geboortemaand. De leeftijd groeit vanzelf mee. Daarna beantwoord je 4 vragen: tijd, hoe het inslapen gaat, wat werkt en wat liever niet.
2. 's Avonds kies je wie er meedoet, hoeveel tijd je hebt (5 tot 30 min) en waar jullie zin in hebben. Je trekt een kaart die bij **alle** kinderen past. Liggen de leeftijden te ver uit elkaar, dan krijg je een kaart voor de jongste en helpt de oudste.
3. Na afloop geeft elk kind een smiley en zeg je of het inslapen rustig ging. Daar leert de app van, per kaart en per kenmerk.

Soorten: 📖 Verhalen · 💬 Praten · 🌙 Rust · 🎨 Creatief · 🎲 Stille spelletjes · 🤗 Knuffel, plus 💛 eigen kaarten. De volledige uitleg staat in de app (Meer → Uitleg) en in `uitleg.js`.

## Rustig beginnen
`kern/comfort.js` met `niveauVan` in `engine.js` (niveau 1 rustig, 2 wat drukker of anders). Eerste week alleen niveau 1; grens-check voor de ouder met voorbeeldkaarten passend bij de leeftijden; na 3 kaarten "Past dit bij jullie?"; daarna af en toe een uitdaging die het plafond verhoogt als de kinderen het leuk vonden en goed sliepen.

## Kaarten
259 kaarten, gebaseerd op onderzoek naar slaaprituelen en ontspanning bij kinderen (zie [ONDERZOEK.md](ONDERZOEK.md)). De tests bewaken de dekking:
- elke leeftijd van 2 t/m 14 jaar heeft minstens 50 kaarten (2 jaar: 57, 8 jaar: 186);
- elke soort heeft kaarten voor peuters (3), schoolkinderen (8) en tieners (13);
- broers en zussen samen (bijvoorbeeld 3+6, 5+9, 7+12, 10+14) hebben minstens 60 gedeelde kaarten.

Antwoorden in de vragenlijst sturen de keuze. Bij "bang in het donker" komen er minder zaklampkaarten en meer geruststellende kaarten. Bij "druk" of "piekeren" komen er meer kaarten met ademen en rust, en minder actieve kaarten.

## Privacy
Geen server, geen accounts, geen tracking. **Begin daarom op het apparaat waarmee je blijft werken**; overstappen kan met een back-up. Namen, geboortemaanden en het logboek staan alleen op het apparaat (IndexedDB `slaap`). De back-up is een JSON-bestand, met een herinnering na 30 dagen.

## Code
Geen build-stap en geen dependencies.

| Bestand | Wat |
|---|---|
| `cards.js` | kaarten (`soort\|titel\|leeftijd\|min\|energie\|opdracht\|nodig\|tags`). **Alleen onderaan toevoegen**: het nummer is de regelpositie. |
| `logic.js` | leeftijd, kaart kiezen (leeftijd, tijd, soort, recent), statistiek, back-up-herinnering |
| `engine.js` | gezinsprofiel → gewichten, leren van smileys |
| `vragenlijst.js` | vragen voor de ouder, controle van de kinderen, profiel |
| `uitleg.js` | handleiding in de app |
| `store.js` | IndexedDB |
| `app.js` / `app.html` | UI |

```bash
npm test   # unit tests (Node 22), draaien ook op GitHub Actions
```

Na elke wijziging: `npm run versie` (zie Onderhoud).

## Hosting
GitHub Pages vanaf `main` / `(root)`. Het bestand `CNAME` koppelt de repo aan slaap.gelukspoor.nl. De DNS staat bij TransIP: een CNAME-record `slaap` naar `newspeedynl.github.io.`

## Meedoen
Eenmansproject. Vooral welkom: kaarten voor peuters en tieners, en een blik van pedagogen of slaapcoaches op de kaarten per leeftijd. Open een issue of mail naar info@gelukspoor.nl.

## Voor professionals
Fysiotherapeuten, POH-GGZ, coaches, pedagogen en anderen mogen de apps en kaarten gratis met cliënten gebruiken, ook in een betaalde praktijk, en kaarten printen voor hun eigen cliënten. Verkopen of opnemen in een betaald product kan alleen in overleg. Uitleg: https://gelukspoor.nl/professionals.html

## Licentie
Code: MIT (`LICENSE`). Kaartteksten en uitleg: CC BY-NC-SA 4.0, met extra toestemming voor professionals om de kaarten met cliënten te gebruiken (`LICENSE-INHOUD.md`). Namen en logo's zijn niet vrijgegeven.

## Onderhoud en gedeelde kern
`kern/` is gelijk in Gelukspoor, Vonk en Slaap: kaartstijl en -interactie (`kaart.css`, `kaart.js`), basis-CSS (`basis.css`), IndexedDB (`store.js`), hulpfuncties (`util.js`), taalmotor (`i18n.js`, `taal-en.js`) en cache-versie (`swversie.mjs`). Gelukspoor heeft daarnaast `hulp.js` (crisisnummers per taal).
- Pas `kern/` alleen aan in `NewspeedyNL/gelukspoor` en kopieer het daarna naar Vonk en Slaap. Daar waarschuwt GitHub Actions (`kern-gelijk`) als een kopie afwijkt.
- Na elke wijziging: `npm run versie`. De cache-naam in `sw.js` wordt dan een hash van alle bestanden; `npm test` faalt als je het vergeet.
- Tests draaien bij elke push en maandelijks. Issues: sjablonen voor kaartideeën, feedback en fouten.

## Talen
Nederlands is de hoofdtaal. Onder Meer → Taal (en rechtsboven op de site) kies je English. Alleen de tekst op het scherm verandert: opslag (lokaal), layout en werking blijven gelijk. Vertalingen staan in `taal/en.js` (UI) en `taal/en-kaarten.js` (kaarten per nummer); de motor is `kern/i18n.js`. De test meldt kaarten zonder vertaling.
