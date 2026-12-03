/*
 * Grafik der Lern-App: Linien-Icons und ein Titelbild pro Kapitel.
 * Alles eigene SVG-Zeichnungen, keine externen Dateien.
 *
 *   Grafik.icon("buch")   kleines Icon (erbt Schriftgrösse und Farbe)
 *   Grafik.cover(kap)     Titelbild eines Kapitels, Farbe je nach Band (7/8/9)
 */
(function () {
  /* ---------- Icons (24 × 24, Linie) ---------- */
  const ICONS = {
    buch: `<path d="M12 6v14M12 6c-2-1.6-5-2-9-2v14c4 0 7 .4 9 2 2-1.600 5-2 9-2V4c-4 0-7 .4-9 2z"/>`,
    uebung: `<path d="M4 20l1-4L16 5l3 3L8 19z M14 7l3 3"/>`,
    quiz: `<path d="M4 6l1.500 1.500L8 5M4 12.500L5.500 14 8 11.500M4 19l1.500 1.500L8 18M12 6.500h8M12 13h8M12 19.500h8"/>`,
    auftrag: `<path d="M8 5H5v16h14V5h-3M8 3h8v4H8zM8.500 14l2.500 2.500 4.500-5"/>`,
    code: `<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14"/>`,
    ziel: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>`,
    check: `<path d="M4 12.500l5.500 5.500L20 6.500"/>`,
    kreuz: `<path d="M6 6l12 12M18 6L6 18"/>`,
    rechts: `<path d="M9 5l7 7-7 7"/>`,
    links: `<path d="M15 5l-7 7 7 7"/>`,
    ton: `<path d="M4 9.500v5h4l5 4v-13l-5 4zM16.500 9a4 4 0 010 6M19 6.500a8 8 0 010 11"/>`,
    tipp: `<path d="M9 17.500h6M10 21h4M8.500 14.500a6 6 0 117 0c-.6.5-.9 1.200-1 2h-5c-.1-.8-.4-1.500-1-2z"/>`,
    datei: `<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>`,
    download: `<path d="M12 4v11M7 10.500l5 5 5-5M4 20h16"/>`,
    drucken: `<path d="M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z"/>`,
    beamer: `<path d="M3 4h18M5 4v11h14V4M12 15v3M8 21l4-3 4 3"/>`,
    notiz: `<path d="M5 4h14v11l-5 5H5zM14 20v-5h5M8.500 9h7M8.500 12.500h4"/>`,
    info: `<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.200v.3"/>`,
    warnung: `<path d="M12 4l9 16H3zM12 10v5M12 17.300v.2"/>`,
    start: `<path d="M7 5l12 7-12 7z"/>`,
    neu: `<path d="M5 12a7 7 0 107-7c-2.600 0-4.700 1.200-6 3M5.500 4v4.500H10"/>`,
    wuerfel: `<path d="M4 4h16v16H4z"/><path d="M8.500 8.500v.1M15.500 8.500v.1M12 12v.1M8.500 15.500v.1M15.500 15.500v.1" stroke-width="2.600"/>`,
    uhr: `<circle cx="12" cy="13" r="8"/><path d="M12 8.500V13l3 2M9.500 2.500h5"/>`,
    schritte: `<path d="M4 6h16M4 12h11M4 18h6"/>`,
    handy: `<path d="M7 2.500h10v19H7zM10.500 18.500h3"/>`,
    kamera: `<path d="M3 7.500h4.500L9 5h6l1.500 2.500H21V19H3z"/><circle cx="12" cy="13" r="3.500"/>`,
    film: `<path d="M3 5h18v14H3zM7.500 5v14M16.500 5v14M3 9.700h4.500M3 14.300h4.500M16.500 9.700H21M16.500 14.300H21"/>`,
    speicher: `<path d="M4 4h13l3 3v13H4zM8 4v5h7V4M7.500 20v-7h9v7"/>`,
    saeulen: `<path d="M3 20.500h18M6 17v-5M12 17V5M18 17V9" stroke-width="2.600"/>`,
    kreis: `<path d="M11 4a8.500 8.500 0 109 9h-9zM15 3.500a7 7 0 015.500 5.500H15z"/>`,
    linie: `<path d="M3 3v18h18M6.500 16l4-5 3.500 3 6-8"/>`,
    paket: `<path d="M3.500 7.500L12 3l8.500 4.500v9L12 21l-8.500-4.500zM3.500 7.500L12 12l8.500-4.500M12 12v9"/>`,
    stift: `<path d="M4 20c4 1 5-3 8-3M14 4l6 6-8 7H7v-5z"/>`,
    feier: `<path d="M4 20l4-11 7 7zM13 8c0-3 2-5 5-5M16 11c2-1 4-1 5 1M10 5V3M20 7v.1M20 17v.1"/>`,
    stumm: `<path d="M4 9.500v5h4l5 4v-13l-5 4zM17 9.500l5 5M22 9.500l-5 5"/>`,
    lampeAn: `<path d="M8.500 14.500a6 6 0 117 0c-.6.5-.9 1.200-1 2h-5c-.1-.8-.4-1.500-1-2z" fill="#f6c945"/><path d="M9.500 19h5M10.500 21.500h3"/>`,
    lampeAus: `<path d="M8.500 14.500a6 6 0 117 0c-.6.5-.9 1.200-1 2h-5c-.1-.8-.4-1.500-1-2zM9.500 19h5M10.500 21.500h3"/>`,
    gesicht0: `<circle cx="12" cy="12" r="9"/><path d="M8.500 16.500c1.800-2 5.200-2 7 0M9 9.500v.5M15 9.500v.5"/>`,
    gesicht1: `<circle cx="12" cy="12" r="9"/><path d="M8.500 15h7M9 9.500v.5M15 9.500v.5"/>`,
    gesicht2: `<circle cx="12" cy="12" r="9"/><path d="M8 14c1.800 3 6.200 3 8 0M9 9.500v.5M15 9.500v.5"/>`,
  };

  function icon(name) {
    return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ""}</svg>`;
  }

  /* ---------- Titelbilder (300 × 200) ----------
     Klassen: i = dunkle Fläche, w = weisse Fläche, t = dunkler Ton der Bandfarbe,
              l = dunkle Linie, wl = weisse Linie */
  const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}"/>`;
  const kreis = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`;
  const pfad = (d, c) => `<path d="${d}" class="${c}"/>`;
  const reihe = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");

  const MOTIVE = {
    // Handy mit Uhr
    "7-1": () => kreis(205, 100, 78, "t") + rect(100, 22, 88, 156, "i") + rect(108, 36, 72, 122, "w") + kreis(144, 97, 28, "l") + pfad("M144 80v17l13 9", "l"),
    // Das Wort BITS! als ASCII-Code: gefüllt = 1, leer = 0
    "7-2": () => [..."BITS!"].map((z, r) => z.charCodeAt(0).toString(2).padStart(8, "0").split("").map((b, c) =>
      kreis(52 + c * 28, 44 + r * 28, 11, b === "1" ? "i" : "w")).join("")).join(""),
    // Flussdiagramm
    "7-3": () => pfad("M110 48v24M110 128v24M150 100h50v-1", "l") + rect(72, 22, 76, 30, "i") + pfad("M110 68l42 32-42 32-42-32z", "w") + rect(72, 148, 76, 30, "i") + rect(196, 78, 66, 44, "t"),
    // Prozessor
    "7-4": () => reihe(5, (i) => pfad(`M${102 + i * 24} 22v156M72 ${52 + i * 24}h156`, "l")) + rect(86, 36, 128, 128, "i") + rect(114, 64, 72, 72, "w") + rect(132, 82, 36, 36, "t"),
    // Schloss
    "7-5": () => pfad("M112 92V68a38 38 0 0176 0v24", "l dick") + rect(88, 88, 124, 88, "i") + kreis(150, 122, 12, "w") + pfad("M144 126h12l5 28h-22z", "w"),
    // Leinwand mit Diagramm
    "7-6": () => pfad("M150 140v20M112 186l38-28 38 28", "l") + rect(52, 26, 196, 116, "w") + rect(42, 18, 216, 12, "i") + pfad("M104 86V52a34 34 0 1034 34z", "i") + pfad("M114 76V42a34 34 0 0134 34z", "t") + rect(172, 64, 54, 8, "i") + rect(172, 84, 54, 8, "t") + rect(172, 104, 34, 8, "t"),

    // Netzwerk
    "8-1": () => pfad("M60 60l90 44 84-58M150 104l-72 50M150 104l80 46M60 60l18 94M234 46l-4 104", "l") + kreis(150, 104, 27, "i") + kreis(60, 60, 17, "w") + kreis(234, 46, 20, "t") + kreis(78, 154, 20, "t") + kreis(230, 150, 17, "w"),
    // Spielsteuerung
    "8-2": () => rect(30, 52, 240, 98, "i") + pfad("M82 72h22v18h18v22h-18v18H82v-18H64V90h18z", "w") + kreis(196, 114, 15, "t") + kreis(234, 88, 15, "w"),
    // Tabelle mit Säulen
    "8-3": () => rect(40, 28, 220, 144, "w") + rect(40, 28, 220, 20, "i") + reihe(4, (i) => pfad(`M${84 + i * 44} 48v124`, "fein")) + reihe(4, (i) => pfad(`M40 ${72.500 + i * 25}h220`, "fein")) + rect(92, 122, 28, 50, "t") + rect(136, 92, 28, 80, "i") + rect(180, 108, 28, 64, "t") + rect(224, 66, 28, 106, "i"),
    // Megafon
    "8-4": () => pfad("M62 82h40l84-44v124l-84-44H62z", "i") + rect(84, 118, 24, 52, "t") + pfad("M208 76a36 36 0 010 48M228 58a62 62 0 010 84", "l") + rect(48, 82, 14, 36, "w"),
    // Chiffrierscheibe
    "8-5": () => kreis(150, 100, 84, "i") + kreis(150, 100, 60, "w") + kreis(150, 100, 34, "t") + kreis(150, 100, 7, "i") +
      reihe(26, (i) => `<g transform="rotate(${i * 360 / 26} 150 100)"><path d="M150 20v13" class="wl"/><path d="M150 46v10" class="l schmal"/></g>`),
    // Mikrofon und Tonspur
    "8-6": () => `<rect x="62" y="22" width="52" height="92" rx="26" class="i"/>` + pfad("M44 84a44 44 0 0088 0M88 128v38M62 168h52", "l") + [26, 58, 92, 48, 112, 70, 34].map((h, i) => rect(152 + i * 17, 100 - h / 2, 9, h, i % 2 ? "w" : "i")).join(""),

    // Eingerückter Programmcode
    "9-1": () => rect(36, 24, 228, 152, "i") + [[0, 70, "w"], [0, 112, "t"], [1, 92, "w"], [1, 60, "t"], [2, 84, "w"], [0, 48, "t"]].map(([e, w, c], i) => rect(56 + e * 28, 44 + i * 20, w, 9, c)).join(""),
    // Neuronales Netz
    "9-2": () => { const a = [50, 100, 150], b = [34, 78, 122, 166], c = [74, 126];
      return a.map((y) => b.map((z) => pfad(`M66 ${y}L150 ${z}`, "fein")).join("")).join("") + b.map((y) => c.map((z) => pfad(`M150 ${y}L234 ${z}`, "fein")).join("")).join("") +
        a.map((y) => kreis(66, y, 15, "w")).join("") + b.map((y) => kreis(150, y, 15, "i")).join("") + c.map((y) => kreis(234, y, 15, "t")).join(""); },
    // Zeitung unter der Lupe
    "9-3": () => rect(50, 24, 142, 152, "w") + rect(64, 40, 114, 16, "i") + rect(64, 68, 50, 42, "t") + reihe(4, (i) => rect(124, 68 + i * 11.500, 54, 5, "i")) + reihe(4, (i) => rect(64, 122 + i * 11.500, 114, 5, "i")) + pfad("M222 142l36 36", "l dick") + `<circle cx="194" cy="112" r="40" class="l lupe"/>`,
    // Waage
    "9-4": () => pfad("M150 34v128M78 58h144M78 58l-28 58M78 58l28 58M222 58l-28 58M222 58l28 58", "l") + pfad("M44 114h68a34 30 0 01-68 0z", "i") + pfad("M188 114h68a34 30 0 01-68 0z", "w") + kreis(150, 38, 12, "i") + rect(106, 160, 88, 14, "i"),
    // Bewerbungsdossier
    "9-5": () => `<g transform="rotate(7 190 100)">${rect(128, 28, 108, 146, "t")}</g>` + rect(72, 26, 112, 150, "w") + rect(86, 40, 36, 44, "i") + rect(132, 44, 38, 7, "i") + rect(132, 59, 30, 5, "t") + reihe(5, (i) => rect(86, 100 + i * 13, i % 2 ? 62 : 84, 5, "i")),
    // Treppe mit Fahne
    "9-6": () => rect(40, 142, 56, 34, "w") + rect(96, 112, 56, 64, "t") + rect(152, 82, 56, 94, "i") + pfad("M180 82V22", "l") + pfad("M182 22h56l-14 17 14 17h-56z", "w"),
  };

  // Jedem Bildelement seine Reihenfolge geben (--i): So läuft beim Darüberfahren eine Welle durchs Bild
  const nummerieren = (svg) => { let i = 0; return svg.replace(/<(rect|circle|path) /g, (m) => `${m}style="--i:${Math.min(i++, 30)}" `); };

  // ganz = true: Motiv nie anschneiden, Rest mit der Bandfarbe füllen
  function cover(kap, ganz) {
    const motiv = MOTIVE[kap.id];
    return `<svg class="cover band-${kap.stufe}" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid ${ganz ? "meet" : "slice"}" aria-hidden="true" focusable="false"><rect width="300" height="200" class="b"/>${motiv ? nummerieren(motiv()) : ""}</svg>`;
  }

  /* Konfetti aus den beiden unteren Ecken eines Elements (das Element braucht position) */
  function konfetti(el, menge = 110) {
    if (!el.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = document.createElement("div");
    box.className = "konfetti-box";
    box.setAttribute("aria-hidden", "true");
    el.appendChild(box);
    const B = box.clientWidth, H = box.clientHeight;
    const farben = ["#f6c945", "#e8743b", "#7fcfae", "#95bdf2", "#d94f70", "#ffffff", "#1d1f24"];
    for (let i = 0; i < menge; i++) {
      const t = document.createElement("i"), links = i % 2 === 0, gr = 8 + Math.random() * 12;
      t.style.cssText = `width:${gr}px;height:${gr * (0.5 + Math.random() * 0.8)}px;background:${farben[i % farben.length]};left:${links ? 0 : B}px;top:${H}px;border-radius:${i % 3 ? 0 : "50%"}`;
      box.appendChild(t);
      const x = (links ? 1 : -1) * B * (0.08 + Math.random() * 0.62), y = -H * (0.45 + Math.random() * 0.6), d = (Math.random() - 0.5) * 1400;
      t.animate([
        { transform: "translate(0,0) rotate(0)", easing: "cubic-bezier(.1,.75,.35,1)" },
        { transform: `translate(${x * 0.8}px,${y}px) rotate(${d * 0.5}deg)`, offset: 0.38, easing: "cubic-bezier(.45,0,.8,.6)" },
        { transform: `translate(${x * 1.15}px,40px) rotate(${d}deg)` },
      ], { duration: 2200 + Math.random() * 1500, delay: Math.random() * 180, fill: "both" });
    }
    setTimeout(() => box.remove(), 4200);
  }

  /* Langsam schwebende Formen für farbige Flächen */
  function formen(n) {
    return `<div class="formen" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="form${i % 3}" style="left:${(i * 37 + 9) % 98}%;top:${(i * 53 + 12) % 92}%;--d:${9 + (i * 5) % 8}s;--g:${(1.2 + (i * 7) % 5 * 0.55).toFixed(2)};animation-delay:-${i * 2.3}s"></i>`).join("")}</div>`;
  }

  window.Grafik = { icon, cover, konfetti, formen };
})();
