/*
 * Lehrpersonen-Kommentar zu den Kapiteln und Präsentationsmodus für den Beamer.
 *
 * Inhalte pro Kapitel liegen in js/kapitel/lehrer-X-Y.js als kapitelById("X-Y").lehrer = {
 *   dauer, ziel,
 *   hintergrund: [{ titel, text }],                       Sachinformation für die Lehrperson
 *   planung:     [{ titel, phasen: [{ min, phase, text, form }] }],   Ablauf in Lektionen
 *   didaktik:    { fehlvorstellungen: [{ falsch, richtig }], B: [], E: [], tipps: [] },
 *   loesungen:   [{ titel, text }],                      ergänzt die automatisch erzeugten Quiz-/Python-Lösungen
 *   folien:      [{ titel, text, widget?, niveau?, notiz }],
 * }
 */
(function () {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const T = (x, n) => (x && typeof x === "object" && !Array.isArray(x) && ("B" in x || "E" in x)) ? (x[n] ?? x.E ?? x.B) : x;
  // Übungen (uebungen.js) erwarten diese Hilfen
  window.LernApp = window.LernApp || { esc, T: (x) => T(x, "E"), niveau: () => "E", passt: () => true };

  const TABS = [
    ["ueberblick", "Überblick"], ["hintergrund", "Hintergrundwissen"], ["planung", "Unterrichtsplanung"],
    ["didaktik", "Didaktik & Differenzierung"], ["loesungen", "Lösungen"], ["folien", "Präsentieren"],
  ];

  /* ---------- Inhalte laden (Datenbank bzw. lokal im Demo-Modus) ---------- */
  let geladen = null;
  function inhalteLaden() {
    if (!geladen) {
      geladen = Store.lehrerInhalte().then((alle) => {
        Object.entries(alle || {}).forEach(([id, d]) => {
          const kap = kapitelById(id);
          if (!kap || !d || !d.lehrer) return;
          kap.lehrer = d.lehrer;
          // Python-Musterlösungen an die Aufgaben hängen
          (kap.schritte || []).filter((s) => s.typ === "python").forEach((s) => s.aufgaben.forEach((a) => {
            const l = d.python && d.python[a.id];
            if (l) { a.loesung = l.loesung; a.loesungNotiz = l.loesungNotiz; }
          }));
        });
      }).catch((e) => { geladen = null; throw e; });
    }
    return geladen;
  }

  async function mitInhalten(app, fn) {
    app.innerHTML = `<p class="hint">Inhalte werden geladen …</p>`;
    try { await inhalteLaden(); }
    catch (e) { app.innerHTML = `<div class="card"><h2>Inhalte nicht verfügbar</h2><p class="error">${esc(e.message)}</p></div>`; return; }
    fn();
  }

  /* ---------- Themenübersicht ---------- */
  function zeigeUebersicht(app, stufe) { return mitInhalten(app, () => uebersichtZeichnen(app, stufe)); }
  function uebersichtZeichnen(app, stufe) {
    const leer = !KAPITEL.some((k) => k.lehrer);
    const liste = KAPITEL.filter((k) => k.stufe === stufe);
    app.innerHTML = `
      <h1>Themen & Unterricht</h1>
      <p class="lead">Hintergrundwissen, Planung, Lösungen und Folien zu jedem Kapitel.</p>
      ${leer ? `<div class="hinweis-box">Die Lehrpersonen-Inhalte liegen geschützt in der Datenbank. ${Store.modus === "demo"
        ? "Im Demo-Modus sind sie nur verfügbar, wenn die Datei <code>privat/lehrer-inhalte.js</code> lokal vorhanden ist."
        : "Es wurden noch keine Inhalte hochgeladen (siehe server/EINRICHTEN.md)."}</div>` : ""}
      <div class="tabs">${[7, 8, 9].map((s) => `<a class="tab" aria-selected="${s === stufe}" href="#/themen/${s}">${s}. Klasse</a>`).join("")}</div>
      <div class="grid">${liste.map((k) => {
        const bereit = !!k.lehrer;
        return `<${bereit ? "a" : "div"} class="topic-card ${bereit ? "" : "locked"}" ${bereit ? `href="#/thema/${k.id}"` : ""}>
          ${Grafik.cover(k)}<span class="kap-nr">Kapitel ${k.stufe}.${k.nr}</span>
          <h3>${esc(k.titel)}</h3><p>${esc(k.kurz)}</p>
          <div class="bereiche">${k.bereiche.map((b) => esc(BEREICHE[b])).join(", ")}</div>
          <span class="bar-label">${bereit ? `${esc(k.lehrer.dauer)}, Kommentar und Folien` : "In Vorbereitung"}</span>
        </${bereit ? "a" : "div"}>`;
      }).join("")}</div>`;
  }

  /* ---------- Kapitel-Kommentar ---------- */
  function zeigeKapitel(app, id, tab) { return mitInhalten(app, () => kapitelZeichnen(app, id, tab)); }
  function kapitelZeichnen(app, id, tab) {
    const kap = kapitelById(id);
    if (!kap || !kap.lehrer) { location.hash = "#/themen/7"; return; }
    const L = kap.lehrer;
    tab = TABS.some(([t]) => t === tab) ? tab : "ueberblick";
    app.innerHTML = `
      <nav class="krumen" aria-label="Sie sind hier"><a href="#/themen/${kap.stufe}">Themen ${kap.stufe}. Klasse</a><span aria-current="page">${esc(kap.titel)}</span></nav>
      <div class="kap-head between">
        <div class="kap-head">${Grafik.cover(kap)}
          <div><span class="kap-nr">Kapitel ${kap.stufe}.${kap.nr}, ${esc(L.dauer)}</span><h1>${esc(kap.titel)}</h1></div></div>
        <div class="actions">
          <button class="btn" type="button" data-praes="E">${Grafik.icon("beamer")} Präsentieren</button>
          <button class="btn secondary" type="button" id="drucken">${Grafik.icon("drucken")} Drucken</button>
        </div>
      </div>
      <div class="tabs lk-tabs" role="tablist">${TABS.map(([t, l]) => `<a class="tab" role="tab" aria-selected="${t === tab}" href="#/thema/${id}/${t}">${l}</a>`).join("")}</div>
      <div id="lk" class="lehrer-kommentar">${{ ueberblick, hintergrund, planung, didaktik, loesungen, folien }[tab](kap)}</div>`;
    app.querySelectorAll("[data-praes]").forEach((b) => b.onclick = () => praesentieren(kap, b.dataset.praes, Number(b.dataset.start) || 0));
    document.getElementById("drucken").onclick = () => { document.body.classList.add("druck-kommentar"); window.print(); document.body.classList.remove("druck-kommentar"); };
  }

  function ueberblick(kap) {
    const L = kap.lehrer;
    const schritte = kap.schritte || [];
    const zeile = (n) => schritte.filter((s) => !s.nur || s.nur === n).map((s) => esc(T(s.titel, n))).join(" → ");
    return `
      <div class="card"><h3>Worum es geht</h3><div class="text">${L.ziel}</div></div>
      <div class="card"><h3>Kompetenzen (Lehrplan SO, Informatische Bildung)</h3>
        <table class="vergleich"><thead><tr><th></th><th><span class="niveau-badge niveau-B">B</span> Grundanspruch</th><th><span class="niveau-badge niveau-E">E</span> erweitert</th></tr></thead>
        <tbody>${(kap.kompetenzen || []).map((k) => `<tr><td><span class="chip">${esc(T(k.code, "B"))}</span>${T(k.code, "B") !== T(k.code, "E") ? ` <span class="chip">${esc(T(k.code, "E"))}</span>` : ""}</td>
          <td>${esc(T(k.text, "B"))}</td><td>${esc(T(k.text, "E"))}</td></tr>`).join("")}</tbody></table></div>
      <div class="card"><h3>Schritte in der App</h3>
        <p><span class="niveau-badge niveau-B">B</span> ${zeile("B")}</p>
        <p><span class="niveau-badge niveau-E">E</span> ${zeile("E")}</p>
        <p class="hint">Vorschau: Die SuS-Ansicht zeigt dasselbe Kapitel mit dem Niveau des eingeloggten Codes.</p></div>`;
  }

  function hintergrund(kap) {
    return kap.lehrer.hintergrund.map((h) => `<div class="card"><h3>${esc(h.titel)}</h3><div class="text">${h.text}</div></div>`).join("");
  }

  function planung(kap) {
    return `<p class="hint">Vorschlag für Lektionen à 45 Minuten. Foliennummern beziehen sich auf die vollständige Präsentation (Niveau E).</p>` + kap.lehrer.planung.map((l) => {
      const total = l.phasen.reduce((s, p) => s + (p.min || 0), 0);
      return `<div class="card"><h3>${esc(l.titel)} <small class="hint">(${total} Min.)</small></h3>
        <div class="table-wrap flat"><table class="matrix planung"><thead><tr><th>Min.</th><th>Phase</th><th>Ablauf</th><th>Form</th></tr></thead>
        <tbody>${l.phasen.map((p) => `<tr><td>${p.min}</td><td><strong>${esc(p.phase)}</strong></td><td class="wrap">${p.text}</td><td>${esc(p.form || "")}</td></tr>`).join("")}</tbody></table></div></div>`;
    }).join("");
  }

  function didaktik(kap) {
    const D = kap.lehrer.didaktik;
    return `
      ${D.fehlvorstellungen && D.fehlvorstellungen.length ? `<div class="card"><h3>Typische Fehlvorstellungen</h3>
        <table class="vergleich"><thead><tr><th>SuS denken oft …</th><th>Richtig ist …</th></tr></thead>
        <tbody>${D.fehlvorstellungen.map((f) => `<tr><td>${f.falsch}</td><td>${f.richtig}</td></tr>`).join("")}</tbody></table></div>` : ""}
      <div class="grid2">
        <div class="card niveau-karte-B"><h3><span class="niveau-badge niveau-B">B</span> Für schwache SuS</h3><ul>${D.B.map((x) => `<li>${x}</li>`).join("")}</ul></div>
        <div class="card niveau-karte-E"><h3><span class="niveau-badge niveau-E">E</span> Für starke SuS</h3><ul>${D.E.map((x) => `<li>${x}</li>`).join("")}</ul></div>
      </div>
      ${D.tipps && D.tipps.length ? `<div class="card"><h3>Tipps für den Unterricht</h3><ul>${D.tipps.map((x) => `<li>${x}</li>`).join("")}</ul></div>` : ""}`;
  }

  // Quiz- und Python-Lösungen werden aus den Kapiteldaten erzeugt, damit sie immer stimmen
  function loesungen(kap) {
    const teile = [];
    (kap.schritte || []).filter((s) => s.typ === "quiz").forEach((q) => {
      ["B", "E"].forEach((n) => {
        const fragen = q.fragen.filter((f) => !f.nur || f.nur === n);
        teile.push(`<div class="card"><h3>${esc(T(q.titel, n))} <span class="niveau-badge niveau-${n}">${n}</span></h3><ol class="loesung-liste">${fragen.map((f) =>
          `<li><div>${T(f.frage, n)}</div><div class="loesung">${Grafik.icon("check")} ${T(f.optionen, n)[T(f.richtig, n)]}</div>${f.erklaerung ? `<div class="hint">${T(f.erklaerung, n)}</div>` : ""}</li>`).join("")}</ol></div>`);
      });
    });
    (kap.schritte || []).filter((s) => s.typ === "python").forEach((p) => {
      teile.push(`<div class="card"><h3>Musterlösungen Python</h3>${p.aufgaben.map((a) => `
        <div class="py-loesung"><h4><span class="niveau-badge niveau-${a.nur || "E"}">${a.nur || "B/E"}</span> ${esc(T(a.titel, a.nur || "E"))}</h4>
        ${a.loesung ? `<pre class="code-ex">${esc(a.loesung)}</pre>` : `<p class="hint">Offene Aufgabe: Es gibt viele richtige Lösungen.</p>`}
        ${a.loesungNotiz ? `<p class="hint">${a.loesungNotiz}</p>` : ""}</div>`).join("")}</div>`);
    });
    return (kap.lehrer.loesungen || []).map((l) => `<div class="card"><h3>${esc(l.titel)}</h3><div class="text">${l.text}</div></div>`).join("") + teile.join("");
  }

  function folien(kap) {
    const F = kap.lehrer.folien;
    return `
      <div class="card"><p>${F.length} Folien für den Beamer. Steuerung: <kbd>→</kbd>/<kbd>Leertaste</kbd> weiter, <kbd>←</kbd> zurück,
        <kbd>N</kbd> Notizen ein/aus, <kbd>Esc</kbd> beenden. Interaktive Folien funktionieren direkt im Vollbild.</p>
        <div class="actions">
          <button class="btn" type="button" data-praes="E">${Grafik.icon("beamer")} Präsentieren (Niveau E)</button>
          <button class="btn secondary" type="button" data-praes="B">${Grafik.icon("beamer")} Präsentieren (Niveau B)</button>
        </div></div>
      <ol class="folien-liste">${F.map((f, i) => `
        <li class="card"><div class="folie-mini">
          <div><strong>${i + 1}. ${esc(T(f.titel, "E"))}</strong>${f.widget ? ` <span class="chip">interaktiv</span>` : ""}${f.niveau ? ` <span class="niveau-badge niveau-${f.niveau}">nur ${f.niveau}</span>` : ""}
          ${f.notiz ? `<p class="hint">${T(f.notiz, "E")}</p>` : ""}</div>
          <button class="btn secondary small" type="button" data-praes="E" data-start="${i}">ab hier</button></div></li>`).join("")}</ol>`;
  }

  /* ---------- Präsentationsmodus ---------- */
  function praesentieren(kap, niveau, start) {
    const alle = kap.lehrer.folien;
    let liste = alle.filter((f) => !f.niveau || f.niveau === niveau);
    let nr = Math.min(start, liste.length - 1);
    let notizen = false;
    const el = document.createElement("div");
    el.className = "praes band-" + kap.stufe;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Präsentation");
    document.body.appendChild(el);

    function zeige() {
      const f = liste[nr];
      el.innerHTML = `
        <div class="praes-kopf"><span>${kap.stufe}.${kap.nr} ${esc(kap.titel)}</span><span>${nr + 1} / ${liste.length}</span></div>
        <div class="praes-folie">
          <h1>${T(f.titel, niveau)}</h1>
          ${f.text ? `<div class="praes-text">${T(f.text, niveau)}</div>` : ""}
          ${f.widget ? `<div class="praes-widget card"></div>` : ""}
        </div>
        ${notizen && f.notiz ? `<div class="praes-notiz">${T(f.notiz, niveau)}</div>` : ""}
        <div class="praes-leiste">
          <button type="button" data-a="zurueck" aria-label="Zurück">${Grafik.icon("links")}</button>
          <button type="button" data-a="niveau" title="Niveau wechseln">Niveau ${niveau}</button>
          <button type="button" data-a="notizen">${notizen ? "Notizen aus" : "Notizen"}</button>
          <button type="button" data-a="ende">Beenden</button>
          <button type="button" data-a="weiter" aria-label="Weiter">${Grafik.icon("rechts")}</button>
        </div>`;
      if (f.widget && window.UEBUNGEN && UEBUNGEN[f.widget]) {
        UEBUNGEN[f.widget](el.querySelector(".praes-widget"), { niveau, fertig: () => {}, T: (x) => T(x, niveau), esc, optionen: {} });
      }
      el.querySelectorAll("[data-a]").forEach((b) => b.onclick = () => aktion(b.dataset.a));
    }
    function aktion(a) {
      if (a === "weiter" && nr < liste.length - 1) nr++;
      else if (a === "zurueck" && nr > 0) nr--;
      else if (a === "notizen") notizen = !notizen;
      else if (a === "niveau") {
        const aktuell = liste[nr];
        niveau = niveau === "E" ? "B" : "E";
        liste = alle.filter((f) => !f.niveau || f.niveau === niveau);
        nr = Math.max(0, liste.indexOf(aktuell));
      } else if (a === "ende") return beenden();
      zeige();
    }
    function taste(e) {
      if (e.target.closest && e.target.closest("input, textarea, select")) return;
      if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); aktion("weiter"); }
      else if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); aktion("zurueck"); }
      else if (e.key === "n" || e.key === "N") aktion("notizen");
      else if (e.key === "Escape") beenden();
    }
    function beenden() {
      document.removeEventListener("keydown", taste);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      el.remove();
    }
    document.addEventListener("keydown", taste);
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    zeige();
  }

  window.LehrerKapitel = { zeigeUebersicht, zeigeKapitel };
})();
