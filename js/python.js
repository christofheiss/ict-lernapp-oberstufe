/*
 * Python im Browser mit Pyodide (wird erst geladen, wenn ein Python-Schritt geöffnet wird).
 *
 * Aufgabe: { titel, text, start, pruefe(ausgabe, code) => true | "Hinweis", tipp?, nur? }
 * B-Aufgaben enthalten oft Lücken "___", die ersetzt werden müssen.
 */
(function () {
  const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";
  let pyodideLaden = null;

  function ladePyodide() {
    if (pyodideLaden) return pyodideLaden;
    pyodideLaden = new Promise((ok, fehler) => {
      const s = document.createElement("script");
      s.src = PYODIDE_URL;
      s.onload = () => window.loadPyodide().then(ok, fehler);
      s.onerror = () => { pyodideLaden = null; fehler(new Error("Python konnte nicht geladen werden. Bist du mit dem Internet verbunden?")); };
      document.head.appendChild(s);
    });
    return pyodideLaden;
  }

  async function ausfuehren(code) {
    const py = await ladePyodide();
    let ausgabe = "";
    py.setStdout({ batched: (t) => { ausgabe += t + "\n"; } });
    py.setStderr({ batched: (t) => { ausgabe += t + "\n"; } });
    try {
      // input() ist in dieser Umgebung nicht vorgesehen
      await py.runPythonAsync("import builtins\ndef _kein_input(*a):\n    raise RuntimeError('input() wird hier nicht gebraucht.')\nbuiltins.input = _kein_input");
      await py.runPythonAsync(code);
      return { ok: true, ausgabe };
    } catch (e) {
      return { ok: false, ausgabe, fehler: uebersetzeFehler(String(e.message || e)) };
    }
  }

  // Python-Fehlermeldungen kurz und verständlich machen
  function uebersetzeFehler(msg) {
    const zeilen = msg.trim().split("\n");
    const letzte = zeilen[zeilen.length - 1];
    const zeile = (msg.match(/File "<exec>", line (\d+)/g) || []).pop();
    const nr = zeile ? zeile.match(/\d+/)[0] : null;
    let erklaerung = "";
    if (/SyntaxError/.test(letzte)) erklaerung = "Schreibfehler im Code. Prüfe Klammern ( ), Anführungszeichen \" \" und Doppelpunkte :";
    else if (/IndentationError/.test(letzte)) erklaerung = "Die Einrückung stimmt nicht. Zeilen in einer Schleife oder einem if brauchen 4 Leerzeichen am Anfang.";
    else if (/NameError/.test(letzte)) erklaerung = "Python kennt ein Wort nicht. Ist eine Variable falsch geschrieben, oder fehlen Anführungszeichen bei einem Text?";
    else if (/TypeError/.test(letzte)) erklaerung = "Falscher Datentyp, z. B. Text + Zahl. Tipp: str(zahl) macht aus einer Zahl einen Text.";
    else if (/ZeroDivisionError/.test(letzte)) erklaerung = "Du teilst durch 0. Das geht nicht.";
    return (nr ? `Fehler in Zeile ${nr}: ` : "Fehler: ") + (erklaerung || letzte);
  }

  window.PythonUebung = function (box, ctx) {
    const { schritt, T, esc, niveau, gespeichert, vorleseKnopf } = ctx;
    const aufgaben = schritt.aufgaben.filter((a) => !a.nur || a.nur === niveau);
    const geloest = Object.assign({}, gespeichert.geloest || {});
    const codes = Object.assign({}, gespeichert.codes || {});
    let nr = Math.max(0, aufgaben.findIndex((a) => !geloest[a.id]));
    if (nr < 0) nr = 0;

    box.innerHTML = `
      ${schritt.intro ? `<div class="card" data-vorlesen>${vorleseKnopf()}${T(schritt.intro)}</div>` : ""}
      <div class="py-tabs" id="tabs"></div>
      <div class="card" id="aufgabe"></div>
      <p class="hint" id="ladeHinweis">Python wird geladen …</p>`;
    const $ = (s) => box.querySelector(s);

    ladePyodide().then(() => { $("#ladeHinweis").textContent = ""; }, (e) => { $("#ladeHinweis").textContent = e.message; });

    function tabs() {
      $("#tabs").innerHTML = aufgaben.map((a, i) =>
        `<button type="button" class="${i === nr ? "cur" : ""} ${geloest[a.id] ? "done" : ""}" data-i="${i}">${geloest[a.id] ? Grafik.icon("check") : i + 1}</button>`).join("");
      box.querySelectorAll("#tabs button").forEach((b) => b.onclick = () => { nr = +b.dataset.i; zeige(); });
    }

    function zeige() {
      tabs();
      const a = aufgaben[nr];
      const code = codes[a.id] ?? T(a.start);
      $("#aufgabe").innerHTML = `
        <div data-vorlesen>${vorleseKnopf()}<h3>Aufgabe ${nr + 1}: ${esc(T(a.titel))}</h3><div class="text">${T(a.text)}</div></div>
        ${a.tipp ? `<details class="tipp"><summary>Tipp</summary>${T(a.tipp)}</details>` : ""}
        <label class="sr-only" for="code">Code</label>
        <textarea id="code" class="code" spellcheck="false" autocapitalize="off" autocomplete="off" rows="${Math.max(5, code.split("\n").length + 2)}">${esc(code)}</textarea>
        <div class="actions">
          <button type="button" class="btn secondary" id="run">${Grafik.icon("start")} Ausführen</button>
          <button type="button" class="btn" id="check">${Grafik.icon("check")} Prüfen</button>
          <button type="button" class="btn secondary" id="reset" title="Startcode wiederherstellen">${Grafik.icon("neu")} Neu</button>
        </div>
        <pre class="console" id="out" aria-live="polite">Hier erscheint die Ausgabe.</pre>
        <div id="fb" role="status"></div>`;
      const ta = $("#code");
      ta.addEventListener("keydown", (e) => {
        if (e.key === "Tab") {
          e.preventDefault();
          const s = ta.selectionStart;
          ta.value = ta.value.slice(0, s) + "    " + ta.value.slice(ta.selectionEnd);
          ta.selectionStart = ta.selectionEnd = s + 4;
        }
      });
      ta.addEventListener("input", () => { codes[a.id] = ta.value; });
      ta.addEventListener("change", () => ctx.speicherZwischenstand({ codes, geloest, fertig: alleGeloest() }));

      const lauf = async () => {
        $("#out").textContent = "läuft …";
        $("#out").classList.remove("err");
        const r = await ausfuehren(ta.value);
        $("#out").textContent = (r.ausgabe || (r.ok ? "(keine Ausgabe)" : "")) + (r.ok ? "" : "\n" + r.fehler);
        $("#out").classList.toggle("err", !r.ok);
        return r;
      };
      $("#run").onclick = lauf;
      $("#reset").onclick = () => { ta.value = T(a.start); codes[a.id] = ta.value; };
      $("#check").onclick = async () => {
        if (ta.value.includes("___")) { $("#fb").innerHTML = `<div class="feedback bad">Ersetze zuerst alle Lücken <code>___</code>.</div>`; return; }
        const r = await lauf();
        if (!r.ok) { $("#fb").innerHTML = `<div class="feedback bad">Der Code hat noch einen Fehler (siehe oben).</div>`; return; }
        let urteil = a.pruefe(r.ausgabe.trimEnd(), ta.value);
        // Zusätzliche Testläufe mit veränderten Werten (z. B. andere Noten)
        if (urteil === true && a.varianten) {
          for (const v of a.varianten) {
            const rv = await ausfuehren(v.code(ta.value));
            if (!rv.ok || rv.ausgabe.trim() !== v.erwartet) {
              urteil = `Test mit <code>${esc(v.name)}</code>: Erwartet war «${esc(v.erwartet)}», dein Programm gibt «${esc(rv.ok ? rv.ausgabe.trim() : rv.fehler)}» aus.`;
              break;
            }
          }
        }
        if (urteil === true) {
          geloest[a.id] = true;
          ctx.speicherZwischenstand({ codes, geloest, fertig: alleGeloest() });
          tabs();
          const weiter = aufgaben.findIndex((x) => !geloest[x.id]);
          $("#fb").innerHTML = `<div class="feedback ok"><strong>Richtig.</strong> ${weiter >= 0 ? `<button type="button" class="btn" id="nx">Nächste Aufgabe</button>` : "Du hast alle Aufgaben gelöst!"}</div>`;
          if (weiter >= 0) $("#nx").onclick = () => { nr = weiter; zeige(); };
        } else {
          $("#fb").innerHTML = `<div class="feedback bad">${urteil || "Die Ausgabe stimmt noch nicht."}</div>`;
        }
      };
    }
    const alleGeloest = () => aufgaben.every((a) => geloest[a.id]);
    zeige();
    return {};
  };
})();
