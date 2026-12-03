/*
 * Präsentationsmodus für den Beamer.
 *
 *   Praesentation.start(kapitel, "E", -1)   -1 = Titelbild, 0 = erste Inhaltsfolie
 *
 * Die Folien kommen aus kapitel.lehrer.folien: { titel, text?, widget?, niveau?, notiz? }.
 * Titelbild und Schlussfolie werden automatisch ergänzt. Absätze, Listenpunkte und Fragen
 * erscheinen nacheinander. Fragen (<div class="frage">) stellt ein Tier. Dazu kommen
 * Stift, Konfetti, Timer, Töne und die Auslosung «Wer ist dran?».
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

  /* ---------- Töne (im Browser erzeugt, keine Dateien) ---------- */
  let audio = null, stumm = false;
  try { stumm = localStorage.getItem("ictlernapp.stumm") === "1"; } catch (e) { /* ohne Speicher: Ton an */ }
  function ton(hz, dauer, ab = 0, laut = 0.12, art = "triangle") {
    if (stumm) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
      const t = audio.currentTime + ab, o = audio.createOscillator(), g = audio.createGain();
      o.type = art;
      o.frequency.value = hz;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(laut, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + dauer + 0.02);
    } catch (e) { /* kein Ton möglich */ }
  }
  const klang = {
    tick: () => ton(880, 0.05, 0, 0.06, "square"),
    frage: () => { ton(440, 0.12); ton(660, 0.2, 0.09); },
    tusch: () => [523, 659, 784, 1047].forEach((h, i) => ton(h, i === 3 ? 0.7 : 0.18, i * 0.11, 0.14)),
    gong: () => [392, 587, 784].forEach((h) => ton(h, 1.8, 0, 0.12, "sine")),
  };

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
      <div class="praes-wisch" aria-hidden="true"><i></i><i></i><i></i></div>
      <canvas class="praes-stift"></canvas>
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
        <button type="button" data-a="stift" title="Auf der Folie zeichnen (Z)">${Grafik.icon("stift")}<span>Stift</span></button>
        <button type="button" data-a="konfetti" title="Konfetti für eine gute Antwort (K)">${Grafik.icon("feier")}<span>Konfetti</span></button>
        <span class="spacer"></span>
        <button type="button" data-a="stumm"></button>
        <span class="praes-nr"></span>
        <button type="button" data-a="zurueck" aria-label="Zurück">${Grafik.icon("links")}</button>
        <button type="button" data-a="weiter" aria-label="Weiter">${Grafik.icon("rechts")}</button>
      </div>`;
    document.body.appendChild(el);
    const $ = (s) => el.querySelector(s);
    const buehne = $(".praes-buehne");

    /* ---------- Folie zeichnen ---------- */
    const maskottchen = (i) => Tiere.alle[(kap.stufe * 7 + kap.nr * 5 + i * 11) % Tiere.alle.length];

    // Titel Wort für Wort einfliegen lassen (nur reiner Text, kein HTML)
    const woerter = (t) => (t.includes("<") ? t : t.split(" ").map((x, i) => `<span class="wort" style="--i:${i}">${x}</span>`).join(" "));

    function inhalt(f) {
      const adresse = location.host + location.pathname.replace(/[^/]*$/, "");
      if (f.art === "start") return `
        ${Grafik.formen(9)}
        <div class="f-start">
          <div><p>Kapitel ${kap.stufe}.${kap.nr}</p><h1>${woerter(esc(kap.titel))}</h1><p class="f-kurz">${esc(kap.kurz)}</p></div>
          ${Grafik.cover(kap, true)}
        </div>`;
      if (f.art === "ende") return `
        ${Grafik.formen(9)}
        <div class="f-ende">
          <div><h1>${woerter("Jetzt seid ihr dran")}</h1><p>Öffnet die App und arbeitet im Kapitel ${kap.stufe}.${kap.nr} weiter.</p><p class="f-adresse">${esc(adresse)}</p></div>
          <div class="f-tiere">${[0, 1, 2].map((k) => Tiere.bild(maskottchen(k), { froh: true })).join("")}</div>
        </div>`;
      return `
        <header class="f-kopf">${Grafik.formen(5)}<h1>${woerter(zeichnen(T(f.titel, niveau)))}</h1>${Grafik.cover(kap, true)}</header>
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
      buehne.innerHTML = inhalt(f);
      stiftLeeren();
      // Farbwisch: deckt die Folie kurz ab und gleitet weg, der neue Inhalt steht schon darunter
      const wisch = $(".praes-wisch");
      wisch.className = "praes-wisch";
      void wisch.offsetWidth;
      wisch.classList.add(rueckwaerts ? "nach-rechts" : "nach-links");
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
      // Code tippt sich Zeichen für Zeichen, Tabellenzellen erscheinen nacheinander
      buehne.querySelectorAll(".code-ex").forEach((c) => {
        const texte = [], lauf = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
        while (lauf.nextNode()) texte.push(lauf.currentNode);
        const tempo = Math.min(34, 1700 / c.textContent.length);
        let i = 0;
        texte.forEach((n) => {
          const s = document.createDocumentFragment();
          [...n.data].forEach((z) => { const e = document.createElement("span"); e.className = "zeichen"; e.textContent = z; e.style.animationDelay = `${Math.round(250 + i++ * tempo)}ms`; s.appendChild(e); });
          n.replaceWith(s);
        });
      });
      buehne.querySelectorAll("table.mini").forEach((t) => t.querySelectorAll("th, td").forEach((z, i) => z.style.setProperty("--i", i)));
      const text = buehne.querySelector(".praes-text");
      teile = text ? [...text.children].flatMap((x) => (x.matches("ul, ol, .zwei") ? [...x.children] : [x])) : [];
      gezeigt = !schrittweise || rueckwaerts ? teile.length : 1;
      einblenden();
      einpassen(true);

      $(".praes-fortschritt span").style.width = `${(nr / (liste.length - 1)) * 100}%`;
      $(".praes-nr").textContent = f.art === "start" ? "Titelbild" : f.art === "ende" ? "Schluss" : `${nr} / ${liste.length - 2}`;
      $('[data-a="niveau"]').innerHTML = `<b>${niveau}</b><span>Niveau</span>`;
      $('[data-a="schritte"]').innerHTML = `${Grafik.icon(schrittweise ? "schritte" : "buch")}<span>${schrittweise ? "Schrittweise" : "Alles zeigen"}</span>`;
      zeigeNotiz();
      zeigeTon();
      buehne.scrollTop = 0;
    }
    function zeigeTon() {
      const b = $('[data-a="stumm"]');
      b.innerHTML = Grafik.icon(stumm ? "stumm" : "ton");
      b.title = stumm ? "Töne einschalten (M)" : "Töne ausschalten (M)";
      b.setAttribute("aria-label", b.title);
    }

    function einblenden() { teile.forEach((t, i) => t.classList.toggle("verdeckt", i >= gezeigt)); }

    // Schrift so gross wie möglich, aber so, dass die Folie ohne Scrollen auf den Beamer passt
    // Beim Messen ruhen alle Animationen. wiederholen = true: danach laufen sie (wieder) von vorne
    function einpassen(wiederholen) {
      buehne.classList.add("still");
      messen();
      if (wiederholen === true) buehne.classList.remove("still");
    }
    function messen() {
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
        if (!restzeit) { clearInterval(timer); klang.gong(); }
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
      // Suchlauf über alle Tiere der Klasse, wird langsamer und bleibt auf der ausgelosten Person stehen
      const codes = Object.keys(klasse.schueler);
      const spalten = Math.ceil(Math.sqrt(codes.length * 1.9));
      box.innerHTML = `<div class="los-feld" style="--sp:${spalten};--ze:${Math.ceil(codes.length / spalten)}">${codes.map((c) => `<span class="${c !== gezogen && !topf.includes(c) ? "schon" : ""}">${Tiere.bild(c)}</span>`).join("")}</div>`;
      const felder = [...box.querySelectorAll(".los-feld span")];
      const ziel = codes.indexOf(gezogen);
      const runden = ruhig() || codes.length < 2 ? 0 : 24;
      let i = 0, vorher = -1;
      clearTimeout(losTimer);
      const gewonnen = () => {
        if (box.hidden || !el.isConnected) return;
        box.innerHTML = `<div class="los-tier gewonnen">${Tiere.bild(gezogen, { froh: true })}</div><h2>${esc(Tiere.name(gezogen))} ist dran</h2>
          <div class="los-klassen"><button type="button" class="btn" data-los="nochmals">Nochmals auslosen</button><button type="button" class="btn secondary" data-los="zu">Schliessen</button></div>`;
        klang.tusch();
        Grafik.konfetti(box, 80);
      };
      const huepfen = () => {
        if (box.hidden || !el.isConnected) return;
        if (i >= runden) { felder.forEach((f, k) => f.classList.toggle("an", k === ziel)); losTimer = setTimeout(gewonnen, runden ? 650 : 0); return; }
        let k;
        do { k = i === runden - 1 ? ziel : Math.floor(Math.random() * codes.length); } while (k === vorher && codes.length > 1 && i < runden - 1);
        felder.forEach((f, n) => f.classList.toggle("an", n === k));
        vorher = k;
        klang.tick();
        i++;
        losTimer = setTimeout(huepfen, 55 + i * i * 0.62);
      };
      huepfen();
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

    /* ---------- Stift: auf der Folie zeichnen, beim Blättern verschwindet die Zeichnung ---------- */
    const tafel = $(".praes-stift"), stift = tafel.getContext("2d");
    let stiftAn = false, strich = null;
    function stiftLeeren() {
      const d = window.devicePixelRatio || 1;
      tafel.width = tafel.clientWidth * d;
      tafel.height = tafel.clientHeight * d;
      stift.scale(d, d);
      Object.assign(stift, { lineWidth: Math.max(4, tafel.clientWidth / 240), lineCap: "round", lineJoin: "round", strokeStyle: "#e0263c" });
    }
    function stiftUmschalten() {
      stiftAn = !stiftAn;
      tafel.classList.toggle("an", stiftAn);
      $('[data-a="stift"]').setAttribute("aria-pressed", stiftAn);
    }
    const punkt = (e) => { const r = tafel.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    tafel.onpointerdown = (e) => { strich = punkt(e); tafel.setPointerCapture(e.pointerId); };
    tafel.onpointermove = (e) => {
      if (!strich) return;
      const p = punkt(e);
      stift.beginPath();
      stift.moveTo(...strich);
      stift.lineTo(...p);
      stift.stroke();
      strich = p;
    };
    tafel.onpointerup = tafel.onpointercancel = () => { strich = null; };

    /* ---------- Steuerung ---------- */
    function aktion(a) {
      if (a === "ende") return beenden();
      if (a === "los") return auslosen();
      if (a === "timer") return timerMehr();
      if (a === "stift") return stiftUmschalten();
      if (a === "konfetti") { klang.tusch(); return Grafik.konfetti(el); }
      if (a === "stumm") {
        stumm = !stumm;
        try { localStorage.setItem("ictlernapp.stumm", stumm ? "1" : "0"); } catch (e) { /* gilt bis zum Neuladen */ }
        return zeigeTon();
      }
      if (a === "notizen") { notizen = !notizen; zeigeNotiz(); return einpassen(); }
      if (a === "weiter") {
        if (gezeigt < teile.length) {
          buehne.classList.remove("still");
          gezeigt++;
          if (teile[gezeigt - 1].matches(".frage-box") || teile[gezeigt - 1].querySelector(".frage-box")) klang.frage();
          return einblenden();
        }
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
      const t = { ArrowRight: "weiter", PageDown: "weiter", " ": "weiter", ArrowLeft: "zurueck", PageUp: "zurueck", n: "notizen", s: "schritte", w: "los", t: "timer", z: "stift", k: "konfetti", m: "stumm", Escape: stiftAn ? "stift" : "ende" }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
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
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (el.isConnected) einpassen(true); });
  }

  window.Praesentation = { start };
})();
