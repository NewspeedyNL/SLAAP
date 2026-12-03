// Pure logica zonder DOM, getest met node --test.

export const STYLE = {
  V: { kleur: "#3B4A8C", icoon: "📖" }, P: { kleur: "#2E7D6B", icoon: "💬" }, R: { kleur: "#5C4B8A", icoon: "🌙" },
  C: { kleur: "#C26A1B", icoon: "🎨" }, S: { kleur: "#1E7FA8", icoon: "🎲" }, K: { kleur: "#B23A68", icoon: "🤗" },
  E: { kleur: "#B08D2E", icoon: "💛" },
};

export const TIJDEN = [[5, "5 min"], [10, "10 min"], [15, "15 min"], [20, "20 min"], [30, "30 min"]];
export const DEFAULT_CTX = { kids: [], tijd: 15, soort: "*" };

/** Leeftijd in hele jaren uit "YYYY-MM". */
export function leeftijd(geboren, now = new Date()) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(geboren || ""));
  if (!m) return null;
  let a = now.getFullYear() - +m[1];
  if (now.getMonth() + 1 < +m[2]) a--;
  return Math.max(0, a);
}

/** Kaarten zonder leeftijd (eigen kaarten) passen altijd. */
export const pastLeeftijd = (c, lfts) => c.lftMin == null || lfts.every((l) => l >= c.lftMin && l <= c.lftMax);
export const pastJongste = (c, lfts) => c.lftMin == null || !lfts.length || (Math.min(...lfts) >= c.lftMin && Math.min(...lfts) <= c.lftMax);

export function pastNu(c, ctx) {
  if (c.min != null && c.min > ctx.tijd) return false;
  if (ctx.soort && ctx.soort !== "*" && c.cat !== ctx.soort) return false;
  return pastLeeftijd(c, ctx.lfts || []);
}

/**
 * Kies een kaart voor vanavond. ctx = { lfts, tijd, soort }.
 * Past niets bij iedereen, dan een kaart voor de jongste (de oudste helpt): relaxed = "jongste".
 * Past ook dat niet (bijv. tijd of soort te krap), dan worden tijd en soort losgelaten: relaxed = "ruim".
 */
export function kiesKaart(cards, { ctx, weights = null, recent = [], skip = [], rng = Math.random } = {}) {
  const w = (c) => (weights ? weights[c.nr] ?? 1 : 1);
  const rec = new Set(recent), sk = new Set(skip);
  const base = cards.filter((c) => !sk.has(c.nr) && w(c) > 0);
  const lfts = ctx.lfts || [];
  const tijdOk = (c) => c.min == null || c.min <= ctx.tijd;
  let relaxed = false;
  let fit = base.filter((c) => pastNu(c, ctx));
  if (!fit.length) { fit = base.filter((c) => tijdOk(c) && (ctx.soort === "*" || c.cat === ctx.soort) && pastJongste(c, lfts)); relaxed = "jongste"; }
  if (!fit.length) { fit = base.filter((c) => pastJongste(c, lfts)); relaxed = "ruim"; }
  if (!fit.length) return { card: null, relaxed: false };
  const ws = fit.map((c) => w(c) * (rec.has(c.nr) ? 0.25 : 1));
  let r = rng() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < fit.length; i++) { r -= ws[i]; if (r < 0) return { card: fit[i], relaxed }; }
  return { card: fit[fit.length - 1], relaxed };
}

/** Aantal kaarten dat past bij één leeftijd. */
export const dekking = (cards, lft) => cards.filter((c) => pastLeeftijd(c, [lft])).length;

/** Kaartnummers van de laatste `dagen` dagen (om herhaling te dempen). */
export function recenteNrs(logs, now = Date.now(), dagen = 14) {
  return logs.filter((l) => now - new Date(l.datum).getTime() < dagen * 864e5).map((l) => l.nr);
}

export const SCORES = [[2, "😍", "Heerlijk"], [1, "🙂", "Leuk"], [0, "😐", "Ging wel"], [-1, "🙁", "Niks"]];
export const gemiddelde = (xs) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null);

/** Gemiddelde score per soort, eventueel voor één kind. Beste eerst. */
export function soortStats(logs, kidId = null) {
  const by = {};
  for (const l of logs) {
    const s = Object.entries(l.scores || {}).filter(([k]) => !kidId || k === kidId).map(([, v]) => v);
    if (s.length) (by[l.cat] ??= []).push(...s);
  }
  return Object.entries(by).map(([cat, s]) => ({ cat, n: s.length, gem: gemiddelde(s) })).sort((a, b) => b.gem - a.gem || b.n - a.n);
}

/** Favoriete kaarten van één kind (gemiddelde score >= 1), beste eerst. */
export function favorieten(logs, kidId, n = 5) {
  const by = {};
  for (const l of logs) if (l.scores?.[kidId] != null) (by[l.nr] ??= { nr: l.nr, titel: l.titel, cat: l.cat, s: [] }).s.push(l.scores[kidId]);
  return Object.values(by).map((x) => ({ ...x, gem: gemiddelde(x.s) })).filter((x) => x.gem >= 1).sort((a, b) => b.gem - a.gem || b.s.length - a.s.length).slice(0, n);
}

export const isoDag = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };

export function validBackup(obj) {
  return !!obj && obj.app === "slaap" && Array.isArray(obj.logs) && Array.isArray(obj.custom);
}

/** Back-up-herinnering: vanaf 5 logboekregels, als er nog nooit of meer dan `dagen` geleden een back-up is gemaakt. */
export function backupNodig(aantalLogs, laatste, now = Date.now(), dagen = 30) {
  if (aantalLogs < 5) return false;
  return !laatste || now - new Date(laatste).getTime() > dagen * 864e5;
}
