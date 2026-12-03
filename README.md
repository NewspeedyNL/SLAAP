# Slaap ☾

**S**amen **L**euke **A**vond **A**ctiviteiten **P**ret. Elke avond één rustige activiteit voor het halfuurtje voor het slapengaan, passend bij de leeftijd van je kinderen (2 tot 14 jaar). Een aftakking van [Gelukspoor](https://github.com/NewspeedyNL/gelukspoor).

Live: **https://slaap.gelukspoor.nl** (onderdeel van [Gelukspoor](https://gelukspoor.nl))

## Hoe het werkt
1. Je vult je kinderen in (naam + geboortemaand) en 4 korte vragen: tijd, hoe het inslapen gaat, wat werkt en wat liever niet.
2. 's Avonds kies je wie er meedoet, hoeveel tijd je hebt en waar jullie zin in hebben. Je trekt een kaart die bij **alle** kinderen past. Liggen de leeftijden te ver uit elkaar, dan krijg je een kaart voor de jongste en helpt de oudste.
3. Na afloop geeft elk kind een smiley en zeg je of het inslapen rustig ging. Daarmee leert de app welke kaarten en soorten bij jullie werken.

Soorten: Verhalen 📖 · Praten 💬 · Rust 🌙 · Creatief 🎨 · Stille spelletjes 🎲 · Knuffel 🤗, plus je eigen kaarten 💛.

## Code (geen build, geen dependencies)
| Bestand | Wat |
|---|---|
| `cards.js` | 144 kaarten in tekstformaat (`soort\|titel\|leeftijd\|min\|energie\|opdracht\|nodig\|tags`). **Alleen onderaan toevoegen**: het nummer is de regelpositie. |
| `logic.js` | leeftijd, kaart kiezen (leeftijd, tijd, soort, recent), statistiek |
| `engine.js` | gezinsprofiel → gewichten, leren van smileys |
| `vragenlijst.js` | ouder-vragen, controle kinderen, profiel |
| `store.js` | IndexedDB (`slaap`) |
| `app.js` / `app.html` | UI |

`npm test` draait de unit tests (Node 22). Ze lopen ook automatisch op GitHub Actions. De test controleert onder meer dat elke leeftijd van 2 t/m 14 minstens 30 kaarten heeft.

Verhoog na elke wijziging `CACHE` in `sw.js` (`slaap-v2`, …).

## Hosten
Settings → Pages → Deploy from a branch → `main` / `(root)`.

### Eigen domein
Het bestand `CNAME` koppelt deze repo aan zijn subdomein van gelukspoor.nl. DNS (bij TransIP): CNAME-record met de naam van de app → `newspeedynl.github.io.`
