/*
 * Server-Datenschicht (Supabase). Wird aktiv, sobald in js/config.js
 * SUPABASE_URL und SUPABASE_ANON_KEY eingetragen sind. Sonst bleibt der Demo-Modus.
 *
 * SuS:        Kein Konto. Anmeldung mit Klassencode + Pseudonym über die
 *             Datenbankfunktionen sus_* (siehe server/schema.sql). Die App
 *             spricht dafür direkt die REST-Schnittstelle an, ohne Zusatzbibliothek.
 * Lehrperson: E-Mail + Passwort (Supabase Auth). Dafür wird die offizielle
 *             Bibliothek supabase-js nachgeladen (nur auf lehrer.html).
 */
(function () {
  const C = window.CONFIG || {};
  if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY) return; // Demo-Modus bleibt aktiv

  const URL_ = C.SUPABASE_URL.replace(/\/+$/, "");
  const KEY = C.SUPABASE_ANON_KEY;
  const TOKEN_KEY = "ictlernapp.token.v1";
  const INFO_KEY = "ictlernapp.info.v1";
  const SUPABASE_JS = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js";
  const H = window.StoreHilfen;

  /* ---------- Hilfen ---------- */
  const lies = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const schreib = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* ohne Speicher */ } };
  const ms = (t) => (t ? new Date(t).getTime() : null);

  class SitzungAbgelaufen extends Error {}

  async function rpc(name, args) {
    let r;
    try {
      r = await fetch(`${URL_}/rest/v1/rpc/${name}`, {
        method: "POST",
        headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify(args || {}),
      });
    } catch (e) {
      throw new Error("Keine Verbindung zum Server. Bist du mit dem Internet verbunden?");
    }
    const text = await r.text();
    const body = text ? JSON.parse(text) : null;
    if (!r.ok) {
      const msg = (body && body.message) || `Serverfehler (${r.status})`;
      if (body && body.code === "28000") throw new SitzungAbgelaufen(msg);
      throw new Error(msg);
    }
    return body;
  }

  /* ---------- SuS ---------- */
  let infoCache = null, infoZeit = 0;
  let fortschrittCache = null;

  function token() { return lies(TOKEN_KEY); }

  function abmeldenLokal() {
    schreib(TOKEN_KEY, null); schreib(INFO_KEY, null);
    infoCache = null; fortschrittCache = null;
  }

  // Wenn die Sitzung serverseitig abgelaufen ist: lokal abmelden und zum Login
  async function mitToken(fn) {
    const t = token();
    if (!t) throw new SitzungAbgelaufen("Nicht angemeldet.");
    try { return await fn(t); }
    catch (e) {
      if (e instanceof SitzungAbgelaufen) { abmeldenLokal(); location.hash = "#/login"; }
      throw e;
    }
  }

  async function login(klassencode, schuelercode) {
    const s = await rpc("sus_login", { p_klasse: klassencode, p_code: schuelercode });
    schreib(TOKEN_KEY, s.token);
    delete s.token;
    infoCache = s; infoZeit = Date.now(); fortschrittCache = null;
    schreib(INFO_KEY, JSON.stringify(s));
    return s;
  }

  async function sitzung() {
    const t = token();
    if (!t) return null;
    // Niveau kann die Lehrperson ändern: höchstens jede Minute neu laden
    if (infoCache && Date.now() - infoZeit < 60000) return infoCache;
    try {
      infoCache = await rpc("sus_sitzung", { p_token: t });
      infoZeit = Date.now();
      schreib(INFO_KEY, JSON.stringify(infoCache));
      return infoCache;
    } catch (e) {
      if (e instanceof SitzungAbgelaufen) { abmeldenLokal(); return null; }
      // Offline: mit den zuletzt bekannten Angaben weiterarbeiten
      try { return JSON.parse(lies(INFO_KEY)); } catch (x) { return null; }
    }
  }

  async function logout() {
    const t = token();
    abmeldenLokal();
    if (t) rpc("sus_logout", { p_token: t }).catch(() => {});
  }

  async function fortschritt() {
    if (!token()) return {};
    if (!fortschrittCache) fortschrittCache = await mitToken((t) => rpc("sus_fortschritt", { p_token: t })) || {};
    return JSON.parse(JSON.stringify(fortschrittCache));
  }

  async function schrittSpeichern(kapitelId, schrittId, daten) {
    await mitToken((t) => rpc("sus_schritt_speichern", { p_token: t, p_kapitel: kapitelId, p_schritt: schrittId, p_daten: daten }));
    // Lokale Kopie gleich nachführen (gleiche Regel wie auf dem Server: bestes Quiz-Resultat bleibt)
    const f = (fortschrittCache = fortschrittCache || {});
    const kap = (f[kapitelId] = f[kapitelId] || { schritte: {} });
    const alt = kap.schritte[schrittId] || {};
    let neu = Object.assign({}, daten);
    if (alt.punkte != null && neu.punkte != null && alt.punkte > neu.punkte) neu = Object.assign(neu, { punkte: alt.punkte, max: alt.max });
    kap.schritte[schrittId] = Object.assign({}, alt, neu, { zeit: Date.now() });
    kap.zuletzt = Date.now();
  }

  async function abgeben(kapitelId, schrittId, datei) {
    if (datei.size > 5 * 1024 * 1024) throw new Error("Die Datei ist zu gross (max. 5 MB).");
    const dataUrl = await new Promise((ok, fehler) => {
      const r = new FileReader();
      r.onload = () => ok(r.result);
      r.onerror = () => fehler(new Error("Die Datei konnte nicht gelesen werden."));
      r.readAsDataURL(datei);
    });
    await mitToken((t) => rpc("sus_abgeben", {
      p_token: t, p_kapitel: kapitelId, p_schritt: schrittId,
      p_name: datei.name, p_typ: datei.type || "", p_groesse: datei.size, p_data: dataUrl,
    }));
    fortschrittCache = null; // neu laden, damit "fertig" und Dateiname stimmen
  }

  async function meineAbgabe(kapitelId, schrittId) {
    if (!token()) return null;
    return mitToken((t) => rpc("sus_meine_abgabe", { p_token: t, p_kapitel: kapitelId, p_schritt: schrittId }));
  }

  /* ---------- Lehrperson (supabase-js) ---------- */
  let clientLaden = null;
  function client() {
    if (clientLaden) return clientLaden;
    clientLaden = new Promise((ok, fehler) => {
      const fertig = () => ok(window.supabase.createClient(URL_, KEY, { auth: { persistSession: true, autoRefreshToken: true } }));
      if (window.supabase && window.supabase.createClient) return fertig();
      const s = document.createElement("script");
      s.src = SUPABASE_JS;
      s.onload = fertig;
      s.onerror = () => { clientLaden = null; fehler(new Error("Verbindung zum Server nicht möglich.")); };
      document.head.appendChild(s);
    });
    return clientLaden;
  }

  function pruefe({ data, error }) {
    if (error) throw new Error(error.message || "Serverfehler");
    return data;
  }

  // Supabase liefert höchstens 1000 Zeilen pro Abfrage: seitenweise laden
  async function alleZeilen(abfrage) {
    const out = [];
    for (let von = 0; ; von += 1000) {
      const teil = pruefe(await abfrage().range(von, von + 999));
      out.push(...teil);
      if (teil.length < 1000) return out;
    }
  }

  const klasseAusZeile = (k) => ({
    code: k.code, name: k.name, stufe: k.stufe, niveau: k.niveau, erstellt: ms(k.erstellt),
    schueler: Object.fromEntries((k.schueler || []).map((s) => [s.code, { code: s.code, niveau: s.niveau }])),
  });

  async function lehrerAngemeldet() {
    const sb = await client();
    const { data } = await sb.auth.getSession();
    return !!(data && data.session);
  }

  async function lehrerLoginEmail(email, passwort) {
    const sb = await client();
    const { error } = await sb.auth.signInWithPassword({ email: String(email).trim(), password: passwort });
    if (error) throw new Error(/invalid/i.test(error.message) ? "E-Mail oder Passwort falsch." : error.message);
  }

  async function lehrerLogout() { const sb = await client(); await sb.auth.signOut(); }

  async function passwortZuruecksetzen(email) {
    const sb = await client();
    pruefe(await sb.auth.resetPasswordForEmail(String(email).trim(), { redirectTo: location.href.split("#")[0] }));
  }

  async function passwortSetzen(neu) {
    const sb = await client();
    pruefe(await sb.auth.updateUser({ password: neu }));
  }

  async function klassen() {
    const sb = await client();
    const rows = pruefe(await sb.from("klassen").select("code,name,stufe,niveau,erstellt,schueler(code,niveau)").order("stufe").order("name"));
    return rows.map(klasseAusZeile);
  }

  async function klasse(code) {
    const sb = await client();
    const k = pruefe(await sb.from("klassen").select("code,name,stufe,niveau,erstellt,schueler(code,niveau)").eq("code", code).maybeSingle());
    return k ? klasseAusZeile(k) : null;
  }

  async function codesEinfuegen(sb, klassencode, vorhandene, anzahl) {
    const neu = {};
    const alle = Object.assign({}, vorhandene);
    for (let i = 0; i < anzahl; i++) { const c = H.neuerSchuelerCode(alle); alle[c] = true; neu[c] = true; }
    pruefe(await sb.from("schueler").insert(Object.keys(neu).map((code) => ({ klasse: klassencode, code }))));
  }

  async function klasseErstellen({ name, stufe, niveau, anzahl }) {
    const sb = await client();
    let code;
    for (let versuch = 0; ; versuch++) {
      code = stufe + H.zufall(4);
      const { error } = await sb.from("klassen").insert({ code, name: name.trim() || "Klasse " + stufe, stufe: Number(stufe), niveau });
      if (!error) break;
      if (error.code !== "23505" || versuch > 5) throw new Error(error.message);
    }
    await codesEinfuegen(sb, code, {}, anzahl);
    return klasse(code);
  }

  async function codesHinzufuegen(klassencode, anzahl) {
    const sb = await client();
    const k = await klasse(klassencode);
    await codesEinfuegen(sb, klassencode, k.schueler, anzahl);
    return klasse(klassencode);
  }

  async function niveauSetzen(klassencode, schuelercode, niveau) {
    const sb = await client();
    if (schuelercode) pruefe(await sb.from("schueler").update({ niveau: niveau || null }).eq("klasse", klassencode).eq("code", schuelercode));
    else pruefe(await sb.from("klassen").update({ niveau }).eq("code", klassencode));
  }

  async function schuelerEntfernen(klassencode, schuelercode) {
    const sb = await client();
    pruefe(await sb.from("schueler").delete().eq("klasse", klassencode).eq("code", schuelercode));
  }

  async function klasseLoeschen(klassencode) {
    const sb = await client();
    pruefe(await sb.from("klassen").delete().eq("code", klassencode));
  }

  async function klassenFortschritt(klassencode) {
    const sb = await client();
    const k = await klasse(klassencode);
    const out = {};
    Object.keys(k.schueler).forEach((c) => { out[c] = {}; });
    const rows = await alleZeilen(() => sb.from("fortschritt").select("schueler,kapitel,schritt,daten,zeit").eq("klasse", klassencode).order("zeit"));
    rows.forEach((r) => {
      const f = (out[r.schueler] = out[r.schueler] || {});
      const kap = (f[r.kapitel] = f[r.kapitel] || { schritte: {}, zuletzt: 0 });
      kap.schritte[r.schritt] = Object.assign({}, r.daten, { zeit: ms(r.zeit) });
      kap.zuletzt = Math.max(kap.zuletzt, ms(r.zeit));
    });
    return out;
  }

  async function klassenAbgaben(klassencode) {
    const sb = await client();
    const rows = await alleZeilen(() => sb.from("abgaben").select("id,klasse,schueler,kapitel,schritt,name,typ,groesse,zeit").eq("klasse", klassencode).order("zeit", { ascending: false }));
    return rows.map((a) => Object.assign(a, { zeit: ms(a.zeit) }));
  }

  async function abgabeDaten(id) {
    const sb = await client();
    const a = pruefe(await sb.from("abgaben").select("data").eq("id", id).maybeSingle());
    return a ? a.data : null;
  }

  // Lehrpersonen-Kommentar, Lösungen und Folien: nur für angemeldete Lehrpersonen lesbar
  async function lehrerInhalte() {
    const sb = await client();
    const rows = pruefe(await sb.from("lehrer_inhalte").select("kapitel,daten"));
    return Object.fromEntries(rows.map((r) => [r.kapitel, r.daten]));
  }

  window.StoreServer = {
    modus: "server",
    lehrerModus: "email",
    login, sitzung, logout, fortschritt, schrittSpeichern, abgeben, meineAbgabe,
    lehrerAngemeldet, lehrerLoginEmail, lehrerLogout, passwortZuruecksetzen, passwortSetzen,
    klassen, klasse, klasseErstellen, codesHinzufuegen, niveauSetzen, schuelerEntfernen, klasseLoeschen,
    klassenFortschritt, klassenAbgaben, abgabeDaten, lehrerInhalte,
  };
  window.Store = window.StoreServer;
})();
