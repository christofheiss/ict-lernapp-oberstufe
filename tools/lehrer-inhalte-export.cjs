/*
 * Exportiert die Lehrpersonen-Inhalte aus privat/kapitel/lehrer-*.js
 *
 *   node tools/lehrer-inhalte-export.cjs
 *
 * Erzeugt (beides im Ordner privat/, der nicht ins Git-Repo kommt):
 *   privat/lehrer-inhalte.sql   → im Supabase SQL Editor ausführen (Schulbetrieb)
 *   privat/lehrer-inhalte.js    → wird im Demo-Modus lokal geladen
 *
 * Inhalt pro Kapitel: { lehrer: {...}, python: { aufgabenId: { loesung, loesungNotiz } } }
 */
const vm = require("vm");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
const lade = (f) => vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });

lade("js/kapitel/uebersicht.js");
fs.readdirSync(path.join(root, "js/kapitel")).filter((f) => /^kapitel-\d-\d\.js$/.test(f)).sort().forEach((f) => lade("js/kapitel/" + f));
fs.readdirSync(path.join(root, "privat/kapitel")).filter((f) => /^lehrer-\d-\d\.js$/.test(f)).sort().forEach((f) => lade("privat/kapitel/" + f));

const inhalte = {};
for (const kap of ctx.KAPITEL) {
  if (!kap.lehrer) continue;
  const python = {};
  (kap.schritte || []).filter((s) => s.typ === "python").forEach((s) => s.aufgaben.forEach((a) => {
    if (a.loesung) python[a.id] = { loesung: a.loesung, loesungNotiz: a.loesungNotiz || null };
  }));
  inhalte[kap.id] = vereinfachen(JSON.parse(JSON.stringify({ lehrer: kap.lehrer, python })));
}

// HTML-Texte kompakter machen (Umbrüche → Leerzeichen, Attribute mit '…'), Python-Code unverändert lassen.
// Das macht das SQL kürzer und robuster beim Einfügen im SQL Editor; die Darstellung ändert sich nicht.
function vereinfachen(x, schluessel) {
  if (typeof x === "string") {
    if (schluessel === "loesung") return x;
    // In Code-Blöcken (<pre>) Umbrüche als <br> erhalten, Einrückung bleibt
    const mitPre = x.replace(/<pre([^>]*)>([\s\S]*?)<\/pre>/g, (m, attr, code) => `<pre${attr}>${code.replace(/\n/g, "<br>")}</pre>`);
    return mitPre.replace(/\n\s*/g, " ").replace(/(\s[a-z-]+)="([^"']*)"/g, "$1='$2'");
  }
  if (Array.isArray(x)) return x.map((v) => vereinfachen(v));
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, vereinfachen(v, k)]));
  return x;
}

const MARKE = "$ICTINHALT$";
const sql = Object.entries(inhalte).map(([id, daten]) => {
  const json = JSON.stringify(daten);
  if (json.includes(MARKE)) throw new Error("Inhalt enthält die SQL-Marke " + MARKE);
  return `insert into public.lehrer_inhalte (kapitel, daten) values ('${id}', ${MARKE}${json}${MARKE}::jsonb) ` +
    `on conflict (kapitel) do update set daten = excluded.daten, aktualisiert = now();`;
});

fs.writeFileSync(path.join(root, "privat/lehrer-inhalte.sql"), sql.join("\n") + "\n");
fs.writeFileSync(path.join(root, "privat/lehrer-inhalte.js"), "window.LEHRER_INHALTE_LOKAL = " + JSON.stringify(inhalte) + ";\n");
console.log("Exportiert:", Object.keys(inhalte).join(", "));
sql.forEach((s, i) => console.log(`  ${Object.keys(inhalte)[i]}: ${s.length} Zeichen`));
