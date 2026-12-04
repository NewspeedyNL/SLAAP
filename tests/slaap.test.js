import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { CARDS, CATS } from "../cards.js";
import { leeftijd, pastLeeftijd, kiesKaart, dekking, recenteNrs, soortStats, favorieten, validBackup } from "../logic.js";
import { deriveTags, gewicht, gewichten, verwerkFeedback } from "../engine.js";
import { VRAGEN, volgende, kindFout, profiel } from "../vragenlijst.js";

const lees = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const rngVast = (x) => () => x;

// ---------- kaarten ----------
test("kaarten: geldige velden, unieke titels en nummers", () => {
  const cats = new Set(CATS.map((c) => c.id));
  assert.equal(new Set(CARDS.map((c) => c.titel)).size, CARDS.length);
  CARDS.forEach((c, i) => {
    assert.equal(c.nr, i + 1);
    assert.ok(cats.has(c.cat), c.titel);
    assert.ok(c.lftMin >= 2 && c.lftMax <= 14 && c.lftMin <= c.lftMax, c.titel);
    assert.ok(c.min > 0 && c.min <= 30, c.titel);
    assert.ok([1, 2].includes(c.energie), c.titel);
    assert.ok(c.opdracht.length > 20, c.titel);
  });
});

test("dekking: minstens 250 kaarten, en elke leeftijd van 2 t/m 14 heeft er minstens 50", () => {
  assert.ok(CARDS.length >= 250, `${CARDS.length}`);
  for (let l = 2; l <= 14; l++) assert.ok(dekking(CARDS, l) >= 50, `${l} jaar: ${dekking(CARDS, l)}`);
});

test("dekking: elke soort heeft kaarten voor peuters, schoolkinderen en tieners", () => {
  for (const c of CATS) for (const l of [3, 8, 13]) assert.ok(CARDS.some((k) => k.cat === c.id && pastLeeftijd(k, [l])), `${c.id} ${l}`);
});

test("dekking: broers en zussen samen hebben genoeg keus", () => {
  for (const lfts of [[3, 6], [5, 9], [7, 12], [10, 14]]) assert.ok(CARDS.filter((c) => pastLeeftijd(c, lfts)).length >= 60, lfts.join("+"));
});

// ---------- leeftijd en kiezen ----------
test("leeftijd: telt de geboortemaand mee", () => {
  const nu = new Date(2026, 11, 3);
  assert.equal(leeftijd("2020-12", nu), 6);
  assert.equal(leeftijd("2021-01", nu), 5);
  assert.equal(leeftijd("2012-06", nu), 14);
  assert.equal(leeftijd("", nu), null);
  assert.equal(leeftijd("2020-1", nu), null);
});

test("kiesKaart: past bij alle leeftijden, de tijd en de soort", () => {
  for (const x of [0, 0.3, 0.6, 0.99]) {
    const { card, relaxed } = kiesKaart(CARDS, { ctx: { lfts: [4, 7], tijd: 10, soort: "R" }, rng: rngVast(x) });
    assert.equal(relaxed, false);
    assert.equal(card.cat, "R");
    assert.ok(card.min <= 10 && pastLeeftijd(card, [4, 7]));
  }
});

test("kiesKaart: grote leeftijdsverschillen geven een kaart voor de jongste", () => {
  const { card, relaxed } = kiesKaart(CARDS, { ctx: { lfts: [2, 14], tijd: 15, soort: "*" }, rng: rngVast(0.5) });
  assert.equal(relaxed, "jongste");
  assert.ok(pastLeeftijd(card, [2]));
});

test("kiesKaart: gewicht 0 en overgeslagen kaarten komen nooit", () => {
  const weights = Object.fromEntries(CARDS.map((c) => [c.nr, c.cat === "K" ? 1 : 0]));
  const skip = CARDS.filter((c) => c.cat === "K").slice(1).map((c) => c.nr);
  const { card } = kiesKaart(CARDS, { ctx: { lfts: [6], tijd: 30, soort: "*" }, weights, skip, rng: rngVast(0.9) });
  assert.ok(!card || (card.cat === "K" && !skip.includes(card.nr)));
});

test("kiesKaart: recent gedane kaarten zijn minder kansrijk", () => {
  const pool = CARDS.filter((c) => c.cat === "P" && pastLeeftijd(c, [8]));
  const recent = pool.slice(0, -1).map((c) => c.nr);
  let laatste = 0;
  for (let i = 0; i < 200; i++) if (kiesKaart(pool, { ctx: { lfts: [8], tijd: 30, soort: "*" }, recent, rng: rngVast(i / 200) }).card.nr === pool.at(-1).nr) laatste++;
  assert.ok(laatste > 200 / pool.length, `${laatste}`);
});

test("recenteNrs: alleen de laatste 14 dagen", () => {
  const nu = Date.parse("2026-12-03T20:00:00Z");
  const logs = [{ nr: 1, datum: "2026-12-01T20:00:00Z" }, { nr: 2, datum: "2026-11-01T20:00:00Z" }];
  assert.deepEqual(recenteNrs(logs, nu), [1]);
});

// ---------- engine ----------
test("gewicht: 'liever niet' zet kaarten op 0", () => {
  const massage = CARDS.find((c) => c.titel === "Voetmassage"), tel = CARDS.find((c) => c.titel === "Muziek van nu");
  const p = { nooit: ["aanraking", "telefoon"], inslapen: [], werkt: [] };
  assert.equal(gewicht(massage, p), 0);
  assert.equal(gewicht(tel, p), 0);
  assert.ok(deriveTags(tel).has("telefoon"));
});

test("gewicht: bang in het donker dempt donker-kaarten en versterkt geruststellende", () => {
  const p = { nooit: [], inslapen: ["bang"], werkt: [] };
  const schaduw = CARDS.find((c) => c.titel === "Schaduwdieren"), veilig = CARDS.find((c) => c.titel === "Veilige plek");
  assert.ok(gewicht(schaduw, p) < 0.5);
  assert.ok(gewicht(veilig, p) > 1.5);
});

test("gewicht: wat werkt telt mee", () => {
  const c = CARDS.find((k) => k.cat === "V");
  assert.ok(gewicht(c, { werkt: ["V"] }) > gewicht(c, { werkt: [] }));
});

test("verwerkFeedback: blije kinderen maken de kaart kansrijker, 'nooit meer' zet hem uit", () => {
  const c = CARDS[0];
  const top = verwerkFeedback({}, c, { scores: { a: 2, b: 2 }, rustig: true });
  assert.ok(top.card[c.nr] > 1 && top.tag["cat:V"] > 1);
  const flop = verwerkFeedback({}, c, { scores: { a: -1 }, rustig: false });
  assert.ok(flop.card[c.nr] < 1);
  const uit = verwerkFeedback({}, c, { scores: {}, nooit: true });
  assert.equal(gewichten([c], null, uit)[c.nr], 0);
});

test("verwerkFeedback: muteert het oude object niet", () => {
  const L = { tag: { "cat:V": 1.2 }, card: {}, retired: [] };
  verwerkFeedback(L, CARDS[0], { scores: { a: 2 } });
  assert.deepEqual(L, { tag: { "cat:V": 1.2 }, card: {}, retired: [] });
});

// ---------- inzicht ----------
test("favorieten en soortStats per kind", () => {
  const logs = [
    { nr: 1, titel: "A", cat: "V", scores: { a: 2, b: -1 } },
    { nr: 1, titel: "A", cat: "V", scores: { a: 1 } },
    { nr: 2, titel: "B", cat: "R", scores: { a: 0, b: 2 } },
  ];
  assert.deepEqual(favorieten(logs, "a").map((f) => f.nr), [1]);
  assert.deepEqual(favorieten(logs, "b").map((f) => f.nr), [2]);
  assert.equal(soortStats(logs, "a")[0].cat, "V");
  assert.equal(soortStats(logs, "b")[0].cat, "R");
});

// ---------- vragenlijst ----------
test("vragenlijst: doorlopen geeft een profiel", () => {
  let a = {};
  for (let q = volgende(a); q; q = volgende(a)) a[q.id] = q.type === "multi" ? [q.o[0][0]] : q.o[0][0];
  assert.equal(Object.keys(a).length, VRAGEN.length);
  const p = profiel({ ...a, nooit: ["niets"], inslapen: ["makkelijk", "bang"] }, [{ id: "k1", naam: " Sam ", geboren: "2019-04" }]);
  assert.equal(p.kinderen[0].naam, "Sam");
  assert.deepEqual(p.nooit, []);
  assert.deepEqual(p.inslapen, ["bang"]);
});

test("kindFout: naam en geboortemaand verplicht en realistisch", () => {
  const nu = new Date(2026, 11, 3);
  assert.equal(kindFout({ naam: "Sam", geboren: "2019-04" }, nu), null);
  assert.ok(kindFout({ naam: "", geboren: "2019-04" }, nu));
  assert.ok(kindFout({ naam: "Sam", geboren: "" }, nu));
  assert.ok(kindFout({ naam: "Sam", geboren: "2027-01" }, nu));
});

// ---------- site ----------
test("back-up: alleen Slaap-back-ups", () => {
  assert.ok(validBackup({ app: "slaap", logs: [], custom: [] }));
  assert.ok(!validBackup({ app: "gelukspoor", logs: [], custom: [] }));
});

test("service worker en manifest: bestanden bestaan", () => {
  const sw = lees("sw.js");
  const files = JSON.parse(sw.match(/const FILES = (\[[^\]]*\])/)[1]);
  for (const f of files) if (f !== "./") assert.ok(existsSync(new URL("../" + f, import.meta.url)), f);
  for (const m of ["app.js", "store.js", "engine.js", "logic.js", "cards.js", "vragenlijst.js", "app.html"]) assert.ok(files.includes(m), m);
  assert.match(sw, /const CACHE = "slaap-[0-9a-z]+"/);
  const m = JSON.parse(lees("manifest.webmanifest"));
  assert.equal(m.name, "Slaap");
  for (const i of m.icons) assert.ok(existsSync(new URL("../" + i.src, import.meta.url)), i.src);
  assert.match(lees("store.js"), /DB_NAAM = "slaap"/);
});

test("geen restanten van Gelukspoor in de app", () => {
  for (const f of ["app.html", "privacy.html", "app.js", "manifest.webmanifest", "store.js"]) assert.ok(!/gelukspoor/i.test(lees(f).replaceAll("info@gelukspoor.nl", "")), f);
});

test("eigen domein: CNAME en link naar de familie", () => {
  assert.equal(lees("CNAME").trim(), "slaap.gelukspoor.nl");
  assert.match(lees("index.html"), /https:\/\/gelukspoor\.nl\//);
});

test("uitleg: secties met titel en tekst, en de app toont hem", async () => {
  const { UITLEG } = await import("../uitleg.js");
  assert.ok(UITLEG.length >= 6);
  for (const s of UITLEG) assert.ok(s.titel && s.html.length > 60, s.titel);
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  assert.match(app, /screenUitleg/);
  assert.match(app, /uitlegGezien/);
});

test("backupNodig: pas vanaf 5 regels, en na 30 dagen opnieuw", async () => {
  const { backupNodig } = await import("../logic.js");
  const nu = Date.parse("2026-12-03T12:00:00Z");
  assert.equal(backupNodig(4, null, nu), false);
  assert.equal(backupNodig(5, null, nu), true);
  assert.equal(backupNodig(9, "2026-11-20T12:00:00Z", nu), false);
  assert.equal(backupNodig(9, "2026-10-01T12:00:00Z", nu), true);
});

test("logo en iconen bestaan en staan in de pagina's", () => {
  for (const f of ["icons/logo.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"]) assert.ok(existsSync(new URL("../" + f, import.meta.url)), f);
  for (const f of ["index.html", "app.html"]) assert.match(readFileSync(new URL("../" + f, import.meta.url), "utf8"), /apple-touch-icon\.png/);
  assert.match(readFileSync(new URL("../sw.js", import.meta.url), "utf8"), /"uitleg\.js"/);
});
