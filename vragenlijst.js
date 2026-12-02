// Korte vragenlijst voor de ouder (±2 min). Kinderen worden apart ingevoerd (naam + geboortemaand).
import { CATS } from "./cards.js";
import { leeftijd } from "./logic.js";

export const VRAGEN = [
  { id: "tijd", t: "Hoeveel tijd hebben jullie meestal voor het slapengaan?", type: "choice", o: [[10, "Ongeveer 10 minuten"], [15, "Een kwartier"], [20, "20 minuten"], [30, "Een halfuur"]] },
  { id: "inslapen", t: "Hoe gaat het inslapen meestal? (meerdere mogelijk)", type: "multi",
    o: [["makkelijk", "Makkelijk"], ["druk", "Druk in het lijf"], ["piekeren", "Piekeren of malen"], ["bang", "Bang (in het donker)"], ["laat", "Lang wakker"]] },
  { id: "werkt", t: "Wat werkt bij jullie goed? (meerdere mogelijk)", type: "multi", o: [...CATS.map((c) => [c.id, c.naam]), ["*", "Weet ik nog niet"]] },
  { id: "nooit", t: "Wat liever niet? (meerdere mogelijk)", type: "multi",
    o: [["aanraking", "Massage en kriebelen"], ["donker", "Zaklamp of in het donker"], ["telefoon", "Iets met een telefoon"], ["voorlezen", "Voorlezen uit een boek"], ["niets", "Alles mag"]] },
];

export const volgende = (a) => VRAGEN.find((q) => !(q.id in a)) || null;
export const voortgang = (a) => ({ klaar: VRAGEN.filter((q) => q.id in a).length, totaal: VRAGEN.length });

/** Controleer een kind: { id, naam, geboren: "YYYY-MM" }. Geeft een foutmelding of null. */
export function kindFout(k, now = new Date()) {
  if (!String(k?.naam || "").trim()) return "Vul een naam in.";
  const l = leeftijd(k.geboren, now);
  if (l == null) return "Vul een geboortemaand in.";
  if (new Date(k.geboren + "-01") > now) return "Geboortemaand ligt in de toekomst.";
  if (l > 18) return "Slaap is gemaakt voor kinderen tot 14 jaar.";
  return null;
}

export function profiel(a, kinderen, datum = new Date().toISOString()) {
  return {
    app: "slaap", type: "profiel", versie: 1, datum,
    kinderen: kinderen.map((k) => ({ id: k.id, naam: String(k.naam).trim(), geboren: k.geboren })),
    tijd: Number(a.tijd ?? 15),
    inslapen: (a.inslapen || []).filter((x) => x !== "makkelijk"),
    werkt: (a.werkt || []).filter((x) => x !== "*"),
    nooit: (a.nooit || []).filter((x) => x !== "niets"),
  };
}
