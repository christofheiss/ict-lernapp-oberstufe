/*
 * Interaktive Übungen. Jede Übung ist eine Funktion (element, ctx) und ruft
 * ctx.fertig() auf, sobald die Übung gelöst ist. ctx.niveau ist "B" oder "E".
 */
(function () {
  const zufall = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

  function fortschritt(el, aktuell, total) {
    el.innerHTML = Array.from({ length: total }, (_, i) =>
      `<span class="pip ${i < aktuell ? "on" : ""}"></span>`).join("") + `<span class="pip-label">${Math.min(aktuell, total)} / ${total}</span>`;
  }

  /* ---------------- Binär-Schalter ---------------- */
  function binaer(el, ctx) {
    const B = ctx.niveau === "B";
    const anzahlBits = B ? 4 : 8;
    const werte = Array.from({ length: anzahlBits }, (_, i) => 2 ** (anzahlBits - 1 - i));
    // B: nur Zahlen einstellen (klein). E: einstellen und ablesen, bis 255.
    const aufgaben = B
      ? [3, 5, 8, 10, 15].map((z) => ({ art: "stellen", zahl: z }))
      : [
          { art: "stellen", zahl: zufall(9, 31) }, { art: "stellen", zahl: zufall(33, 127) },
          { art: "stellen", zahl: zufall(129, 254) }, { art: "stellen", zahl: 255 },
          { art: "lesen", zahl: zufall(17, 99) }, { art: "lesen", zahl: zufall(130, 250) },
        ];
    let nr = 0;
    let bits = Array(anzahlBits).fill(0);

    el.innerHTML = `
      <div class="pips" id="pips"></div>
      <p class="aufgabe" id="aufgabe"></p>
      <div class="bits" id="bits"></div>
      <p class="big-value" id="wert"></p>
      <div class="tool-row center" id="eingabe"></div>
      <div id="fb" role="status"></div>`;
    const $ = (s) => el.querySelector(s);

    const zahl = () => bits.reduce((s, b, i) => s + b * werte[i], 0);

    function zeichneBits(sperren) {
      $("#bits").innerHTML = bits.map((b, i) => `
        <div class="bit"><small>${werte[i]}</small>
          <button type="button" aria-pressed="${!!b}" data-i="${i}" ${sperren ? "disabled" : ""} aria-label="Bit mit Wert ${werte[i]}">${b}</button>
          <small class="lamp">${Grafik.icon(b ? "lampeAn" : "lampeAus")}</small></div>`).join("");
      el.querySelectorAll(".bit button").forEach((btn) => btn.onclick = () => {
        bits[btn.dataset.i] ^= 1;
        zeichneBits(false);
        zeigeWert();
        if (aufgaben[nr].art === "stellen" && zahl() === aufgaben[nr].zahl) geloest();
      });
    }

    function zeigeWert() {
      const a = aufgaben[nr];
      if (a.art === "lesen") { $("#wert").innerHTML = ""; return; }
      const teile = bits.map((b, i) => (b ? werte[i] : null)).filter((x) => x != null);
      // B sieht die Rechnung, E nur die Zahl
      $("#wert").innerHTML = B
        ? `${teile.length ? teile.join(" + ") : "0"} = <strong>${zahl()}</strong>`
        : `Dezimal: <strong>${zahl()}</strong>`;
    }

    function aufgabe() {
      $("#fb").innerHTML = "";
      fortschritt($("#pips"), nr, aufgaben.length);
      const a = aufgaben[nr];
      if (a.art === "stellen") {
        bits = Array(anzahlBits).fill(0);
        $("#aufgabe").innerHTML = B
          ? `Schalte die Lampen so, dass die Zahl <strong>${a.zahl}</strong> entsteht.`
          : `Stelle die Zahl <strong>${a.zahl}</strong> binär ein.`;
        $("#eingabe").innerHTML = B ? `<button type="button" class="btn secondary" id="tipp">Tipp</button>` : "";
        if (B) $("#tipp").onclick = () => {
          const groesste = werte.find((w) => w <= a.zahl);
          $("#fb").innerHTML = `<div class="feedback">Beginne links: Welche ist die grösste Zahl, die noch in ${a.zahl} passt? Es ist die <strong>${groesste}</strong>. Schalte sie ein. Dann rechne weiter.</div>`;
        };
        zeichneBits(false);
      } else {
        bits = a.zahl.toString(2).padStart(anzahlBits, "0").split("").map(Number);
        $("#aufgabe").innerHTML = `Welche Dezimalzahl zeigen diese Bits?`;
        $("#eingabe").innerHTML = `<input type="number" id="antwort" min="0" max="255" inputmode="numeric" aria-label="Deine Antwort"><button type="button" class="btn" id="pruefen">Prüfen</button>`;
        $("#pruefen").onclick = () => {
          if (Number($("#antwort").value) === a.zahl) geloest();
          else $("#fb").innerHTML = `<div class="feedback bad">Noch nicht. Zähle die Werte über den Einsen zusammen.</div>`;
        };
        $("#antwort").onkeydown = (e) => { if (e.key === "Enter") $("#pruefen").click(); };
        zeichneBits(true);
      }
      zeigeWert();
    }

    function geloest() {
      zeichneBits(true);
      nr++;
      fortschritt($("#pips"), nr, aufgaben.length);
      if (nr >= aufgaben.length) {
        $("#fb").innerHTML = `<div class="feedback ok"><strong>Geschafft.</strong> ${B ? "Du kannst Zahlen mit 0 und 1 darstellen." : "Mit 8 Bits (1 Byte) kannst du die Zahlen 0 bis 255 darstellen."}</div>`;
        $("#eingabe").innerHTML = "";
        ctx.fertig();
      } else {
        $("#fb").innerHTML = `<div class="feedback ok"><strong>Richtig!</strong> <button type="button" class="btn" id="naechste">Nächste Aufgabe</button></div>`;
        $("#eingabe").innerHTML = "";
        $("#naechste").onclick = aufgabe;
        $("#naechste").focus();
      }
    }

    aufgabe();
    return {};
  }

  /* ---------------- Pixelbild ---------------- */
  const BILDER = {
    B: ["011011", "111111", "111111", "011110", "001100", "000000"],              // Herz 6×6
    E: ["00011000", "00111100", "01111110", "11111111", "01000010", "01011010", "01011010", "01111110"], // Haus 8×8
  };

  function pixel(el, ctx) {
    const B = ctx.niveau === "B";
    const ziel = BILDER[B ? "B" : "E"];
    const n = ziel.length;
    let feld = ziel.map((z) => Array(z.length).fill(0));
    let phase = 1;

    el.innerHTML = `
      <p class="aufgabe">${B
        ? "Jede Zeile ist ein Code. <strong>1</strong> = Kästchen ausmalen, <strong>0</strong> = leer lassen. Klicke die Kästchen an."
        : "Male das Bild nach dem Binärcode. 1 = schwarz, 0 = weiss."}</p>
      <div class="pixel-wrap">
        <div class="pixel-codes">${ziel.map((z, r) => `<code data-r="${r}">${z}</code>`).join("")}</div>
        <div class="pixel-grid" style="--n:${n}">${ziel.map((z, r) => z.split("").map((_, c) =>
          `<button type="button" class="px" data-r="${r}" data-c="${c}" aria-label="Zeile ${r + 1}, Spalte ${c + 1}" aria-pressed="false"></button>`).join("")).join("")}</div>
      </div>
      <div class="actions center"><button type="button" class="btn" id="pruefen">Prüfen</button></div>
      <div id="fb" role="status"></div>
      <div id="frage2"></div>`;
    const $ = (s) => el.querySelector(s);

    el.querySelectorAll(".px").forEach((p) => p.onclick = () => {
      if (phase !== 1) return;
      const r = +p.dataset.r, c = +p.dataset.c;
      feld[r][c] ^= 1;
      p.classList.toggle("on", !!feld[r][c]);
      p.setAttribute("aria-pressed", !!feld[r][c]);
      // B: Zeile wird grün, sobald sie stimmt (sofortige Rückmeldung)
      if (B) el.querySelector(`code[data-r="${r}"]`).classList.toggle("ok", feld[r].join("") === ziel[r]);
    });

    $("#pruefen").onclick = () => {
      const falsch = ziel.map((z, r) => feld[r].join("") === z ? -1 : r).filter((r) => r >= 0);
      el.querySelectorAll(".pixel-codes code").forEach((c, r) => {
        c.classList.toggle("ok", !falsch.includes(r));
        c.classList.toggle("bad", falsch.includes(r));
      });
      if (falsch.length) {
        $("#fb").innerHTML = `<div class="feedback bad">${falsch.length === 1 ? "Eine Zeile stimmt" : falsch.length + " Zeilen stimmen"} noch nicht (rot markiert).</div>`;
        return;
      }
      phase = 2;
      $("#pruefen").remove();
      $("#fb").innerHTML = `<div class="feedback ok"><strong>Richtig.</strong> Du hast das Bild ${B ? "gefunden: ein Herz" : "entschlüsselt: ein Haus"}.</div>`;
      const richtig = n * n;
      $("#frage2").innerHTML = `
        <div class="card inner">
          <p><strong>${B ? "Letzte Frage:" : "Zusatzfrage:"}</strong> ${B
            ? `Das Bild hat ${n} Zeilen mit je ${n} Kästchen. Wie viele Kästchen (Bits) sind das?`
            : `Wie viele Bits braucht dieses Schwarz-Weiss-Bild? Und wie viele Bytes sind das?`}</p>
          <div class="tool-row">
            <input type="number" id="bitsAntwort" placeholder="Bits" aria-label="Anzahl Bits">
            ${B ? "" : `<input type="number" id="bytesAntwort" placeholder="Bytes" aria-label="Anzahl Bytes">`}
            <button type="button" class="btn" id="p2">Prüfen</button>
          </div>
          ${B ? `<details class="tipp"><summary>Tipp</summary>Rechne ${n} × ${n}.</details>` : ""}
          <div id="fb2" role="status"></div>
        </div>`;
      $("#p2").onclick = () => {
        const okBits = Number($("#bitsAntwort").value) === richtig;
        const okBytes = B || Number($("#bytesAntwort").value) === richtig / 8;
        if (okBits && okBytes) {
          $("#fb2").innerHTML = `<div class="feedback ok"><strong>Richtig!</strong> ${B
            ? `${n} × ${n} = ${richtig} Bits.`
            : `${n} × ${n} = ${richtig} Bits = ${richtig / 8} Bytes. Ein Farbbild braucht pro Pixel 24 Bits, also 24-mal mehr!`}</div>`;
          ctx.fertig();
        } else {
          $("#fb2").innerHTML = `<div class="feedback bad">${!okBits ? "Die Anzahl Bits stimmt noch nicht." : "Die Bytes stimmen noch nicht. 1 Byte = 8 Bits."}</div>`;
        }
      };
    };
    return {};
  }

  /* ---------------- Text in Bits (ASCII) ---------------- */
  function textbits(el, ctx) {
    el.innerHTML = `
      <p class="aufgabe">Tippe ein Wort. Jeder Buchstabe bekommt eine Nummer (ASCII-Code) und wird als 8 Bits gespeichert.</p>
      <div class="tool-row"><input id="wort" maxlength="12" value="ICT" aria-label="Wort"></div>
      <div class="ascii-table" id="tabelle"></div>
      <p id="summe"></p>
      <div class="card inner">
        <p><strong>Challenge:</strong> Welches Wort ist hier versteckt?</p>
        <p><code>01000010 01001001 01010100</code></p>
        <div class="tool-row"><input id="loesung" aria-label="Lösungswort" autocapitalize="characters"><button type="button" class="btn" id="pruefen">Prüfen</button></div>
        <details class="tipp"><summary>Hilfe</summary>A = 65 = 01000001, B = 66 = 01000010 … Tippe oben Buchstaben ein und vergleiche ihre Bits mit dem Code.</details>
        <div id="fb" role="status"></div>
      </div>`;
    const $ = (s) => el.querySelector(s);
    function zeichne() {
      const w = $("#wort").value;
      $("#tabelle").innerHTML = `<table><thead><tr><th>Zeichen</th><th>ASCII</th><th>Bits</th></tr></thead><tbody>${
        [...w].map((ch) => {
          const code = ch.charCodeAt(0);
          return `<tr><td>${ch === " " ? "␣" : window.LernApp.esc(ch)}</td><td>${code}</td><td><code>${code < 256 ? code.toString(2).padStart(8, "0") : "(mehr als 8 Bits)"}</code></td></tr>`;
        }).join("")}</tbody></table>`;
      $("#summe").innerHTML = `Das Wort braucht <strong>${w.length} Bytes</strong> = ${w.length * 8} Bits.`;
    }
    $("#wort").oninput = zeichne;
    zeichne();
    $("#pruefen").onclick = () => {
      if ($("#loesung").value.trim().toUpperCase() === "BIT") {
        $("#fb").innerHTML = `<div class="feedback ok"><strong>Richtig: BIT!</strong> So speichert der Computer jeden Text, den du schreibst.</div>`;
        ctx.fertig();
      } else $("#fb").innerHTML = `<div class="feedback bad">Noch nicht. Tippe oben Buchstaben ein und vergleiche die Bits.</div>`;
    };
    return {};
  }

  /* ---------------- Excel: Zelladressen ---------------- */
  const TABELLE = [
    ["Person", "Alter", "Handy (h/Tag)", "Games (h/Tag)", "Social Media"],
    ["P1", 13, 3, 1, "ja"], ["P2", 14, 4, 2, "ja"], ["P3", 13, 2, 0, "nein"],
    ["P4", 15, 5, 3, "ja"], ["P5", 14, 1, 1, "nein"], ["P6", 13, 3, 2, "ja"],
  ];
  const SPALTEN = "ABCDE";

  function zellen(el, ctx) {
    const B = ctx.niveau === "B";
    const aufgaben = B
      ? [
          { art: "zelle", ziel: "A1", text: "Klicke auf die Zelle <strong>A1</strong>." },
          { art: "zelle", ziel: "B3", text: "Klicke auf die Zelle <strong>B3</strong>." },
          { art: "zelle", ziel: "C2", text: "Klicke auf die Zelle <strong>C2</strong>." },
          { art: "zelle", ziel: "D5", text: "Klicke auf die Zelle <strong>D5</strong>." },
          { art: "zelle", ziel: "B7", text: "Wie alt ist Person P6? Klicke auf die Zelle mit dem Alter." },
        ]
      : [
          { art: "zelle", ziel: "C4", text: "Klicke auf die Zelle <strong>C4</strong>." },
          { art: "zelle", ziel: "E6", text: "Klicke auf die Zelle <strong>E6</strong>." },
          { art: "zelle", ziel: "C5", text: "Wer nutzt das Handy am längsten? Klicke auf diesen Wert." },
          { art: "bereich", ziel: "B2:B7", text: "Markiere den Bereich <strong>B2:B7</strong>: Klicke zuerst auf die erste, dann auf die letzte Zelle." },
          { art: "bereich", ziel: "C2:D7", text: "Markiere alle Stunden-Werte (Handy und Games). Welcher Bereich ist das?" },
          { art: "formel", ziel: "=MITTELWERT(B2:B7)", text: "Welche Formel berechnet das <strong>Durchschnittsalter</strong>?",
            optionen: ["=MITTELWERT(B2:B7)", "=SUMME(B2:B7)", "=MITTELWERT(A2:A7)", "MITTELWERT B2 bis B7"] },
        ];
    let nr = 0, start = null;

    el.innerHTML = `
      <div class="pips" id="pips"></div>
      <p class="aufgabe" id="aufgabe"></p>
      <div class="namebox"><span class="nb-label">Zelle</span><span id="namebox">–</span></div>
      <div class="sheet-wrap"><table class="sheet">
        <thead><tr><th></th>${[...SPALTEN].map((s) => `<th>${s}</th>`).join("")}</tr></thead>
        <tbody>${TABELLE.map((zeile, r) => `<tr><th>${r + 1}</th>${zeile.map((w, c) =>
          `<td><button type="button" data-a="${SPALTEN[c]}${r + 1}" data-r="${r}" data-c="${c}">${w}</button></td>`).join("")}</tr>`).join("")}</tbody>
      </table></div>
      <div id="optionen"></div>
      <div id="fb" role="status"></div>`;
    const $ = (s) => el.querySelector(s);
    const zellenBtns = el.querySelectorAll(".sheet button");

    function markiere(von, bis) {
      zellenBtns.forEach((b) => b.classList.remove("sel"));
      if (!von) return;
      const [r1, c1, r2, c2] = [von.r, von.c, (bis || von).r, (bis || von).c];
      zellenBtns.forEach((b) => {
        const r = +b.dataset.r, c = +b.dataset.c;
        if (r >= Math.min(r1, r2) && r <= Math.max(r1, r2) && c >= Math.min(c1, c2) && c <= Math.max(c1, c2)) b.classList.add("sel");
      });
    }

    function aufgabe() {
      fortschritt($("#pips"), nr, aufgaben.length);
      const a = aufgaben[nr];
      $("#aufgabe").innerHTML = a.text;
      $("#fb").innerHTML = "";
      $("#optionen").innerHTML = "";
      start = null;
      markiere(null);
      if (a.art === "formel") {
        $("#optionen").innerHTML = `<div class="options">${a.optionen.slice().sort(() => Math.random() - 0.5).map((o) =>
          `<button type="button" class="option mono" data-o="${o}">${o}</button>`).join("")}</div>`;
        el.querySelectorAll("[data-o]").forEach((b) => b.onclick = () => {
          if (b.dataset.o === a.ziel) { b.classList.add("correct"); geloest(); }
          else { b.classList.add("wrong"); $("#fb").innerHTML = `<div class="feedback bad">Eine Formel beginnt mit = und braucht den Bereich mit dem Alter (Spalte B).</div>`; }
        });
      }
    }

    zellenBtns.forEach((b) => b.onclick = () => {
      const a = aufgaben[nr];
      if (!a) return;
      $("#namebox").textContent = b.dataset.a;
      const pos = { r: +b.dataset.r, c: +b.dataset.c, a: b.dataset.a };
      if (a.art === "zelle") {
        markiere(pos);
        if (pos.a === a.ziel) geloest();
        else $("#fb").innerHTML = `<div class="feedback bad">Das ist <strong>${pos.a}</strong>. ${B ? "Zuerst der Buchstabe (Spalte, oben), dann die Zahl (Zeile, links)." : "Versuche es nochmals."}</div>`;
      } else if (a.art === "bereich") {
        if (!start) { start = pos; markiere(pos); $("#fb").innerHTML = `<div class="feedback">Start: ${pos.a}. Klicke jetzt auf die letzte Zelle.</div>`; }
        else {
          markiere(start, pos);
          const bereich = `${start.a}:${pos.a}`;
          $("#namebox").textContent = bereich;
          if (bereich === a.ziel) geloest();
          else { $("#fb").innerHTML = `<div class="feedback bad">Du hast <strong>${bereich}</strong> markiert. Versuche es nochmals.</div>`; start = null; }
        }
      }
    });

    function geloest() {
      nr++;
      fortschritt($("#pips"), nr, aufgaben.length);
      if (nr >= aufgaben.length) {
        $("#fb").innerHTML = `<div class="feedback ok"><strong>Geschafft.</strong> Du findest dich in einer Tabelle zurecht.</div>`;
        ctx.fertig();
      } else {
        $("#fb").innerHTML = `<div class="feedback ok"><strong>Richtig!</strong> <button type="button" class="btn" id="naechste">Weiter</button></div>`;
        $("#naechste").onclick = aufgabe;
        $("#naechste").focus();
      }
    }
    aufgabe();
    return {};
  }

  window.UEBUNGEN = { binaer, pixel, textbits, zellen };
})();
