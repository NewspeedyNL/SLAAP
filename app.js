import { taalKeuzeHtml, koppelTaalKeuze } from "./kern/i18n.js";
import { esc, lokaalHtml } from "./kern/util.js";
import { CATS, CARDS } from "./cards.js";
import { maakKaart } from "./kern/kaart.js";
import { gewichten, verwerkFeedback } from "./engine.js";
import { DB, kvGet, kvSet } from "./store.js";
import { VRAGEN, volgende, voortgang, kindFout, profiel as maakProfiel } from "./vragenlijst.js";
import { STYLE, TIJDEN, DEFAULT_CTX, leeftijd, kiesKaart, dekking, recenteNrs, SCORES, soortStats, favorieten, validBackup, backupNodig } from "./logic.js";
import { UITLEG } from "./uitleg.js";

// ---------- helpers ----------
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const catInfo = (id) => (id === "E" ? { id: "E", naam: "Eigen kaarten", sub: "door jullie bedacht" } : CATS.find((c) => c.id === id));
const allCards = async () => [...CARDS, ...(await DB.all("custom"))];
const fmtDate = (d) => new Date(d).toLocaleDateString("nl-NL", { weekday: "short", day: "numeric", month: "short" });
const getProfiel = () => kvGet("profiel", null);
const getLearned = () => kvGet("learned", {});
const kids = (p) => (p?.kinderen || []).map((k) => ({ ...k, lft: leeftijd(k.geboren) }));
const emoji = (v) => SCORES.find((s) => s[0] === v)?.[1] || "";
let tab = "vanavond";
let bezig = false;
const eenmalig = async (fn) => { if (bezig) return; bezig = true; try { await fn(); } finally { bezig = false; } };

function shell(html, { title = "Slaap", sub = "samen leuke avondactiviteiten pret", nav = true } = {}) {
  $("#app").innerHTML = `<header class="top"><img class="hlogo" src="icons/logo.svg" alt="">
    <h1>${esc(title)}</h1><p>${esc(sub)}</p></header><main class="fade">${html}</main>
    ${nav ? `<nav class="bottom">${[["vanavond", "🌙", "Vanavond"], ["logboek", "📔", "Logboek"], ["kids", "🧒", "Kinderen"], ["meer", "⋯", "Meer"]]
      .map(([k, i, l]) => `<button data-tab="${k}" class="${tab === k ? "on" : ""}"><span>${i}</span>${l}</button>`).join("")}</nav>` : ""}`;
  $$("[data-tab]").forEach((b) => (b.onclick = () => { tab = b.dataset.tab; route(); }));
  scrollTo(0, 0);
}
const route = () => ({ vanavond: screenVanavond, logboek: screenLogboek, kids: screenKids, meer: screenMeer })[tab]();

// ---------- welkom en instellen ----------
function screenWelkom() {
  shell(`${lokaalHtml({ app: "Slaap", wat: "je gezinsprofiel en logboek" })}<div class="panel"><b>Het halfuurtje voor het slapen</b>
    <p>Slaap geeft elke avond één rustige activiteit die past bij de leeftijd van je kinderen: een verhaal, een praatje, ademen, tekenen, een stil spelletje of knuffelen.</p>
    <p class="hint">Eerst vul je je kinderen in en 4 korte vragen. Daarna leert de app van wat jullie leuk vinden. Alles blijft op dit apparaat.</p></div>
    <button class="btn gold" id="go">Beginnen</button>`, { nav: false });
  $("#go").onclick = () => screenKinderen([], true);
}

function screenKinderen(lijst, nieuw = false) {
  const rij = (k, i) => `<div class="panel"><label class="l">Naam</label><input type="text" data-naam="${i}" value="${esc(k.naam)}">
    <label class="l">Geboortemaand</label><input type="month" data-geb="${i}" value="${esc(k.geboren)}" max="${new Date().toISOString().slice(0, 7)}">
    ${lijst.length > 1 ? `<button class="btn ghost small" data-weg="${i}">Verwijderen</button>` : ""}</div>`;
  if (!lijst.length) lijst = [{ id: "k" + Date.now(), naam: "", geboren: "" }];
  const lees = () => lijst.forEach((k, i) => { k.naam = $(`[data-naam="${i}"]`).value; k.geboren = $(`[data-geb="${i}"]`).value; });
  shell(`<p class="hint">Met de geboortemaand rekent de app steeds de juiste leeftijd uit. De kaarten zijn voor 2 tot 14 jaar.</p>
    ${lijst.map(rij).join("")}<button class="btn ghost" id="plus">+ Kind toevoegen</button><button class="btn gold" id="ok">Verder</button>
    ${nieuw ? "" : `<button class="btn ghost" id="terug">Annuleren</button>`}`, { title: "Je kinderen", sub: "wie gaat er slapen?", nav: false });
  $("#plus").onclick = () => { lees(); lijst.push({ id: "k" + Date.now(), naam: "", geboren: "" }); screenKinderen(lijst, nieuw); };
  $$("[data-weg]").forEach((b) => (b.onclick = () => { lees(); lijst.splice(+b.dataset.weg, 1); screenKinderen(lijst, nieuw); }));
  if ($("#terug")) $("#terug").onclick = route;
  $("#ok").onclick = async () => {
    lees();
    for (const k of lijst) { const f = kindFout(k); if (f) return alert(`${k.naam || "Kind"}: ${f}`); }
    const p = await getProfiel();
    if (p && !nieuw) { p.kinderen = lijst; await kvSet("profiel", p); return route(); }
    screenVraag({}, lijst);
  };
}

function screenVraag(a, lijst, hist = []) {
  const q = volgende(a);
  if (!q) return eenmalig(async () => { await kvSet("profiel", maakProfiel(a, lijst)); tab = "vanavond"; route(); });
  const v = voortgang(a); const sel = new Set();
  shell(`<div class="panel"><div class="hint">Vraag ${v.klaar + 1} van ${v.totaal}</div><b>${esc(q.t)}</b>
    <div class="opts" style="flex-direction:column">${q.o.map(([val, l]) => `<button data-v='${JSON.stringify(val)}'>${esc(l)}</button>`).join("")}</div>
    ${q.type === "multi" ? `<button class="btn" id="verder">Verder</button>` : ""}</div>
    ${hist.length ? `<button class="btn ghost" id="terug">‹ Vorige vraag</button>` : ""}`, { title: "Even afstemmen", sub: "4 korte vragen", nav: false });
  $$("[data-v]").forEach((b) => (b.onclick = () => {
    const val = JSON.parse(b.dataset.v);
    if (q.type !== "multi") return screenVraag({ ...a, [q.id]: val }, lijst, [...hist, q.id]);
    sel.has(val) ? sel.delete(val) : sel.add(val); b.classList.toggle("on", sel.has(val));
  }));
  if ($("#verder")) $("#verder").onclick = () => { if (!sel.size) return alert("Kies minstens één optie."); screenVraag({ ...a, [q.id]: [...sel] }, lijst, [...hist, q.id]); };
  if ($("#terug")) $("#terug").onclick = () => { const b = { ...a }; delete b[hist.at(-1)]; screenVraag(b, lijst, hist.slice(0, -1)); };
}

// ---------- vanavond ----------
async function screenVanavond() {
  const p = await getProfiel(); if (!p) return screenWelkom();
  const banners = await bannersHtml();
  const ks = kids(p);
  const ctx = { ...DEFAULT_CTX, tijd: p.tijd, ...(await kvGet("ctx", {})) };
  ctx.kids = ctx.kids.filter((id) => ks.some((k) => k.id === id));
  if (!ctx.kids.length) ctx.kids = ks.map((k) => k.id);
  const render = () => {
    shell(`${banners}<div class="panel"><b>Wie doet er mee?</b><div class="opts">${ks.map((k) => `<button data-kid="${k.id}" class="${ctx.kids.includes(k.id) ? "on" : ""}">${esc(k.naam)} (${k.lft})</button>`).join("")}</div></div>
      <div class="panel"><b>Hoeveel tijd?</b><div class="opts">${TIJDEN.map(([v, l]) => `<button data-t="${v}" class="${ctx.tijd === v ? "on" : ""}">${l}</button>`).join("")}</div></div>
      <div class="panel"><b>Waar hebben jullie zin in?</b><div class="opts"><button data-s="*" class="${ctx.soort === "*" ? "on" : ""}">Verras ons</button>
        ${CATS.map((c) => `<button data-s="${c.id}" class="${ctx.soort === c.id ? "on" : ""}">${STYLE[c.id].icoon} ${esc(c.naam)}</button>`).join("")}</div></div>
      <button class="btn gold" id="trek">☾ Trek een kaart</button>`, { sub: `${new Date().toLocaleDateString("nl-NL", { weekday: "long" })}avond` });
    bindBanners();
    $$("[data-kid]").forEach((b) => (b.onclick = () => { const id = b.dataset.kid; ctx.kids = ctx.kids.includes(id) ? ctx.kids.filter((x) => x !== id) : [...ctx.kids, id]; render(); }));
    $$("[data-t]").forEach((b) => (b.onclick = () => { ctx.tijd = +b.dataset.t; render(); }));
    $$("[data-s]").forEach((b) => (b.onclick = () => { ctx.soort = b.dataset.s; render(); }));
    $("#trek").onclick = async () => { if (!ctx.kids.length) return alert("Kies wie er meedoet."); await kvSet("ctx", ctx); trek(ctx, []); };
  };
  render();
}

async function trek(ctx, skip) {
  const [p, cards, logs, learned] = [await getProfiel(), await allCards(), await DB.all("logs"), await getLearned()];
  const mee = kids(p).filter((k) => ctx.kids.includes(k.id));
  const { card, relaxed } = kiesKaart(cards, { ctx: { ...ctx, lfts: mee.map((k) => k.lft) }, weights: gewichten(cards, p, learned), recent: recenteNrs(logs), skip });
  if (!card) { alert("Geen kaart gevonden. Probeer meer tijd of een andere soort."); return route(); }
  showCard(card, { ctx, skip, mee, relaxed });
}

function showCard(c, { ctx, skip, mee, relaxed }) {
  const st = STYLE[c.cat]; const ci = catInfo(c.cat);
  const lft = c.lftMin != null ? `${c.lftMin}-${c.lftMax} jaar` : "alle leeftijden";
  shell(`<div class="stage"><div class="flip" id="flip" data-icoon="${st.icoon}">
      <div class="face back" style="background:linear-gradient(160deg,${st.kleur},#0d1330)"><div style="font-size:38px;color:#FFE7A3">☾</div><div class="logo">Slaap</div>
        <div class="tap">${st.icoon} ${esc(ci.naam)}</div><div class="tap">tik om te openen</div></div>
      <div class="face frontf"><div class="hd" style="background:${st.kleur}"><small>${st.icoon} ${esc(ci.naam)}${c.nr < 1000 ? ` · #${c.nr}` : ""}</small><h2>${esc(c.titel)}</h2></div>
        <div class="bd">${esc(c.opdracht)}</div>
        <div class="chips">${[`${c.min ?? "?"} min`, lft, "nodig: " + c.nodig].map((t) => `<span class="chip" style="color:${st.kleur};border-color:${st.kleur}55">${esc(t)}</span>`).join("")}</div></div></div></div>
    ${relaxed === "jongste" ? `<div class="panel hint">De leeftijden liggen ver uit elkaar. Deze kaart past bij de jongste: laat de oudste helpen of voorlezen.</div>`
      : relaxed ? `<div class="panel hint">Niets paste precies, dus deze kaart is ruimer gekozen.</div>` : ""}
    <div id="acts" style="visibility:hidden"><button class="btn" id="klaar" style="background:${st.kleur}">Gedaan, hoe was het?</button>
      <button class="btn ghost" id="next">Andere kaart</button><button class="btn ghost" id="home">Terug</button></div>`,
  { title: ci.naam, sub: mee.map((k) => k.naam).join(" & "), nav: false });
  maakKaart($("#flip"), { onOpen: () => ($("#acts").style.visibility = "visible") });
  $("#home").onclick = route;
  $("#next").onclick = () => trek(ctx, [...skip, c.nr]);
  $("#klaar").onclick = () => screenFeedback(c, mee);
}

function screenFeedback(c, mee) {
  const fb = { scores: {}, rustig: null, nooit: false };
  const render = () => {
    shell(`${mee.map((k) => `<div class="panel"><b>Wat vond ${esc(k.naam)}?</b><div class="opts">${SCORES.map(([v, e, l]) =>
      `<button data-k="${k.id}" data-v="${v}" class="${fb.scores[k.id] === v ? "on" : ""}">${e} ${l}</button>`).join("")}</div></div>`).join("")}
      <div class="panel"><b>Rustig in slaap gevallen?</b><div class="opts">${[[true, "Ja"], [false, "Nee"], [null, "Weet ik niet"]].map(([v, l]) =>
        `<button data-r="${v}" class="${fb.rustig === v ? "on" : ""}">${l}</button>`).join("")}</div></div>
      <div class="panel"><b>Notitie</b><textarea id="not" placeholder="Iets grappigs of moois om te onthouden?"></textarea>
        <div class="opts"><button id="nooit" class="${fb.nooit ? "on" : ""}">Deze kaart nooit meer</button></div></div>
      <button class="btn gold" id="ok">Opslaan</button><button class="btn ghost" id="terug">Overslaan</button>`, { title: c.titel, sub: "hoe was het?", nav: false });
    const not = $("#not"); not.value = fb.notitie || ""; not.oninput = () => (fb.notitie = not.value);
    $$("[data-k]").forEach((b) => (b.onclick = () => { fb.scores[b.dataset.k] = +b.dataset.v; render(); }));
    $$("[data-r]").forEach((b) => (b.onclick = () => { fb.rustig = JSON.parse(b.dataset.r); render(); }));
    $("#nooit").onclick = () => { fb.nooit = !fb.nooit; render(); };
    $("#terug").onclick = route;
    $("#ok").onclick = () => eenmalig(async () => {
      await DB.put("logs", { nr: c.nr, cat: c.cat, titel: c.titel, kids: mee.map((k) => k.id), scores: fb.scores, rustig: fb.rustig, notitie: (fb.notitie || "").trim(), datum: new Date().toISOString() });
      await kvSet("learned", verwerkFeedback(await getLearned(), c, fb));
      shell(`<div class="center"><div style="font-size:54px">🌙</div><p>Opgeslagen. Welterusten!</p></div><button class="btn gold" id="ok2">Klaar</button>`, { title: "Welterusten", sub: c.titel, nav: false });
      $("#ok2").onclick = () => { tab = "vanavond"; route(); };
    });
  };
  render();
}

// ---------- uitleg en herinneringen ----------
function screenUitleg() {
  shell(UITLEG.map((s, i) => `<details class="panel"${i === 0 ? " open" : ""}><summary>${s.titel}</summary>${s.html}</details>`).join("") +
    `<button class="btn gold" id="uitleg-ok">Begrepen</button>`, { title: "Uitleg", sub: "zo werkt het", nav: false });
  $("#uitleg-ok").onclick = async () => { await kvSet("uitlegGezien", true); route(); };
}
async function bannersHtml() {
  const [gezien, logs, laatste] = [await kvGet("uitlegGezien", false), await DB.all("logs"), await kvGet("laatsteBackup", null)];
  return (gezien ? "" : `<div class="panel" style="border-left:6px solid var(--gold)"><b>Nieuw hier?</b><p class="hint" style="margin:6px 0">Lees in 2 minuten hoe het werkt.</p><button class="btn ghost" id="b-uitleg">Uitleg lezen</button></div>`)
    + (backupNodig(logs.length, laatste) ? `<div class="panel" style="border-left:6px solid var(--gold)"><b>Tijd voor een back-up</b><p class="hint" style="margin:6px 0">${laatste ? "Je laatste back-up is meer dan een maand oud." : "Je hebt nog geen back-up."} Alles staat alleen op deze telefoon.</p><button class="btn ghost" id="b-backup">Back-up downloaden</button></div>` : "");
}
function bindBanners() {
  if ($("#b-uitleg")) $("#b-uitleg").onclick = screenUitleg;
  if ($("#b-backup")) $("#b-backup").onclick = async () => { await exportBackup(); route(); };
}

// ---------- logboek ----------
async function screenLogboek() {
  const [logs, p] = [(await DB.all("logs")).sort((x, y) => y.datum.localeCompare(x.datum)), await getProfiel()];
  const naam = Object.fromEntries(kids(p).map((k) => [k.id, k.naam]));
  shell(logs.length ? logs.map((l) => `<div class="panel log" data-log="${l.id}"><div class="dot" style="background:${STYLE[l.cat]?.kleur || "#888"}22">${STYLE[l.cat]?.icoon || "✦"}</div>
      <div><b>${esc(l.titel)}</b><div class="d">${fmtDate(l.datum)} · ${Object.entries(l.scores || {}).map(([k, v]) => `${esc(naam[k] || "?")} ${emoji(v)}`).join(" ") || "geen score"}</div>
      ${l.notitie ? `<div class="d" style="white-space:pre-wrap">${esc(l.notitie)}</div>` : ""}</div></div>`).join("")
    : `<div class="panel hint">Nog leeg. Trek vanavond je eerste kaart.</div>`, { title: "Logboek", sub: `${logs.length} avonden` });
  $$("[data-log]").forEach((b) => (b.onclick = async () => { if (confirm("Deze avond uit het logboek verwijderen?")) { await DB.del("logs", +b.dataset.log); route(); } }));
}

// ---------- kinderen en inzicht ----------
async function screenKids() {
  const [p, logs, cards] = [await getProfiel(), await DB.all("logs"), await allCards()];
  if (!p) return screenWelkom();
  shell(kids(p).map((k) => {
    const fav = favorieten(logs, k.id), st = soortStats(logs, k.id);
    return `<div class="panel"><b>${esc(k.naam)}, ${k.lft} jaar</b><p class="d">${dekking(cards, k.lft)} kaarten passen bij deze leeftijd${k.lft < 2 || k.lft > 14 ? " (Slaap is gemaakt voor 2 tot 14 jaar)" : ""}.</p>
      ${fav.length ? `<p style="margin:8px 0 4px"><b>Favorieten</b></p>${fav.map((f) => `<div class="d">${STYLE[f.cat]?.icoon || "✦"} ${esc(f.titel)} ${emoji(Math.round(f.gem))}</div>`).join("")}` : `<p class="hint">Nog geen favorieten.</p>`}
      ${st.length ? `<p style="margin:8px 0 4px"><b>Per soort</b></p>${st.map((s) => `<div class="d">${STYLE[s.cat]?.icoon || "✦"} ${esc(catInfo(s.cat)?.naam || s.cat)}: ${s.gem} <span class="hint">(${s.n}x)</span></div>`).join("")}` : ""}</div>`;
  }).join("") + `<button class="btn ghost" id="wijzig">Kinderen aanpassen</button>`, { title: "Kinderen", sub: "wat werkt bij wie" });
  $("#wijzig").onclick = () => screenKinderen(kids(p).map(({ lft, ...k }) => k));
}

// ---------- meer ----------
async function screenMeer() {
  const custom = await DB.all("custom");
  shell(`<div class="panel" style="display:flex;justify-content:space-between;align-items:center"><b>🌐 Taal</b>${taalKeuzeHtml()}</div><button class="btn" id="uitleg">📖 Uitleg: zo werkt Slaap</button>
    <div class="panel"><b>💛 Eigen kaart</b>
      <label class="l">Titel</label><input type="text" id="t"><label class="l">Opdracht</label><textarea id="o"></textarea>
      <label class="l">Leeftijd van - tot</label><div style="display:flex;gap:8px"><input type="text" id="lv" inputmode="numeric" value="2"><input type="text" id="lt" inputmode="numeric" value="14"></div>
      <label class="l">Minuten</label><input type="text" id="mi" inputmode="numeric" value="10">
      <button class="btn gold" id="add">Toevoegen</button>
      ${custom.map((c) => `<div class="log" style="margin-top:10px"><div class="dot" style="background:#B08D2E22">💛</div><div><b>${esc(c.titel)}</b><div class="d">${c.lftMin}-${c.lftMax} jaar</div></div>
        <button class="btn ghost small delta" data-delc="${c.nr}">✕</button></div>`).join("")}</div>
    <button class="btn ghost" id="vragen">Vragen opnieuw beantwoorden</button>
    <div class="panel"><b>Back-up</b><div class="hint">Alles staat alleen op dit apparaat.</div>
      <button class="btn ghost" id="exp">⬇️ Back-up downloaden</button>
      <label class="btn ghost" style="text-align:center">⬆️ Back-up terugzetten<input id="imp" type="file" accept="application/json" hidden></label></div>
    <button class="btn ghost" id="reset" style="color:#C62828">Geleerde voorkeuren wissen</button>`, { title: "Meer", sub: "eigen kaarten en back-up" });
  $("#add").onclick = async () => {
    const t = $("#t").value.trim(), o = $("#o").value.trim(), lv = +$("#lv").value, lt = +$("#lt").value, mi = +$("#mi").value;
    if (!t || !o) return alert("Vul titel en opdracht in.");
    if (!(lv >= 0 && lt >= lv && lt <= 18 && mi > 0)) return alert("Controleer leeftijd en minuten.");
    const nr = Math.max(1000, ...custom.map((c) => c.nr)) + 1;
    await DB.put("custom", { nr, cat: "E", titel: t, opdracht: o, lftMin: lv, lftMax: lt, min: mi, energie: 1, nodig: "-", tags: [] }); route();
  };
  $$("[data-delc]").forEach((b) => (b.onclick = async () => { if (confirm("Verwijderen?")) { await DB.del("custom", +b.dataset.delc); route(); } }));
  koppelTaalKeuze(); $("#uitleg").onclick = screenUitleg;
  $("#vragen").onclick = async () => screenVraag({}, (await getProfiel())?.kinderen || []);
  $("#exp").onclick = exportBackup;
  $("#imp").onchange = (e) => importBackup(e.target.files[0]);
  $("#reset").onclick = async () => { if (confirm("Alles wat de app geleerd heeft wissen? Het logboek blijft.")) { await kvSet("learned", {}); route(); } };
}

async function exportBackup() {
  const data = { app: "slaap", versie: 1, datum: new Date().toISOString(), logs: await DB.all("logs"), custom: await DB.all("custom"), profiel: await getProfiel(), learned: await getLearned() };
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
  a.download = `slaap-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click();
  await kvSet("laatsteBackup", new Date().toISOString());
}
async function importBackup(file) {
  try {
    const data = JSON.parse(await file.text());
    if (!validBackup(data)) throw new Error("geen Slaap-back-up");
    if (!confirm(`Back-up met ${data.logs.length} avonden terugzetten? Huidige gegevens worden vervangen.`)) return;
    await DB.clear("logs"); await DB.clear("custom");
    for (const l of data.logs) await DB.put("logs", l);
    for (const c of data.custom) await DB.put("custom", c);
    for (const k of ["profiel", "learned"]) if (data[k] != null) await kvSet(k, data[k]);
    alert("Back-up teruggezet."); route();
  } catch (e) { alert("Terugzetten mislukt: " + e.message); }
}

// Chrome 'Desktopsite' negeert de viewport: dan zelf inzoomen tot telefoonbreedte
if (matchMedia("(pointer:coarse)").matches && screen.width && innerWidth > screen.width * 1.3) document.documentElement.style.zoom = (innerWidth / screen.width).toFixed(3);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
navigator.storage?.persist?.();
route();
