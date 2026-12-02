// Engine: gezinsprofiel -> kaartgewichten, en leren van feedback. Pure functies.
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

export function deriveTags(card) {
  const t = new Set([`cat:${card.cat}`, `en:${card.energie || 1}`]);
  const m = card.min ?? 10;
  t.add(m <= 5 ? "size:kort" : m <= 15 ? "size:mid" : "size:lang");
  for (const x of card.tags || []) t.add(x);
  if (/telefoon/.test(card.nodig || "")) t.add("telefoon");
  return t;
}

// Wat helpt bij hoe het inslapen gaat.
const INSLAPEN = { druk: ["druk"], piekeren: ["piekeren", "cat:P"], bang: ["bang"], laat: ["druk", "cat:R"] };

export function gewicht(card, profiel, learned = {}) {
  if ((learned.retired || []).includes(card.nr)) return 0;
  const tags = deriveTags(card);
  let w = 1;
  if (profiel) {
    for (const n of profiel.nooit || []) if (tags.has(n)) return 0;
    for (const s of profiel.inslapen || []) if ((INSLAPEN[s] || []).some((x) => tags.has(x))) w *= 1.6;
    if ((profiel.inslapen || []).includes("bang") && tags.has("donker")) w *= 0.3;
    if ((profiel.inslapen || []).some((s) => s === "druk" || s === "laat") && tags.has("en:2")) w *= 0.5;
    if ((profiel.werkt || []).includes(card.cat)) w *= 1.5;
  }
  for (const tg of tags) if (learned.tag?.[tg]) w *= learned.tag[tg];
  if (learned.card?.[card.nr]) w *= learned.card[card.nr];
  return clamp(Math.round(w * 1000) / 1000, 0, 10);
}

export const gewichten = (cards, profiel, learned) => Object.fromEntries(cards.map((c) => [c.nr, gewicht(c, profiel, learned)]));

/**
 * Verwerk feedback. fb = { scores: { kindId: -1..2 }, rustig: true|false|null, nooit: bool }.
 * Geeft een nieuw learned-object terug (muteert niet).
 */
export function verwerkFeedback(learned, card, fb) {
  const L = { tag: { ...(learned.tag || {}) }, card: { ...(learned.card || {}) }, retired: [...(learned.retired || [])] };
  const s = Object.values(fb.scores || {}).filter((x) => Number.isFinite(x));
  const gem = s.length ? s.reduce((a, b) => a + b, 0) / s.length : 0.5;
  const u = clamp((gem - 0.5) / 1.5, -1, 1) + (fb.rustig === true ? 0.3 : fb.rustig === false ? -0.3 : 0);
  const tags = [...deriveTags(card)];
  for (const t of tags) L.tag[t] = clamp(Math.round((L.tag[t] ?? 1) * Math.exp((0.3 * u) / tags.length) * 1000) / 1000, 0.3, 3);
  L.card[card.nr] = clamp(Math.round((L.card[card.nr] ?? 1) * Math.exp(0.5 * u) * 1000) / 1000, 0.15, 3);
  if (fb.nooit && !L.retired.includes(card.nr)) L.retired.push(card.nr);
  return L;
}
