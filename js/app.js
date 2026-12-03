/*
 * SuS-Ansicht der Lern-App: Anmeldung, Bände (7./8./9.), Kapitel und Schritte.
 */
(function () {
  const app = document.getElementById("app");
  let S = null;          // aktuelle Sitzung
  let F = {};            // Fortschritt der angemeldeten Person
  let aktivesWidget = null;

  /* ---------- Hilfen ---------- */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const niveau = () => (S && S.niveau) || "E";
  // Texte können für B und E verschieden sein: { B: "...", E: "..." }
  const T = (x) => (x && typeof x === "object" && !Array.isArray(x) && ("B" in x || "E" in x)) ? (x[niveau()] ?? x.E ?? x.B) : x;
  const passt = (item) => !item.nur || item.nur === niveau();
  const schritteFuer = (kap) => (kap.schritte || []).filter(passt);
  window.LernApp = { T, niveau, esc, passt };
  const icon = Grafik.icon;

  function shuffle(a) {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  }

  function kapitelProzent(kap) {
    const schritte = schritteFuer(kap);
    if (!schritte.length) return 0;
    const f = (F[kap.id] && F[kap.id].schritte) || {};
    const fertig = schritte.filter((s) => f[s.id] && f[s.id].fertig).length;
    return Math.round((fertig / schritte.length) * 100);
  }
  const schrittFertig = (kap, s) => !!(F[kap.id] && F[kap.id].schritte[s.id] && F[kap.id].schritte[s.id].fertig);

  async function speichern(kap, schritt, daten) {
    await Store.schrittSpeichern(kap.id, schritt.id, daten);
    F = await Store.fortschritt();
    kopfzeile();
  }

  function vorlesen(text) {
    if (!("speechSynthesis" in window)) { alert("Vorlesen funktioniert in diesem Browser leider nicht."); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\s+/g, " "));
    u.lang = "de-CH";
    const stimmen = speechSynthesis.getVoices();
    const de = stimmen.find((v) => v.lang === "de-CH") || stimmen.find((v) => v.lang && v.lang.startsWith("de"));
    if (de) u.voice = de;
    u.rate = niveau() === "B" ? 0.9 : 1;
    speechSynthesis.speak(u);
  }
  // Vorlese-Knöpfe: lesen den Inhalt des umgebenden [data-vorlesen]-Elements
  app.addEventListener("click", (e) => {
    const b = e.target.closest(".vorlesen");
    if (!b) return;
    const box = b.closest("[data-vorlesen]");
    if (box) {
      const kopie = box.cloneNode(true);
      kopie.querySelectorAll(".vorlesen, .no-read").forEach((n) => n.remove());
      vorlesen(kopie.textContent);
    }
  });
  const vorleseKnopf = () => `<button type="button" class="vorlesen" title="Vorlesen" aria-label="Vorlesen">${icon("ton")}</button>`;

  function kopfzeile() {
    const el = document.getElementById("totalProgress");
    if (!S) { el.innerHTML = ""; return; }
    el.innerHTML = `<span class="niveau-badge niveau-${niveau()}" title="Dein Niveau">Niveau ${niveau()}</span>
      <span class="who">${Tiere.bild(S.schueler)} ${esc(S.schueler)}</span>
      <button type="button" class="link" id="logoutBtn">Abmelden</button>`;
    document.getElementById("logoutBtn").onclick = () => { Store.logout(); S = null; location.hash = "#/login"; };
  }

  /* ---------- Router ---------- */
  async function route() {
    if (aktivesWidget && aktivesWidget.destroy) aktivesWidget.destroy();
    aktivesWidget = null;
    if ("speechSynthesis" in window) speechSynthesis.cancel();

    S = await Store.sitzung();
    const teile = (location.hash.replace(/^#\/?/, "") || "").split("/");
    if (!S && teile[0] !== "login") { location.hash = "#/login"; return; }
    if (S) F = await Store.fortschritt();
    kopfzeile();

    uebergang(() => zeichneSeite(teile));
  }

  // Weicher Seitenwechsel: gleiche Titelbilder gleiten von der Übersicht ins Kapitel und zurück
  function uebergang(zeichnen) {
    if (!document.startViewTransition || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return zeichnen();
    const v = document.startViewTransition(zeichnen);
    [v.ready, v.finished].forEach((p) => p.catch(() => {})); // übersprungene Übergänge sind kein Fehler
  }

  function zeichneSeite(teile) {
    if (teile[0] === "login") zeigeLogin();
    else if (teile[0] === "kapitel" && teile[2] === "fertig") zeigeAbschluss(teile[1]);
    else if (teile[0] === "kapitel" && teile[2] != null) zeigeSchritt(teile[1], Number(teile[2]));
    else if (teile[0] === "kapitel") zeigeKapitel(teile[1]);
    else zeigeStart(Number(teile[1]) || S.stufe || 7);
    app.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);

  // Fehler beim Speichern/Laden (z. B. keine Verbindung) gut sichtbar melden
  function meldung(text) {
    let el = document.getElementById("meldung");
    if (!el) {
      el = document.createElement("div");
      el.id = "meldung";
      el.className = "meldung";
      el.setAttribute("role", "alert");
      document.body.appendChild(el);
    }
    el.innerHTML = `<span>${esc(text)}</span><button type="button" aria-label="Schliessen">${icon("kreuz")}</button>`;
    el.querySelector("button").onclick = () => el.remove();
    clearTimeout(meldung.t);
    meldung.t = setTimeout(() => el.remove(), 8000);
  }
  window.addEventListener("unhandledrejection", (e) => {
    const msg = (e.reason && e.reason.message) || "Unbekannter Fehler";
    meldung(/Sitzung|angemeldet/i.test(msg) ? "Du wurdest abgemeldet. Bitte melde dich neu an." : "Nicht gespeichert: " + msg);
  });

  document.getElementById("homeBtn").onclick = () => { location.hash = S ? "#/" : "#/login"; };

  /* ---------- Login ---------- */
  function zeigeLogin() {
    if (S) { location.hash = "#/"; return; }
    app.innerHTML = `
      <div class="anmeldung">
      <div class="anmeldung-bild" id="tierbild" aria-hidden="true"></div>
      <div class="login">
        <h1>Anmelden</h1>
        <p class="lead">Melde dich mit den zwei Codes von deiner Lehrperson an.</p>
        <form id="loginForm" autocomplete="off">
          <label>Klassencode <input name="klasse" required placeholder="z. B. 7K4PX" autocapitalize="characters"></label>
          <label>Dein persönlicher Code <input name="code" required placeholder="z. B. FUCHS-27" autocapitalize="characters"></label>
          <p class="error" id="loginError" role="alert"></p>
          <button class="btn" type="submit">Anmelden ${icon("rechts")}</button>
        </form>
        ${Store.modus === "demo" ? `<details class="demo-box">
          <summary>Nur ausprobieren (Demo)</summary>
          <p>Probiere die App ohne Klasse aus, mit dem Niveau B oder E.</p>
          <div class="actions">
            <button class="btn secondary" type="button" data-demo="TEST-B">Demo Niveau B</button>
            <button class="btn secondary" type="button" data-demo="TEST-E">Demo Niveau E</button>
          </div>
        </details>` : ""}
        <p class="hint">Lehrperson? <a href="lehrer.html">Zum Bereich für Lehrpersonen</a></p>
      </div></div>`;
    const err = document.getElementById("loginError");
    // Links eine Auswahl von Tieren; sobald der eigene Code getippt ist, erscheint das eigene Tier
    const bild = document.getElementById("tierbild");
    const auswahl = shuffle(Tiere.alle).slice(0, 12);
    let gezeigt = null;
    const tierZeigen = () => {
      const code = document.querySelector("#loginForm [name=code]").value;
      const eigenes = Tiere.kennt(code) ? Tiere.name(code) : "";
      if (eigenes === gezeigt) return;
      gezeigt = eigenes;
      bild.className = "anmeldung-bild" + (eigenes ? " eigenes band-" + (7 + Tiere.alle.indexOf(code.toUpperCase().split("-")[0].trim()) % 3) : "");
      bild.innerHTML = eigenes
        ? `<p>Hallo ${esc(eigenes)}</p>${Tiere.bild(code, { froh: true })}`
        : auswahl.map((t, i) => `<span class="band-${7 + (i + Math.floor(i / 3)) % 3}">${Tiere.bild(t)}</span>`).join("");
    };
    document.querySelector("#loginForm [name=code]").oninput = tierZeigen;
    tierZeigen();
    document.getElementById("loginForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const knopf = e.target.querySelector("button[type=submit]");
      knopf.disabled = true;
      err.textContent = "";
      try { await Store.login(fd.get("klasse"), fd.get("code")); location.hash = "#/"; }
      catch (x) { err.textContent = x.message; }
      finally { knopf.disabled = false; }
    };
    app.querySelectorAll("[data-demo]").forEach((b) => b.onclick = async () => {
      await Store.demoAnlegen();
      await Store.login("DEMO", b.dataset.demo);
      location.hash = "#/";
    });
  }

  /* ---------- Start: Bände ---------- */
  function zeigeStart(stufe) {
    const kapitel = KAPITEL.filter((k) => k.stufe === stufe);
    // Vorschlag zum Weiterarbeiten: zuerst ein angefangenes, sonst das erste offene Kapitel
    const offen = kapitel.filter((k) => k.schritte && k.schritte.length && kapitelProzent(k) < 100);
    const weiter = offen.find((k) => kapitelProzent(k) > 0) || offen[0];
    const schritt = weiter ? Math.max(0, schritteFuer(weiter).findIndex((s) => !schrittFertig(weiter, s))) : 0;
    app.innerHTML = `
      <nav class="tabs" aria-label="Klassenstufe">
        ${[7, 8, 9].map((s) => `<a class="tab" aria-selected="${s === stufe}" ${s === stufe ? `aria-current="page"` : ""} href="#/band/${s}">${s}. Klasse</a>`).join("")}
      </nav>
      <section class="band-kopf band-${stufe}">
        ${Grafik.formen(8)}
        ${Tiere.bild(S.schueler, { klasse: "band-tier", froh: kapitel.some((k) => kapitelProzent(k) === 100) })}
        <div>
          <span>Informatische Bildung ${stufe}</span>
          <h1>Hallo ${esc(Tiere.name(S.schueler))}</h1>
          <p class="lead">${niveau() === "B" ? "Wähle ein Kapitel. Arbeite Schritt für Schritt." : "Sechs Kapitel zu Medien, Informatik und Anwendungen. Arbeite sie der Reihe nach oder nach Auftrag deiner Lehrperson durch."}</p>
        </div>
        ${weiter ? `<div class="weiter-box">
          <p>Kapitel ${weiter.stufe}.${weiter.nr}<strong>${esc(weiter.titel)}</strong></p>
          <a class="btn" href="#/kapitel/${weiter.id}${kapitelProzent(weiter) ? `/${schritt}` : ""}">${kapitelProzent(weiter) ? "Weiterarbeiten" : "Kapitel öffnen"} ${icon("rechts")}</a>
        </div>` : ""}
      </section>
      <div class="grid">
        ${kapitel.map((k) => {
          const bereit = !!(k.schritte && k.schritte.length);
          const p = kapitelProzent(k);
          return `<${bereit ? "a" : "div"} class="topic-card ${bereit ? "" : "locked"}" ${bereit ? `href="#/kapitel/${k.id}"` : ""}>
            <div class="cover-rahmen band-${k.stufe}"><div style="view-transition-name:bild-${k.id}">${Grafik.cover(k)}</div>${bereit && p === 100 ? `<span class="stempel">${Tiere.bild(S.schueler, { froh: true })}</span>` : ""}</div>
            <span class="kap-nr">Kapitel ${k.stufe}.${k.nr}</span>
            <h3>${esc(k.titel)}</h3>
            <p>${esc(k.kurz)}</p>
            <div class="stand">${bereit
              ? `<div class="bar" aria-hidden="true"><span style="width:${p}%"></span></div><span class="bar-label">${p === 100 ? "Abgeschlossen" : p ? `${p} % erledigt` : "Noch nicht begonnen"}</span>`
              : `<span class="bar-label">In Vorbereitung</span>`}</div>
          </${bereit ? "a" : "div"}>`;
        }).join("")}
      </div>`;
  }

  /* ---------- Kapitel-Übersicht ---------- */
  const TYP_LABEL = { lesen: "Lernen", uebung: "Üben", quiz: "Quiz", auftrag: "Auftrag", python: "Programmieren", lernkontrolle: "Lernkontrolle" };
  const TYP_ICON = { lesen: "buch", uebung: "uebung", quiz: "quiz", auftrag: "auftrag", python: "code", lernkontrolle: "ziel" };

  const krumen = (kap, letzter) => `
    <nav class="krumen" aria-label="Du bist hier">
      <a href="#/band/${kap.stufe}">${kap.stufe}. Klasse</a>
      ${letzter ? `<a href="#/kapitel/${kap.id}">${esc(kap.titel)}</a><span aria-current="page">${esc(letzter)}</span>` : `<span aria-current="page">${esc(kap.titel)}</span>`}
    </nav>`;

  function zeigeKapitel(id) {
    const kap = kapitelById(id);
    if (!kap || !kap.schritte) { location.hash = "#/"; return; }
    const schritte = schritteFuer(kap);
    const naechster = schritte.findIndex((s) => !schrittFertig(kap, s));
    app.innerHTML = `<div class="band-${kap.stufe}">
      ${krumen(kap)}
      <section class="kap-hero">
        <div class="kap-hero-bild" style="view-transition-name:bild-${kap.id}">${Grafik.cover(kap, true)}</div>
        <div class="kap-hero-text">
          <span class="kap-nr">Kapitel ${kap.stufe}.${kap.nr}</span>
          <h1>${esc(kap.titel)}</h1>
          <p>${esc(kap.kurz)}</p>
          <a class="btn" href="#/kapitel/${kap.id}/${naechster < 0 ? 0 : naechster}">${naechster < 0 ? "Nochmals ansehen" : naechster === 0 ? "Starten" : "Weiterarbeiten"} ${icon("rechts")}</a>
        </div>
      </section>
      <div class="kap-spalten">
        <section>
          <h2>Inhalt</h2>
          <ol class="steps">
            ${schritte.map((s, i) => `
              <li><a class="step ${i === naechster ? "next" : ""}" href="#/kapitel/${kap.id}/${i}">
                <span class="step-nr">${i + 1}</span>
                <span class="step-text">${esc(T(s.titel))}<small>${icon(TYP_ICON[s.typ])} ${TYP_LABEL[s.typ]}${s.nur === "E" ? ", Vertiefung" : ""}</small></span>
                <span class="step-res">${resultatText(kap, s)}${schrittFertig(kap, s) ? `${icon("check")}<span class="sr-only">erledigt</span>` : ""}</span>
              </a></li>`).join("")}
          </ol>
        </section>
        <section class="ziele" data-vorlesen>
          <div class="mit-ton"><h2>${niveau() === "B" ? "Das lernst du" : "Kompetenzen"}</h2>${vorleseKnopf()}</div>
          <ul>${(kap.kompetenzen || []).map((k) => `<li>${esc(T(k.text))} <span class="chip no-read">${esc(T(k.code))}</span></li>`).join("")}</ul>
        </section>
      </div></div>`;
  }

  /* ---------- Abschluss eines Kapitels ---------- */
  function zeigeAbschluss(id) {
    const kap = kapitelById(id);
    if (!kap || !kap.schritte) { location.hash = "#/"; return; }
    const schritte = schritteFuer(kap);
    const offen = schritte.map((s, i) => ({ s, i })).filter(({ s }) => !schrittFertig(kap, s));
    const quiz = schritte.find((s) => s.typ === "quiz");
    const r = quiz && F[kap.id] && F[kap.id].schritte[quiz.id];
    const naechstes = KAPITEL.find((k) => k.stufe === kap.stufe && k.schritte && k.schritte.length && k.id !== kap.id && kapitelProzent(k) < 100);
    app.innerHTML = `<div class="band-${kap.stufe}">
      ${krumen(kap, offen.length ? "Fast fertig" : "Abschluss")}
      ${offen.length ? `
        <section class="abschluss offen">
          <div class="abschluss-text">
            <h1>Fast fertig</h1>
            <p class="lead">${offen.length === 1 ? "Ein Schritt fehlt noch:" : `${offen.length} Schritte fehlen noch:`}</p>
            <ol class="steps">${offen.map(({ s, i }) => `<li><a class="step" href="#/kapitel/${kap.id}/${i}"><span class="step-nr">${i + 1}</span><span class="step-text">${esc(T(s.titel))}<small>${icon(TYP_ICON[s.typ])} ${TYP_LABEL[s.typ]}</small></span><span class="step-res">${icon("rechts")}</span></a></li>`).join("")}</ol>
          </div>
          ${Tiere.bild(S.schueler, { klasse: "abschluss-tier" })}
        </section>` : `
        <section class="abschluss">
          ${Grafik.formen(8)}
          <div class="abschluss-text">
            <span>Kapitel ${kap.stufe}.${kap.nr}</span>
            <h1>Geschafft, ${esc(Tiere.name(S.schueler))}!</h1>
            <p class="lead">Du hast «${esc(kap.titel)}» abgeschlossen.${r && r.punkte != null ? ` Dein bestes Quiz: ${r.punkte} von ${r.max}.` : ""}</p>
            <div class="actions">
              ${naechstes ? `<a class="btn" href="#/kapitel/${naechstes.id}">Nächstes Kapitel ${icon("rechts")}</a>` : ""}
              <a class="btn ${naechstes ? "secondary" : ""}" href="#/band/${kap.stufe}">Zur Übersicht</a>
            </div>
          </div>
          ${Tiere.bild(S.schueler, { klasse: "abschluss-tier", froh: true })}
        </section>`}
      </div>`;
    if (!offen.length) Grafik.konfetti(app.querySelector(".abschluss"));
  }

  function resultatText(kap, s) {
    const r = F[kap.id] && F[kap.id].schritte[s.id];
    if (!r) return "";
    if (r.punkte != null) return `<span class="step-res">${r.punkte}/${r.max}</span>`;
    return "";
  }

  /* ---------- Schritt ---------- */
  function zeigeSchritt(id, idx) {
    const kap = kapitelById(id);
    if (!kap || !kap.schritte) { location.hash = "#/"; return; }
    const schritte = schritteFuer(kap);
    const s = schritte[idx];
    if (!s) { location.hash = `#/kapitel/${id}`; return; }

    app.innerHTML = `<div class="band-${kap.stufe}">
      ${krumen(kap, T(s.titel))}
      <div class="schritt-layout">
        <nav class="inhalt" aria-label="Schritte in diesem Kapitel">
          <a class="inhalt-titel" href="#/kapitel/${kap.id}">${kap.stufe}.${kap.nr} ${esc(kap.titel)}</a>
          <ol>${schritte.map((x, i) => `<li><a href="#/kapitel/${kap.id}/${i}" ${i === idx ? `aria-current="step"` : ""}>
            <span>${schrittFertig(kap, x) ? `${icon("check")}<span class="sr-only">erledigt</span>` : i + 1}</span><span>${esc(T(x.titel))}</span></a></li>`).join("")}</ol>
        </nav>
        <article>
          <div class="schritt-leiste" aria-hidden="true">
            ${schritte.map((x, i) => `<a tabindex="-1" href="#/kapitel/${kap.id}/${i}" class="${i === idx ? "cur" : schrittFertig(kap, x) ? "done" : ""}"></a>`).join("")}
          </div>
          <div class="schritt-typ">${icon(TYP_ICON[s.typ])} ${TYP_LABEL[s.typ]}, Schritt ${idx + 1} von ${schritte.length}</div>
          <h1>${esc(T(s.titel))}</h1>
          <div id="schritt"></div>
          <div class="actions nav">
            ${idx > 0 ? `<a class="btn secondary" href="#/kapitel/${kap.id}/${idx - 1}">${icon("links")} Zurück</a>` : ""}
            <span class="spacer"></span>
            <a class="btn ${schrittFertig(kap, s) ? "" : "secondary"}" id="weiter" href="${idx + 1 < schritte.length ? `#/kapitel/${kap.id}/${idx + 1}` : `#/kapitel/${kap.id}/fertig`}">
              ${idx + 1 < schritte.length ? `Weiter ${icon("rechts")}` : "Kapitel abschliessen"}</a>
          </div>
        </article>
      </div></div>`;

    const box = document.getElementById("schritt");
    const fertig = (daten = {}) => speichern(kap, s, Object.assign({ fertig: true }, daten)).then(() => {
      const w = document.getElementById("weiter");
      if (w) w.classList.remove("secondary");
    });
    const ctx = { kap, schritt: s, fertig, T, niveau: niveau(), esc };

    switch (s.typ) {
      case "lesen": renderLesen(box, ctx); break;
      case "quiz": renderQuiz(box, ctx); break;
      case "uebung": renderUebung(box, ctx); break;
      case "auftrag": renderAuftrag(box, ctx); break;
      case "python": renderPython(box, ctx); break;
      case "lernkontrolle": renderLernkontrolle(box, ctx); break;
    }
  }

  /* Lernteil: Karten mit Text, "Merke"-Kasten und Vorlesen */
  function renderLesen(box, { schritt, fertig }) {
    const karten = schritt.karten.filter(passt);
    box.innerHTML = `<div class="lesson">${karten.map((k) => `
      <div class="card ${k.nur === "E" ? "vertiefung" : ""}" data-vorlesen>
        ${vorleseKnopf()}
        ${k.nur === "E" ? `<span class="chip no-read">Vertiefung</span>` : ""}
        ${k.titel ? `<h3>${esc(T(k.titel))}</h3>` : ""}
        <div class="text">${T(k.text)}</div>
        ${k.merke ? `<div class="merke"><strong>Merke</strong> ${T(k.merke)}</div>` : ""}
      </div>`).join("")}</div>`;
    fertig();
  }

  /* Quiz: Fragen gemischt, sofortige Rückmeldung, Tipp für B */
  function renderQuiz(box, ctx) {
    const fragen = shuffle(ctx.schritt.fragen.filter(passt));
    let nr = 0, punkte = 0, falsch = [], vollesQuiz = true;

    function frage() {
      const q = fragen[nr];
      const optionen = shuffle(T(q.optionen).map((text, i) => ({ text, ok: i === T(q.richtig) })));
      box.innerHTML = `
        <div class="card" data-vorlesen>
          ${vorleseKnopf()}
          <div class="quiz-head no-read"><span>Frage ${nr + 1} von ${fragen.length}</span><span>${punkte} richtig</span></div>
          <p class="question">${T(q.frage)}</p>
          ${q.tipp && niveau() === "B" ? `<details class="tipp no-read"><summary>Tipp anzeigen</summary>${T(q.tipp)}</details>` : ""}
          <div class="options">${optionen.map((o, i) => `<button type="button" class="option" data-i="${i}"><span>${o.text}</span></button>`).join("")}</div>
          <div id="fb"></div>
        </div>`;
      box.querySelectorAll(".option").forEach((b) => b.onclick = () => {
        const o = optionen[b.dataset.i];
        box.querySelectorAll(".option").forEach((x, i) => {
          x.disabled = true;
          if (optionen[i].ok) { x.classList.add("correct"); x.insertAdjacentHTML("beforeend", icon("check")); }
        });
        if (o.ok) punkte++; else { b.classList.add("wrong"); b.insertAdjacentHTML("beforeend", icon("kreuz")); falsch.push(q); }
        box.querySelector("#fb").innerHTML = `
          <div class="feedback ${o.ok ? "ok" : "bad"}" role="status">
            <strong>${o.ok ? "Richtig." : "Das stimmt nicht."}</strong> ${T(q.erklaerung) || ""}
          </div>
          <div class="actions"><button class="btn" type="button" id="next">${nr + 1 < fragen.length ? "Nächste Frage" : "Resultat anzeigen"}</button></div>`;
        box.querySelector("#next").onclick = () => { nr++; nr < fragen.length ? frage() : resultat(); };
        box.querySelector("#next").focus();
      });
    }

    function resultat() {
      const anteil = punkte / fragen.length;
      // Nur ganze Durchgänge zählen fürs Resultat; "Fehler wiederholen" ist Training
      if (vollesQuiz) ctx.fertig({ punkte, max: fragen.length });
      box.innerHTML = `
        <div class="card result">
          ${Tiere.bild(S.schueler, { froh: anteil >= 0.5 })}
          <div class="score">${punkte} / ${fragen.length}</div>
          <p>${anteil >= 0.8 ? "Sehr gut, das sitzt." : anteil >= 0.5 ? "Gut! Schau dir die Fehler nochmals an." : "Lies den Lernteil nochmals und versuche es dann wieder."}</p>
          <div class="actions center">
            ${falsch.length ? `<button class="btn secondary" type="button" id="fehler">Fehler wiederholen</button>` : ""}
            <button class="btn secondary" type="button" id="neu">Ganzes Quiz nochmals</button>
          </div>
        </div>`;
      if (anteil >= 0.8) Grafik.konfetti(box.querySelector(".result"), 60);
      const neu = (liste, voll) => { fragen.splice(0, fragen.length, ...shuffle(liste)); nr = 0; punkte = 0; falsch = []; vollesQuiz = voll; frage(); };
      const fb = box.querySelector("#fehler");
      if (fb) { const f = falsch.slice(); fb.onclick = () => neu(f, false); }
      box.querySelector("#neu").onclick = () => neu(ctx.schritt.fragen.filter(passt), true);
    }
    frage();
  }

  /* Interaktive Übungen aus uebungen.js */
  function renderUebung(box, ctx) {
    const s = ctx.schritt;
    box.innerHTML = `
      ${s.auftrag ? `<div class="card auftrag-text" data-vorlesen>${vorleseKnopf()}${T(s.auftrag)}</div>` : ""}
      <div class="card" id="widget"></div>`;
    const fabrik = window.UEBUNGEN && UEBUNGEN[s.widget];
    if (!fabrik) { box.querySelector("#widget").textContent = "Diese Übung fehlt."; return; }
    aktivesWidget = fabrik(box.querySelector("#widget"), Object.assign({}, ctx, { optionen: s.optionen || {} }));
  }

  /* Auftrag: Anleitung, Übungsdatei, Checkliste, optional Abgabe */
  async function renderAuftrag(box, ctx) {
    const kap = ctx.kap;
    const s = Object.assign({}, ctx.schritt);
    if (s.abgabe && !passt(s.abgabe)) s.abgabe = null; // Abgabe kann nur für ein Niveau gelten
    const gespeichert = (F[kap.id] && F[kap.id].schritte[s.id]) || {};
    const haken = gespeichert.haken || {};
    const liste = T(s.checkliste) || [];
    const abgabe = s.abgabe ? await Store.meineAbgabe(kap.id, s.id) : null;
    box.innerHTML = `
      <div class="card" data-vorlesen>${vorleseKnopf()}${T(s.text)}</div>
      ${s.datei ? `<div class="card datei">${icon("datei")}<div><strong>Übungsdatei</strong><br><a href="${esc(s.datei.href)}" download>${esc(s.datei.name)} herunterladen</a></div></div>` : ""}
      ${s.schritte ? `<div class="card anleitung" data-vorlesen>${vorleseKnopf()}<h3>Anleitung</h3><ol>${T(s.schritte).map((x) => `<li>${x}</li>`).join("")}</ol></div>` : ""}
      ${liste.length ? `<div class="card"><h3>Checkliste</h3><ul class="checklist">${liste.map((x, i) => `
        <li><label><input type="checkbox" data-i="${i}" ${haken[i] ? "checked" : ""}> <span>${x}</span></label></li>`).join("")}</ul></div>` : ""}
      ${s.abgabe ? `<div class="card abgabe">
        <h3>Abgabe</h3>
        <p>${T(s.abgabe.text) || "Lade deine fertige Datei hoch. Deine Lehrperson sieht sie dann."}</p>
        <p id="abgabeStatus">${abgabe ? `${icon("check")} Abgegeben: <strong>${esc(abgabe.name)}</strong> (${new Date(abgabe.zeit).toLocaleString("de-CH")})` : "Noch nichts abgegeben."}</p>
        <div class="tool-row"><input type="file" id="datei" accept="${esc(s.abgabe.accept || "")}"><button class="btn" type="button" id="hochladen">${abgabe ? "Neue Version abgeben" : "Abgeben"}</button></div>
        <p class="error" id="abgabeFehler" role="alert"></p>
      </div>` : ""}`;

    const pruefen = () => {
      const h = {};
      box.querySelectorAll(".checklist input").forEach((c) => { h[c.dataset.i] = c.checked; });
      const alle = Object.values(h).filter(Boolean).length === liste.length;
      // Mit Abgabe zählt der Auftrag als erledigt, sobald die Datei abgegeben ist
      const aktuell = (F[kap.id] && F[kap.id].schritte[s.id]) || {};
      const erledigt = s.abgabe ? !!aktuell.datei : alle;
      speichern(kap, s, { haken: h, fertig: erledigt });
      if (erledigt) { const w = document.getElementById("weiter"); if (w) w.classList.remove("secondary"); }
    };
    box.querySelectorAll(".checklist input").forEach((c) => c.onchange = pruefen);

    const knopf = box.querySelector("#hochladen");
    if (knopf) knopf.onclick = async () => {
      const f = box.querySelector("#datei").files[0];
      const fehler = box.querySelector("#abgabeFehler");
      fehler.textContent = "";
      if (!f) { fehler.textContent = "Wähle zuerst eine Datei aus."; return; }
      try {
        knopf.disabled = true;
        await Store.abgeben(kap.id, s.id, f);
        F = await Store.fortschritt();
        box.querySelector("#abgabeStatus").innerHTML = `${icon("check")} Abgegeben: <strong>${esc(f.name)}</strong> (gerade eben)`;
        const w = document.getElementById("weiter");
        if (w) w.classList.remove("secondary");
      } catch (x) { fehler.textContent = x.message; }
      finally { knopf.disabled = false; }
    };
  }

  /* Programmieren mit Python (python.js) */
  function renderPython(box, ctx) {
    if (!window.PythonUebung) { box.textContent = "Python-Modul fehlt."; return; }
    const gespeichert = (F[ctx.kap.id] && F[ctx.kap.id].schritte[ctx.schritt.id]) || {};
    aktivesWidget = PythonUebung(box, Object.assign({}, ctx, { gespeichert, vorleseKnopf, speicherZwischenstand: (d) => speichern(ctx.kap, ctx.schritt, d) }));
  }

  /* Lernkontrolle: Ich-kann-Sätze mit Selbsteinschätzung */
  function renderLernkontrolle(box, { kap, schritt: s, fertig }) {
    const alt = (F[kap.id] && F[kap.id].schritte[s.id] && F[kap.id].schritte[s.id].selbst) || {};
    const saetze = s.ichKann.filter(passt);
    const stufen = [["gesicht0", "noch nicht"], ["gesicht1", "mit Hilfe"], ["gesicht2", "sicher"]];
    box.innerHTML = `
      <div class="card" data-vorlesen>${vorleseKnopf()}<p>${niveau() === "B" ? "Wie gut kannst du das? Klicke ehrlich an." : "Schätze ein, wie sicher du diese Kompetenzen beherrschst."}</p></div>
      <div class="card"><ul class="ichkann">${saetze.map((x, i) => `
        <li><span>${T(x.text)}${x.nur === "E" ? ` <span class="chip">E</span>` : ""}</span>
          <span class="smileys" role="radiogroup" aria-label="Einschätzung">${stufen.map(([e, l], w) => `
            <button type="button" role="radio" aria-checked="${alt[i] === w}" data-i="${i}" data-w="${w}" title="${l}">${icon(e)}<small>${l}</small></button>`).join("")}</span>
        </li>`).join("")}</ul></div>
      <p class="hint" id="lkHint"></p>`;
    const werte = Object.assign({}, alt);
    box.querySelectorAll(".smileys button").forEach((b) => b.onclick = () => {
      werte[b.dataset.i] = Number(b.dataset.w);
      b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-checked", x === b));
      const alle = saetze.every((_, i) => werte[i] != null);
      box.querySelector("#lkHint").textContent = alle ? "Danke! Deine Einschätzung ist gespeichert." : "";
      speichern(kap, s, { selbst: werte, fertig: alle });
      if (alle) { const w = document.getElementById("weiter"); if (w) w.classList.remove("secondary"); }
    });
  }

  route();
})();
