/*
 * Datenschicht der Lern-App.
 *
 * Alle Funktionen geben Promises zurück, damit später ein Server (Supabase)
 * dieselbe Schnittstelle bedienen kann, ohne dass app.js oder lehrer.js
 * angepasst werden müssen.
 *
 * Datenschutz: Es werden NIE echte Namen gespeichert. SuS sind nur über
 * Klassencode + Pseudonym-Code (z. B. "FUCHS-27") bekannt. Die Zuordnung
 * Code → Name führt die Lehrperson auf Papier bzw. lokal bei sich.
 */
(function () {
  const DB_KEY = "ictlernapp.db.v1";
  const SESSION_KEY = "ictlernapp.session.v1";

  const TIERE = [
    "FUCHS", "DACHS", "LUCHS", "ADLER", "BIBER", "OTTER", "WOLF", "HIRSCH", "FALKE", "EULE",
    "IGEL", "MARDER", "GEMSE", "STEINBOCK", "KRAEHE", "SPECHT", "FORELLE", "HECHT", "MOLCH", "LACHS",
    "PANDA", "TIGER", "KOALA", "ZEBRA", "LAMA", "PINGUIN", "DELFIN", "WAL", "ROBBE", "KAUZ",
  ];
  const ZEICHEN = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // ohne 0/O, 1/I

  /* ---------- Speicher ---------- */
  function leer() {
    return { klassen: {}, fortschritt: {}, abgaben: [], lehrerPin: null };
  }
  function laden() {
    try {
      const roh = localStorage.getItem(DB_KEY);
      return roh ? Object.assign(leer(), JSON.parse(roh)) : leer();
    } catch (e) {
      return leer();
    }
  }
  function speichern(db) {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch (e) {
      throw new Error("Der Speicher im Browser ist voll oder gesperrt. Bitte die Lehrperson informieren.");
    }
  }
  function sessionLesen() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch (e) { return null; }
  }
  function sessionSchreiben(s) {
    try {
      if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
      else localStorage.removeItem(SESSION_KEY);
    } catch (e) { /* ohne Speicher bleibt man nur bis zum Neuladen angemeldet */ }
  }

  /* ---------- Hilfen ---------- */
  const norm = (s) => String(s || "").trim().toUpperCase().replace(/\s+/g, "");
  const zufall = (n) => Array.from({ length: n }, () => ZEICHEN[Math.floor(Math.random() * ZEICHEN.length)]).join("");
  const schluessel = (klasse, schueler) => klasse + "|" + schueler;

  function neuerSchuelerCode(vorhandene) {
    // Jedes Tier möglichst nur einmal pro Klasse (es gibt 30), danach beginnt es von vorne
    const anzahl = (t) => Object.keys(vorhandene).filter((c) => c.startsWith(t + "-")).length;
    const min = Math.min(...TIERE.map(anzahl));
    const frei = TIERE.filter((t) => anzahl(t) === min);
    for (let i = 0; i < 500; i++) {
      const code = frei[Math.floor(Math.random() * frei.length)] + "-" + (10 + Math.floor(Math.random() * 90));
      if (!vorhandene[code]) return code;
    }
    return "SUS-" + zufall(4);
  }

  async function hashPin(pin) {
    const daten = new TextEncoder().encode("ictlernapp:" + pin);
    if (window.crypto && crypto.subtle) {
      const h = await crypto.subtle.digest("SHA-256", daten);
      return Array.from(new Uint8Array(h)).map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    return "plain:" + pin;
  }

  function niveauVon(klasse, schueler) {
    return (schueler && schueler.niveau) || klasse.niveau || "E";
  }

  /* ---------- SuS ---------- */
  async function login(klassencode, schuelercode) {
    const db = laden();
    const k = db.klassen[norm(klassencode)];
    if (!k) throw new Error("Diesen Klassencode gibt es nicht. Prüfe die Schreibweise.");
    const s = k.schueler[norm(schuelercode)];
    if (!s) throw new Error("Dein persönlicher Code passt nicht zu dieser Klasse.");
    const session = { klasse: k.code, schueler: s.code };
    sessionSchreiben(session);
    return sitzung();
  }

  async function sitzung() {
    const s = sessionLesen();
    if (!s) return null;
    const db = laden();
    const k = db.klassen[s.klasse];
    const sch = k && k.schueler[s.schueler];
    if (!sch) { sessionSchreiben(null); return null; }
    return {
      klasse: k.code, klassenName: k.name, stufe: k.stufe,
      schueler: sch.code, niveau: niveauVon(k, sch), demo: !!k.demo,
    };
  }

  function logout() { sessionSchreiben(null); }

  async function fortschritt() {
    const s = sessionLesen();
    if (!s) return {};
    return laden().fortschritt[schluessel(s.klasse, s.schueler)] || {};
  }

  async function schrittSpeichern(kapitelId, schrittId, daten) {
    const s = sessionLesen();
    if (!s) return;
    const db = laden();
    const key = schluessel(s.klasse, s.schueler);
    const f = (db.fortschritt[key] = db.fortschritt[key] || {});
    const kap = (f[kapitelId] = f[kapitelId] || { schritte: {} });
    const alt = kap.schritte[schrittId] || {};
    // Bestes Quiz-Resultat behalten
    if (alt.punkte != null && daten.punkte != null && alt.punkte > daten.punkte) {
      daten = Object.assign({}, daten, { punkte: alt.punkte, max: alt.max });
    }
    kap.schritte[schrittId] = Object.assign({}, alt, daten, { zeit: Date.now() });
    kap.zuletzt = Date.now();
    speichern(db);
  }

  async function abgeben(kapitelId, schrittId, datei) {
    const s = sessionLesen();
    if (!s) throw new Error("Nicht angemeldet.");
    const maxMb = (window.CONFIG && CONFIG.DEMO_MAX_UPLOAD_MB) || 2;
    if (datei.size > maxMb * 1024 * 1024) {
      throw new Error(`Die Datei ist zu gross (max. ${maxMb} MB im Demo-Modus).`);
    }
    const dataUrl = await new Promise((ok, fehler) => {
      const r = new FileReader();
      r.onload = () => ok(r.result);
      r.onerror = () => fehler(new Error("Die Datei konnte nicht gelesen werden."));
      r.readAsDataURL(datei);
    });
    const db = laden();
    db.abgaben = db.abgaben.filter((a) => !(a.klasse === s.klasse && a.schueler === s.schueler && a.kapitel === kapitelId && a.schritt === schrittId));
    db.abgaben.push({
      id: zufall(10), klasse: s.klasse, schueler: s.schueler, kapitel: kapitelId, schritt: schrittId,
      name: datei.name, typ: datei.type, groesse: datei.size, data: dataUrl, zeit: Date.now(),
    });
    speichern(db);
    await schrittSpeichern(kapitelId, schrittId, { fertig: true, datei: datei.name });
  }

  async function meineAbgabe(kapitelId, schrittId) {
    const s = sessionLesen();
    if (!s) return null;
    const a = laden().abgaben.find((x) => x.klasse === s.klasse && x.schueler === s.schueler && x.kapitel === kapitelId && x.schritt === schrittId);
    return a ? { name: a.name, zeit: a.zeit } : null;
  }

  /* ---------- Lehrperson ---------- */
  async function lehrerHatPin() { return !!laden().lehrerPin; }

  async function lehrerLogin(pin) {
    const db = laden();
    const h = await hashPin(pin);
    if (!db.lehrerPin) { db.lehrerPin = h; speichern(db); return true; }
    if (db.lehrerPin !== h) throw new Error("PIN falsch.");
    return true;
  }

  async function klassen() {
    return Object.values(laden().klassen).sort((a, b) => a.stufe - b.stufe || a.name.localeCompare(b.name));
  }

  async function klasse(code) { return laden().klassen[code] || null; }

  async function klasseErstellen({ name, stufe, niveau, anzahl, demo }) {
    const db = laden();
    let code;
    do { code = stufe + zufall(4); } while (db.klassen[code]);
    const k = { code, name: name.trim() || "Klasse " + stufe, stufe: Number(stufe), niveau, schueler: {}, demo: !!demo, erstellt: Date.now() };
    for (let i = 0; i < anzahl; i++) {
      const c = neuerSchuelerCode(k.schueler);
      k.schueler[c] = { code: c, niveau: null };
    }
    db.klassen[code] = k;
    speichern(db);
    return k;
  }

  async function codesHinzufuegen(klassencode, anzahl) {
    const db = laden();
    const k = db.klassen[klassencode];
    for (let i = 0; i < anzahl; i++) {
      const c = neuerSchuelerCode(k.schueler);
      k.schueler[c] = { code: c, niveau: null };
    }
    speichern(db);
    return k;
  }

  async function niveauSetzen(klassencode, schuelercode, niveau) {
    const db = laden();
    const k = db.klassen[klassencode];
    if (schuelercode) k.schueler[schuelercode].niveau = niveau || null;
    else k.niveau = niveau;
    speichern(db);
  }

  async function schuelerEntfernen(klassencode, schuelercode) {
    const db = laden();
    delete db.klassen[klassencode].schueler[schuelercode];
    delete db.fortschritt[schluessel(klassencode, schuelercode)];
    db.abgaben = db.abgaben.filter((a) => !(a.klasse === klassencode && a.schueler === schuelercode));
    speichern(db);
  }

  async function klasseLoeschen(klassencode) {
    const db = laden();
    delete db.klassen[klassencode];
    Object.keys(db.fortschritt).forEach((key) => { if (key.startsWith(klassencode + "|")) delete db.fortschritt[key]; });
    db.abgaben = db.abgaben.filter((a) => a.klasse !== klassencode);
    speichern(db);
  }

  async function klassenFortschritt(klassencode) {
    const db = laden();
    const k = db.klassen[klassencode];
    const out = {};
    Object.keys(k.schueler).forEach((c) => { out[c] = db.fortschritt[schluessel(klassencode, c)] || {}; });
    return out;
  }

  async function klassenAbgaben(klassencode) {
    return laden().abgaben.filter((a) => a.klasse === klassencode).sort((a, b) => b.zeit - a.zeit)
      .map(({ data, ...rest }) => rest);
  }

  async function abgabeDaten(id) {
    const a = laden().abgaben.find((x) => x.id === id);
    return a ? a.data : null;
  }

  // Lehrpersonen-Inhalte im Demo-Modus: nur lokal vorhanden (privat/lehrer-inhalte.js, nicht im Git-Repo)
  function lehrerInhalte() {
    if (window.LEHRER_INHALTE_LOKAL) return Promise.resolve(window.LEHRER_INHALTE_LOKAL);
    return new Promise((ok) => {
      const s = document.createElement("script");
      s.src = "privat/lehrer-inhalte.js";
      s.onload = () => ok(window.LEHRER_INHALTE_LOKAL || {});
      s.onerror = () => ok({});
      document.head.appendChild(s);
    });
  }

  /* Demo-Klassen zum Ausprobieren (B- und E-Ansicht) */
  async function demoAnlegen() {
    const db = laden();
    if (db.klassen.DEMO) return db.klassen.DEMO;
    db.klassen.DEMO = {
      code: "DEMO", name: "Demo-Klasse", stufe: 7, niveau: "E", demo: true, erstellt: Date.now(),
      schueler: { "TEST-B": { code: "TEST-B", niveau: "B" }, "TEST-E": { code: "TEST-E", niveau: "E" } },
    };
    speichern(db);
    return db.klassen.DEMO;
  }

  // Demo-Datenschicht. Welche Datenschicht gilt, entscheidet store-server.js (window.Store).
  window.StoreDemo = {
    modus: "demo",
    lehrerModus: "pin",
    login, sitzung, logout, fortschritt, schrittSpeichern, abgeben, meineAbgabe,
    lehrerHatPin, lehrerLogin, klassen, klasse, klasseErstellen, codesHinzufuegen,
    niveauSetzen, schuelerEntfernen, klasseLoeschen, klassenFortschritt, klassenAbgaben, abgabeDaten, demoAnlegen,
    lehrerInhalte,
  };
  // Gemeinsame Hilfen für den Server-Modus
  window.StoreHilfen = { neuerSchuelerCode, zufall, norm };
  window.Store = window.StoreDemo;
})();
