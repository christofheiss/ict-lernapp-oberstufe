/*
 * Präsentationsmodus für den Beamer.
 *
 *   Praesentation.start(kapitel, "E", -1)   -1 = Titelbild, 0 = erste Inhaltsfolie
 *
 * Die Folien kommen aus kapitel.lehrer.folien: { titel, text?, widget?, niveau?, notiz? }.
 * Titelbild und Schlussfolie werden automatisch ergänzt. Absätze, Listenpunkte und Fragen
 * erscheinen nacheinander. Fragen (<div class="frage">) stellt ein Tier.
 */
(function () {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const T = (x, n) => (x && typeof x === "object" && !Array.isArray(x) && ("B" in x || "E" in x)) ? (x[n] ?? x.E ?? x.B) : x;
  const ruhig = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Emojis in den Folientexten durch die Zeichnungen der App ersetzen */
  const ZEICHEN = {
    "💡": "lampeAn", "⚫": "lampeAus", "📄": "datei", "📷": "kamera", "🎬": "film", "💾": "speicher", "📱": "handy",
    "⏱": "uhr", "📊": "saeulen", "🥧": "kreis", "📈": "linie", "✅": "check", "❌": "kreuz", "📦": "paket", "👉": "rechts",
  };
  function zeichnen(html) {
    return String(html).replace(/️/g, "")
      .replace(/🤖/g, () => Tiere.bild("ROBO"))
      .replace(/⬛/g, `<span class="feld voll"></span>`).replace(/⬜/g, `<span class="feld"></span>`)
      .replace(/\p{Extended_Pictographic}/gu, (z) => (ZEICHEN[z] ? Grafik.icon(ZEICHEN[z]) : z));
  }

  function start(kap, niveau, anfang) {
    const alle = kap.lehrer.folien;
    const TITEL = { art: "start" }, ENDE = { art: "ende" };
    const baue = () => [TITEL, ...alle.filter((f) => !f.niveau || f.niveau === niveau), ENDE];
    let liste = baue();
    let nr = Math.max(0, Math.min(anfang + 1, liste.length - 1));
    let teile = [], gezeigt = 1;      // schrittweise eingeblendete Teile der aktuellen Folie
    let schrittweise = true, notizen = false;
    let timer = null, restzeit = 0;

    const el = document.createElement("div");
    el.className = `praes band-${kap.stufe}`;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Präsentation");
    el.innerHTML = `
      <div class="praes-buehne"></div>
      <div class="praes-notiz" hidden></div>
      <button type="button" class="praes-timer" hidden title="Timer stoppen"></button>
      <div class="praes-los" hidden></div>
      <div class="praes-fortschritt"><span></span></div>
      <div class="praes-leiste">
        <button type="button" data-a="ende">${Grafik.icon("kreuz")}<span>Beenden</span></button>
        <button type="button" data-a="niveau" title="Niveau wechseln"></button>
        <button type="button" data-a="schritte" title="Inhalte einzeln oder alle auf einmal zeigen (S)"></button>
        <button type="button" data-a="notizen" title="Notizen ein- oder ausblenden (N)">${Grafik.icon("notiz")}<span>Notizen</span></button>
        <span class="spacer"></span>
        <button type="button" data-a="los" title="Ein Tier aus der Klasse auslosen (W)">${Grafik.icon("wuerfel")}<span>Wer ist dran?</span></button>
        <button type="button" data-a="timer" title="Jeder Klick gibt eine Minute dazu (T)">${Grafik.icon("uhr")}<span>+1 Minute</span></button>
        <span class="spacer"></span>
        <span class="praes-nr"></span>
        <button type="button" data-a="zurueck" aria-label="Zurück">${Grafik.icon("links")}</button>
        <button type="button" data-a="weiter" aria-label="Weiter">${Grafik.icon("rechts")}</button>
      </div>`;
    document.body.appendChild(el);
    const $ = (s) => el.querySelector(s);
    const buehne = $(".praes-buehne");

    /* ---------- Folie zeichnen ---------- */
    const maskottchen = (i) => Tiere.alle[(kap.stufe * 7 + kap.nr * 5 + i * 11) % Tiere.alle.length];

    function inhalt(f, i) {
      const adresse = location.host + location.pathname.replace(/[^/]*$/, "");
      if (f.art === "start") return `
        <div class="f-start">
          <div><p>Kapitel ${kap.stufe}.${kap.nr}</p><h1>${esc(kap.titel)}</h1><p class="f-kurz">${esc(kap.kurz)}</p></div>
          ${Grafik.cover(kap, true)}
        </div>`;
      if (f.art === "ende") return `
        <div class="f-ende">
          <div><h1>Jetzt seid ihr dran</h1><p>Öffnet die App und arbeitet im Kapitel ${kap.stufe}.${kap.nr} weiter.</p><p class="f-adresse">${esc(adresse)}</p></div>
          <div class="f-tiere">${[0, 1, 2].map((k) => Tiere.bild(maskottchen(k), { froh: true })).join("")}</div>
        </div>`;
      return `
        <header class="f-kopf"><h1>${zeichnen(T(f.titel, niveau))}</h1>${Grafik.cover(kap, true)}</header>
        <div class="f-inhalt">
          ${f.text ? `<div class="praes-text">${zeichnen(T(f.text, niveau))}</div>` : ""}
          ${f.widget ? `<div class="praes-widget"></div>` : ""}
        </div>`;
    }

    // rueckwaerts = beim Zurückblättern gleich alles zeigen
    function zeige(rueckwaerts) {
      const f = liste[nr];
      const letzte = !f.art && nr === liste.length - 2;
      buehne.className = `praes-buehne ${f.art ? "art-" + f.art : f.widget ? "art-widget" : letzte ? "art-merke" : "art-text"} ${rueckwaerts ? "von-links" : "von-rechts"}`;
      buehne.innerHTML = inhalt(f, nr);
      // Ein Tier stellt die Frage
      buehne.querySelectorAll(".frage").forEach((q, k) => {
        const box = document.createElement("div");
        box.className = "frage-box";
        q.replaceWith(box);
        box.innerHTML = Tiere.bild(maskottchen(nr + k));
        box.appendChild(q);
      });
      if (f.widget && window.UEBUNGEN && UEBUNGEN[f.widget]) {
        UEBUNGEN[f.widget](buehne.querySelector(".praes-widget"), { niveau, fertig: () => {}, T: (x) => T(x, niveau), esc, optionen: {} });
      }
      const text = buehne.querySelector(".praes-text");
      teile = text ? [...text.children].flatMap((x) => (x.matches("ul, ol, .zwei") ? [...x.children] : [x])) : [];
      gezeigt = !schrittweise || rueckwaerts ? teile.length : 1;
      einblenden();
      einpassen();

      $(".praes-fortschritt span").style.width = `${(nr / (liste.length - 1)) * 100}%`;
      $(".praes-nr").textContent = f.art === "start" ? "Titelbild" : f.art === "ende" ? "Schluss" : `${nr} / ${liste.length - 2}`;
      $('[data-a="niveau"]').innerHTML = `<b>${niveau}</b><span>Niveau</span>`;
      $('[data-a="schritte"]').innerHTML = `${Grafik.icon(schrittweise ? "schritte" : "buch")}<span>${schrittweise ? "Schrittweise" : "Alles zeigen"}</span>`;
      zeigeNotiz();
      buehne.scrollTop = 0;
    }

    function einblenden() { teile.forEach((t, i) => t.classList.toggle("verdeckt", i >= gezeigt)); }

    // Schrift so gross wie möglich, aber so, dass die Folie ohne Scrollen auf den Beamer passt
    function einpassen() {
      const box = buehne.querySelector(".f-inhalt");
      const uebung = box && box.querySelector(".praes-widget");
      if (uebung) {
        // Übungen als Ganzes vergrössern; etwas Platz für die Rückmeldung frei lassen
        let z = 2.4;
        uebung.style.zoom = z;
        while (z > 0.5 && (box.scrollHeight > box.clientHeight + 2 || uebung.getBoundingClientRect().height > box.clientHeight * 0.84 || uebung.scrollWidth > uebung.clientWidth + 2)) { z -= 0.05; uebung.style.zoom = z.toFixed(2); }
        return;
      }
      let g = box ? 1.5 : 1;
      const setze = () => buehne.style.setProperty("--g", g.toFixed(2));
      const zuGross = () => [box, ...box.querySelectorAll(".praes-text, .code-ex, .zwei > *")].some((x) => x.scrollWidth > x.clientWidth + 2) || box.scrollHeight > box.clientHeight + 2;
      setze();
      while (box && g > 0.55 && zuGross()) { g -= 0.05; setze(); }
    }

    function zeigeNotiz() {
      const n = liste[nr].notiz, box = $(".praes-notiz");
      box.hidden = !notizen || !n;
      box.innerHTML = n ? T(n, niveau) : "";
      $('[data-a="notizen"]').setAttribute("aria-pressed", notizen);
    }

    /* ---------- Timer ---------- */
    function timerZeichnen() {
      const t = $(".praes-timer");
      t.hidden = false;
      t.classList.toggle("um", restzeit <= 0);
      t.textContent = restzeit > 0 ? `${Math.floor(restzeit / 60)}:${String(restzeit % 60).padStart(2, "0")}` : "Zeit um";
    }
    function timerMehr() {
      restzeit = Math.max(0, restzeit) + 60;
      const ende = Date.now() + restzeit * 1000;
      clearInterval(timer);
      timer = setInterval(() => {
        restzeit = Math.max(0, Math.round((ende - Date.now()) / 1000));
        timerZeichnen();
        if (!restzeit) clearInterval(timer);
      }, 250);
      timerZeichnen();
    }
    function timerStopp() { clearInterval(timer); restzeit = 0; $(".praes-timer").hidden = true; }

    /* ---------- Wer ist dran? ----------
       Gezeigt wird nur der Tiername, nie der ganze Code (der ist zum Anmelden da). */
    let klassen = null, klasse = null, topf = [], losTimer = null;
    async function auslosen() {
      const box = $(".praes-los");
      box.hidden = false;
      if (!klassen) {
        box.innerHTML = `<p>Klassen werden geladen …</p>`;
        try { klassen = (await Store.klassen()).filter((k) => Object.keys(k.schueler).length); }
        catch (e) { box.innerHTML = `<p>${esc(e.message)}</p><button type="button" class="btn" data-los="zu">Schliessen</button>`; return; }
      }
      if (!klassen.length) { box.innerHTML = `<h2>Noch keine Klasse</h2><p>Lege zuerst unter «Klassen» eine Klasse mit Codes an.</p><button type="button" class="btn" data-los="zu">Schliessen</button>`; return; }
      if (!klasse && klassen.length === 1) klasse = klassen[0];
      if (!klasse) {
        box.innerHTML = `<h2>Welche Klasse?</h2><div class="los-klassen">${klassen.map((k, i) => `<button type="button" class="btn" data-los="k${i}">${esc(k.name)}</button>`).join("")}</div><button type="button" class="btn secondary" data-los="zu">Schliessen</button>`;
        return;
      }
      // Alle kommen einmal dran, bevor jemand zum zweiten Mal gezogen wird
      if (!topf.length) topf = Object.keys(klasse.schueler);
      const gezogen = topf.splice(Math.floor(Math.random() * topf.length), 1)[0];
      const codes = Object.keys(klasse.schueler);
      const runden = ruhig() ? 0 : 16;
      let i = 0;
      clearTimeout(losTimer);
      const dreh = () => {
        if (box.hidden || !el.isConnected) return;
        if (i < runden) {
          const c = codes[Math.floor(Math.random() * codes.length)];
          box.innerHTML = `<div class="los-tier">${Tiere.bild(c)}</div><h2>${esc(Tiere.name(c))}</h2>`;
          i++;
          losTimer = setTimeout(dreh, 60 + i * i * 1.3);
        } else {
          box.innerHTML = `<div class="los-tier gewonnen">${Tiere.bild(gezogen, { froh: true })}</div><h2>${esc(Tiere.name(gezogen))} ist dran</h2>
            <div class="los-klassen"><button type="button" class="btn" data-los="nochmals">Nochmals auslosen</button><button type="button" class="btn secondary" data-los="zu">Schliessen</button></div>`;
        }
      };
      dreh();
    }
    function losZu() { clearTimeout(losTimer); $(".praes-los").hidden = true; }
    $(".praes-los").onclick = (e) => {
      const b = e.target.closest("[data-los]");
      if (!b) return;
      const a = b.dataset.los;
      if (a === "zu") return losZu();
      if (a[0] === "k") klasse = klassen[Number(a.slice(1))];
      auslosen();
    };

    /* ---------- Steuerung ---------- */
    function aktion(a) {
      if (a === "ende") return beenden();
      if (a === "los") return auslosen();
      if (a === "timer") return timerMehr();
      if (a === "notizen") { notizen = !notizen; zeigeNotiz(); return einpassen(); }
      if (a === "weiter") {
        if (gezeigt < teile.length) { gezeigt++; return einblenden(); }
        if (nr < liste.length - 1) { nr++; zeige(false); }
      } else if (a === "zurueck") {
        if (schrittweise && gezeigt > 1) { gezeigt--; return einblenden(); }
        if (nr > 0) { nr--; zeige(true); }
      } else if (a === "schritte") { schrittweise = !schrittweise; gezeigt = schrittweise ? 1 : teile.length; einblenden(); $('[data-a="schritte"]').innerHTML = `${Grafik.icon(schrittweise ? "schritte" : "buch")}<span>${schrittweise ? "Schrittweise" : "Alles zeigen"}</span>`; }
      else if (a === "niveau") {
        const aktuell = liste[nr];
        niveau = niveau === "E" ? "B" : "E";
        liste = baue();
        // Gibt es die Folie auf diesem Niveau nicht, weiter bei der nächsten, die es gibt
        const ab = alle.indexOf(aktuell);
        nr = liste.indexOf(aktuell) >= 0 ? liste.indexOf(aktuell) : Math.max(0, liste.findIndex((f) => alle.indexOf(f) > ab));
        zeige(false);
      }
    }
    el.querySelectorAll("[data-a]").forEach((b) => b.onclick = () => { aktion(b.dataset.a); b.blur(); });
    $(".praes-timer").onclick = timerStopp;

    function taste(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const ziel = e.target.closest ? e.target : document.body;
      if (ziel.closest("input, textarea, select")) return;
      if (!$(".praes-los").hidden) { if (e.key === "Escape") losZu(); return; }
      if (e.key === " " && ziel.closest("button, a")) return; // Leertaste bedient den angewählten Knopf
      const t = { ArrowRight: "weiter", PageDown: "weiter", " ": "weiter", ArrowLeft: "zurueck", PageUp: "zurueck", n: "notizen", s: "schritte", w: "los", t: "timer", Escape: "ende" }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (!t) return;
      e.preventDefault();
      aktion(t);
    }
    function beenden() {
      document.removeEventListener("keydown", taste);
      window.removeEventListener("resize", einpassen);
      window.removeEventListener("hashchange", beenden);
      clearInterval(timer);
      clearTimeout(losTimer);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      el.remove();
    }
    document.addEventListener("keydown", taste);
    window.addEventListener("resize", einpassen);
    window.addEventListener("hashchange", beenden);
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    zeige(false);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(einpassen);
  }

  window.Praesentation = { start };
})();
