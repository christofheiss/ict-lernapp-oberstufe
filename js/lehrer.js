/*
 * Lehrpersonen-Übersicht: Klassen anlegen, Pseudonym-Codes verwalten,
 * Niveau B/E pro Klasse oder pro SuS setzen, Fortschritt und Abgaben ansehen.
 */
(function () {
  const app = document.getElementById("app");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const T = (x, n) => (x && typeof x === "object" && !Array.isArray(x) && ("B" in x || "E" in x)) ? (x[n] ?? x.E ?? x.B) : x;
  const fertigeKapitel = () => KAPITEL.filter((k) => k.schritte && k.schritte.length);
  const schritteFuer = (kap, n) => kap.schritte.filter((s) => !s.nur || s.nur === n);
  const datum = (t) => t ? new Date(t).toLocaleString("de-CH", { dateStyle: "short", timeStyle: "short" }) : "–";

  const EMAIL = Store.lehrerModus === "email";
  // Link aus der E-Mail «Passwort zurücksetzen» (vor dem Laden von Supabase merken, das die Adresse leert)
  let passwortNeu = /type=recovery/.test(location.hash);

  async function angemeldet() {
    if (EMAIL) return Store.lehrerAngemeldet();
    try { return sessionStorage.getItem("ictlernapp.lehrer") === "1"; } catch (e) { return window.__lehrer === true; }
  }
  function setAngemeldet() { try { sessionStorage.setItem("ictlernapp.lehrer", "1"); } catch (e) { window.__lehrer = true; } }

  function kopf(an) {
    const el = document.querySelector(".topbar .total");
    const bereich = /^#\/(themen|thema)/.test(location.hash) ? "themen" : "klassen";
    el.innerHTML = `${an ? `<nav class="lehrer-nav"><a href="#/" class="${bereich === "klassen" ? "aktiv" : ""}">Klassen</a><a href="#/themen/7" class="${bereich === "themen" ? "aktiv" : ""}">Themen & Unterricht</a></nav>` : ""}
      <a href="index.html">Zur SuS-Ansicht</a>${an && EMAIL ? ` <button type="button" class="link" id="abmelden">Abmelden</button>` : ""}`;
    const b = document.getElementById("abmelden");
    if (b) b.onclick = async () => { await Store.lehrerLogout(); location.replace("lehrer.html"); }; // neu laden: geladene Inhalte aus dem Speicher entfernen
  }

  async function route() {
    let an;
    try { an = await angemeldet(); }
    catch (e) { app.innerHTML = `<div class="login card"><h1>Keine Verbindung</h1><p class="error">${esc(e.message)}</p></div>`; return; }
    kopf(an);
    if (!an) return EMAIL ? zeigeEmailLogin() : zeigePin();
    if (passwortNeu) return zeigeNeuesPasswort();
    const t = (location.hash.replace(/^#\/?/, "") || "").split("/");
    window.scrollTo(0, 0);
    if (t[0] === "themen") return LehrerKapitel.zeigeUebersicht(app, Number(t[1]) || 7);
    if (t[0] === "thema") return LehrerKapitel.zeigeKapitel(app, t[1], t[2]);
    if (t[0] === "klasse" && t[2] === "sus") return zeigeSus(t[1], decodeURIComponent(t[3]));
    if (t[0] === "klasse") return zeigeKlasse(t[1]);
    return zeigeKlassen();
  }
  window.addEventListener("hashchange", route);

  /* ---------- PIN ---------- */
  async function zeigePin() {
    const neu = !(await Store.lehrerHatPin());
    app.innerHTML = `
      <div class="login card">
        <h1>Lehrpersonen-Bereich</h1>
        <p class="lead">${neu ? "Lege eine PIN fest (mind. 4 Zeichen). Du brauchst sie bei jedem Öffnen." : "Gib deine PIN ein."}</p>
        <form id="pinForm">
          <label>PIN <input type="password" name="pin" minlength="4" required autocomplete="${neu ? "new-password" : "current-password"}"></label>
          ${neu ? `<label>PIN wiederholen <input type="password" name="pin2" minlength="4" required autocomplete="new-password"></label>` : ""}
          <p class="error" id="pinErr" role="alert"></p>
          <button class="btn" type="submit">${neu ? "PIN festlegen" : "Anmelden"}</button>
        </form>
        ${Store.modus === "demo" ? `<p class="hint">Demo-Modus: Alle Daten liegen nur in diesem Browser. Die SuS-Ansicht muss im selben Browser geöffnet werden, damit ihr Fortschritt hier erscheint.</p>` : ""}
      </div>`;
    document.getElementById("pinForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const err = document.getElementById("pinErr");
      if (neu && fd.get("pin") !== fd.get("pin2")) { err.textContent = "Die PINs stimmen nicht überein."; return; }
      try { await Store.lehrerLogin(fd.get("pin")); setAngemeldet(); route(); }
      catch (x) { err.textContent = x.message; }
    };
  }

  /* ---------- Anmeldung mit E-Mail (Server-Modus) ---------- */
  function zeigeEmailLogin() {
    app.innerHTML = `
      <div class="login card">
        <h1>Lehrpersonen-Bereich</h1>
        <p class="lead">Melde dich mit deinem Lehrpersonen-Konto an.</p>
        <form id="loginForm">
          <label>E-Mail <input type="email" name="email" required autocomplete="username"></label>
          <label>Passwort <input type="password" name="pw" required autocomplete="current-password"></label>
          <p class="error" id="err" role="alert"></p>
          <button class="btn" type="submit">Anmelden</button>
        </form>
        <p class="hint"><button type="button" class="link" id="vergessen">Passwort vergessen?</button></p>
      </div>`;
    const form = document.getElementById("loginForm");
    const err = document.getElementById("err");
    form.onsubmit = async (e) => {
      e.preventDefault();
      const knopf = form.querySelector("button[type=submit]");
      knopf.disabled = true; err.textContent = "";
      try { await Store.lehrerLoginEmail(form.email.value, form.pw.value); route(); }
      catch (x) { err.textContent = x.message; }
      finally { knopf.disabled = false; }
    };
    document.getElementById("vergessen").onclick = async () => {
      if (!form.email.value) { err.textContent = "Gib zuerst deine E-Mail-Adresse ein."; return; }
      try {
        await Store.passwortZuruecksetzen(form.email.value);
        err.textContent = "";
        form.insertAdjacentHTML("afterend", `<p class="hint">Falls es ein Konto mit dieser Adresse gibt, kommt gleich eine E-Mail mit einem Link.</p>`);
      } catch (x) { err.textContent = x.message; }
    };
  }

  function zeigeNeuesPasswort() {
    app.innerHTML = `
      <div class="login card">
        <h1>Neues Passwort</h1>
        <form id="pwForm">
          <label>Neues Passwort (mind. 10 Zeichen) <input type="password" name="pw" minlength="10" required autocomplete="new-password"></label>
          <label>Wiederholen <input type="password" name="pw2" minlength="10" required autocomplete="new-password"></label>
          <p class="error" id="err" role="alert"></p>
          <button class="btn" type="submit">Speichern</button>
        </form>
      </div>`;
    const form = document.getElementById("pwForm");
    form.onsubmit = async (e) => {
      e.preventDefault();
      const err = document.getElementById("err");
      if (form.pw.value !== form.pw2.value) { err.textContent = "Die Passwörter stimmen nicht überein."; return; }
      try { await Store.passwortSetzen(form.pw.value); passwortNeu = false; location.hash = "#/"; route(); }
      catch (x) { err.textContent = x.message; }
    };
  }

  /* ---------- Klassenliste ---------- */
  async function zeigeKlassen() {
    const liste = await Store.klassen();
    app.innerHTML = `
      <h1>Meine Klassen</h1>
      ${Store.modus === "demo" ? `<div class="hinweis-box"><strong>Demo-Modus:</strong> Daten werden nur in diesem Browser gespeichert. Für den Unterricht mit eigenen Geräten der SuS braucht es den Server (siehe README).</div>` : ""}
      <div class="klassen-grid">
        ${liste.map((k) => `
          <a class="klasse-karte band-${k.stufe}" href="#/klasse/${k.code}">
            <div class="kap-nr"><span>${k.stufe}. Klasse</span><span class="niveau-badge">Niveau ${k.niveau}</span></div>
            <h3>${esc(k.name)}</h3>
            <p>Klassencode <code>${k.code}</code>, ${Object.keys(k.schueler).length} SuS</p>
          </a>`).join("") || `<p class="hint">Noch keine Klassen. Lege unten eine an.</p>`}
      </div>

      <h2>Neue Klasse anlegen</h2>
      <form class="card form-grid" id="neu">
        <label>Name <input name="name" required placeholder="z. B. 1. Sek B"></label>
        <label>Klassenstufe <select name="stufe"><option>7</option><option>8</option><option>9</option></select></label>
        <label>Niveau <select name="niveau"><option value="B">B (Basis)</option><option value="E" selected>E (Erweitert)</option></select></label>
        <label>Anzahl SuS-Codes <input type="number" name="anzahl" min="1" max="40" value="20" required></label>
        <div class="span2">
          <p class="hint">Das Niveau gilt für alle SuS der Klasse. Du kannst es danach pro SuS ändern (z. B. bei gemischten Klassen).</p>
          <button class="btn" type="submit">Klasse anlegen</button>
        </div>
      </form>`;
    document.getElementById("neu").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const k = await Store.klasseErstellen({ name: fd.get("name"), stufe: fd.get("stufe"), niveau: fd.get("niveau"), anzahl: Number(fd.get("anzahl")) });
      location.hash = `#/klasse/${k.code}`;
    };
  }

  /* ---------- Klasse: Fortschritt ---------- */
  function kapitelStand(kap, f, n) {
    const schritte = schritteFuer(kap, n);
    const d = (f[kap.id] && f[kap.id].schritte) || {};
    const fertig = schritte.filter((s) => d[s.id] && d[s.id].fertig).length;
    const quiz = schritte.find((s) => s.typ === "quiz");
    const q = quiz && d[quiz.id];
    return { prozent: Math.round((fertig / schritte.length) * 100), quiz: q && q.punkte != null ? `${q.punkte}/${q.max}` : null, zuletzt: f[kap.id] && f[kap.id].zuletzt };
  }

  async function zeigeKlasse(code) {
    const k = await Store.klasse(code);
    if (!k) { location.hash = "#/"; return; }
    const fort = await Store.klassenFortschritt(code);
    const abgaben = await Store.klassenAbgaben(code);
    // Kapitel der eigenen Klassenstufe zuerst
    const kap = fertigeKapitel().sort((a, b) => (b.stufe === k.stufe) - (a.stufe === k.stufe) || a.stufe - b.stufe || a.nr - b.nr);
    const sus = Object.values(k.schueler).sort((a, b) => a.code.localeCompare(b.code));

    app.innerHTML = `
      <a class="back" href="#/">← Alle Klassen</a>
      <div class="kap-head between">
        <div><span class="kap-nr">${k.stufe}. Klasse</span><h1>${esc(k.name)}</h1>
          <p>Klassencode: <code class="big-code">${k.code}</code></p></div>
        <div class="actions">
          <label class="inline">Niveau der Klasse
            <select id="klNiveau"><option value="B" ${k.niveau === "B" ? "selected" : ""}>B</option><option value="E" ${k.niveau === "E" ? "selected" : ""}>E</option></select></label>
          <button class="btn secondary" id="drucken" type="button">${Grafik.icon("drucken")} Codeliste drucken</button>
        </div>
      </div>

      <h2>Fortschritt</h2>
      <div class="table-wrap"><table class="matrix">
        <thead><tr><th>Code</th><th>Niveau</th>${kap.map((c) => `<th title="${esc(c.titel)}">Kapitel ${c.stufe}.${c.nr}</th>`).join("")}<th>Zuletzt aktiv</th></tr></thead>
        <tbody>${sus.map((s) => {
          const n = s.niveau || k.niveau;
          const f = fort[s.code] || {};
          let zuletzt = 0;
          return `<tr>
            <td><a href="#/klasse/${k.code}/sus/${encodeURIComponent(s.code)}">${Tiere.bild(s.code)}<code>${esc(s.code)}</code></a></td>
            <td><select data-sus="${esc(s.code)}" aria-label="Niveau ${esc(s.code)}">
              <option value="" ${!s.niveau ? "selected" : ""}>wie Klasse (${k.niveau})</option>
              <option value="B" ${s.niveau === "B" ? "selected" : ""}>B</option>
              <option value="E" ${s.niveau === "E" ? "selected" : ""}>E</option></select></td>
            ${kap.map((c) => {
              const st = kapitelStand(c, f, n);
              zuletzt = Math.max(zuletzt, st.zuletzt || 0);
              return `<td class="cell"><div class="mini-bar"><span style="width:${st.prozent}%"></span></div><small>${st.prozent}%${st.quiz ? ` · Quiz ${st.quiz}` : ""}</small></td>`;
            }).join("")}
            <td><small>${datum(zuletzt)}</small></td>
          </tr>`;
        }).join("")}</tbody>
      </table></div>
      <div class="actions">
        <button class="btn secondary" id="mehr" type="button">+ Codes hinzufügen</button>
        <button class="btn danger" id="loeschen" type="button">Klasse löschen</button>
      </div>

      <h2>Abgaben</h2>
      ${abgaben.length ? `<div class="table-wrap"><table class="matrix">
        <thead><tr><th>Code</th><th>Kapitel</th><th>Datei</th><th>Abgegeben</th><th></th></tr></thead>
        <tbody>${abgaben.map((a) => {
          const c = kapitelById(a.kapitel);
          return `<tr><td><code>${esc(a.schueler)}</code></td><td>${c ? `${c.stufe}.${c.nr} ${esc(c.titel)}` : esc(a.kapitel)}</td>
            <td>${esc(a.name)} <small>(${Math.round(a.groesse / 1024)} KB)</small></td><td><small>${datum(a.zeit)}</small></td>
            <td><button type="button" class="btn secondary small" data-abgabe="${esc(a.id)}" data-datei="${esc(a.schueler + "_" + a.name)}">Herunterladen</button></td></tr>`;
        }).join("")}</tbody></table></div>` : `<p class="hint">Noch keine Abgaben.</p>`}

      <section class="print-only" id="druck">
        <h1>${esc(k.name)}: Zugangscodes ICT-Lernapp</h1>
        <p>Klassencode: <strong>${k.code}</strong> · Diese Liste nicht online speichern. Die Namen nur von Hand eintragen.</p>
        <table class="druck-tabelle"><thead><tr><th>Persönlicher Code</th><th>Niveau</th><th>Name (von Hand)</th></tr></thead>
        <tbody>${sus.map((s) => `<tr><td>${esc(s.code)}</td><td>${s.niveau || k.niveau}</td><td></td></tr>`).join("")}</tbody></table>
        <h2>Kärtchen zum Ausschneiden</h2>
        <div class="kaertchen">${sus.map((s) => `<div>${Tiere.bild(s.code)}<small>ICT-Lernapp</small><br>Klassencode: <strong>${k.code}</strong><br>Dein Code: <strong>${esc(s.code)}</strong></div>`).join("")}</div>
      </section>`;

    document.getElementById("klNiveau").onchange = async (e) => { await Store.niveauSetzen(code, null, e.target.value); zeigeKlasse(code); };
    app.querySelectorAll("select[data-sus]").forEach((sel) => sel.onchange = async () => { await Store.niveauSetzen(code, sel.dataset.sus, sel.value); zeigeKlasse(code); });
    document.getElementById("drucken").onclick = () => window.print();
    app.querySelectorAll("[data-abgabe]").forEach((b) => b.onclick = async () => {
      b.disabled = true;
      try {
        const data = await Store.abgabeDaten(b.dataset.abgabe);
        if (!data) throw new Error("Datei nicht gefunden.");
        const blob = await (await fetch(data)).blob();
        const url = URL.createObjectURL(blob);
        const a = Object.assign(document.createElement("a"), { href: url, download: b.dataset.datei });
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
      } catch (x) { alert("Download nicht möglich: " + x.message); }
      finally { b.disabled = false; }
    });
    document.getElementById("mehr").onclick = async () => {
      const n = Number(prompt("Wie viele Codes hinzufügen?", "1"));
      if (n > 0 && n <= 40) { await Store.codesHinzufuegen(code, n); zeigeKlasse(code); }
    };
    document.getElementById("loeschen").onclick = async () => {
      if (confirm(`Klasse «${k.name}» mit allen Fortschritten und Abgaben endgültig löschen?`)) { await Store.klasseLoeschen(code); location.hash = "#/"; }
    };
  }

  /* ---------- Einzelne SuS ---------- */
  async function zeigeSus(klassencode, code) {
    const k = await Store.klasse(klassencode);
    const s = k && k.schueler[code];
    if (!s) { location.hash = `#/klasse/${klassencode}`; return; }
    const n = s.niveau || k.niveau;
    const f = (await Store.klassenFortschritt(klassencode))[code] || {};
    const smiley = ["noch nicht", "mit Hilfe", "sicher"];

    app.innerHTML = `
      <a class="back" href="#/klasse/${klassencode}">← ${esc(k.name)}</a>
      <h1 class="sus-titel">${Tiere.bild(code)} ${esc(code)} <span class="niveau-badge niveau-${n}">Niveau ${n}</span></h1>
      ${fertigeKapitel().map((kap) => {
        const d = (f[kap.id] && f[kap.id].schritte) || {};
        const lk = kap.schritte.find((x) => x.typ === "lernkontrolle");
        const selbst = lk && d[lk.id] && d[lk.id].selbst;
        const ichKann = lk ? lk.ichKann.filter((x) => !x.nur || x.nur === n) : [];
        return `<div class="card sus-kap">
          <h3>${kap.stufe}.${kap.nr} ${esc(kap.titel)}</h3>
          <ul class="sus-steps">${schritteFuer(kap, n).map((st) => {
            const r = d[st.id];
            return `<li class="${r && r.fertig ? "done" : ""}">${r && r.fertig ? Grafik.icon("check") : `<span class="offen" aria-hidden="true">–</span>`} ${esc(T(st.titel, n))}
              ${r && r.punkte != null ? ` <strong>${r.punkte}/${r.max}</strong>` : ""}
              ${r && r.datei ? ` <small>Datei: ${esc(r.datei)}</small>` : ""}
              ${r && r.geloest ? ` <small>(${Object.keys(r.geloest).length} Aufgaben gelöst)</small>` : ""}</li>`;
          }).join("")}</ul>
          ${selbst ? `<h4>Selbsteinschätzung</h4><ul class="selbst">${ichKann.map((x, i) => `<li>${esc(T(x.text, n))}: <strong>${selbst[i] != null ? smiley[selbst[i]] : "–"}</strong></li>`).join("")}</ul>` : ""}
        </div>`;
      }).join("")}
      <div class="actions"><button class="btn danger" id="entfernen" type="button">Code ${esc(code)} entfernen</button></div>`;
    document.getElementById("entfernen").onclick = async () => {
      if (confirm(`Code ${code} mit allem Fortschritt und allen Abgaben endgültig entfernen?`)) { await Store.schuelerEntfernen(klassencode, code); location.hash = `#/klasse/${klassencode}`; }
    };
  }

  route();
})();
