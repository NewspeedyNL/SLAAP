import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CARDS } from "../cards.js";
import { niveauVan, gewichten, standaardPlafond } from "../engine.js";
const lees = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");

test("niveau: elke kaart 1-3, rustige kaarten zijn de grote meerderheid, actief is nooit niveau 1", () => {
  for (const c of CARDS) assert.ok([1, 2, 3].includes(niveauVan(c)), c.titel);
  assert.ok(CARDS.filter((c) => niveauVan(c) === 1).length >= 200);
  assert.ok(CARDS.filter((c) => c.energie === 2).every((c) => niveauVan(c) >= 2));
  for (const l of [2, 5, 8, 12, 14]) assert.ok(CARDS.filter((c) => niveauVan(c) === 1 && l >= c.lftMin && l <= c.lftMax).length >= 20, "leeftijd " + l);
});

test("gewichten: kaarten boven het maximum krijgen 0", () => {
  const w = gewichten(CARDS, null, {}, 1);
  assert.ok(CARDS.every((c) => (niveauVan(c) > 1 ? w[c.nr] === 0 : w[c.nr] > 0)));
});

test("standaardplafond: druk of laat inslapen = voorzichtig", () => {
  assert.equal(standaardPlafond({ inslapen: ["druk"] }), 1);
  assert.equal(standaardPlafond({ inslapen: [] }), 2);
});

test("app: grens-check, check na 3 kaarten, uitdaging en back-up van comfort", () => {
  const app = lees("app.js");
  for (const re of [/screenGrens/, /checkNodig\(/, /verwerkUitdaging\(/, /comfort: await kvGet\("comfort"/, /"comfort"\]\) if/, /id="next">Andere kaart/]) assert.match(app, re);
  assert.ok(lees("sw.js").includes('"kern/comfort.js"'));
});
