/*
 * Tier-Avatare: Zu jedem Pseudonym-Code (z. B. FUCHS-27) gehört ein gezeichnetes Tier.
 * Die Tiernamen stammen aus TIERE in store.js. Eigene SVG-Zeichnungen.
 *
 *   Tiere.bild("FUCHS-27")                 neutrales Gesicht
 *   Tiere.bild("FUCHS-27", { froh: true }) lachende Augen
 *   Tiere.name("KRAEHE-12")                "Krähe"
 *   Tiere.kennt("FUCHS")                   gibt es dieses Tier?
 */
(function () {
  const INK = "#1d1f24", WEISS = "#ffffff";
  const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const e = (x, y, rx, ry, f) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
  const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
  const l = (d, f, w) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // Linke Hälfte zeichnen, rechte spiegeln
  const s = (x) => x + `<g transform="translate(100 0) scale(-1 1)">${x}</g>`;

  const KOPF = "M50 18c23 0 35 15 35 35 0 22-16 36-35 36S15 75 15 53c0-20 12-35 35-35z";
  const KEIL = "M13 36c12-12 62-12 74 0 2 24-18 47-37 55C31 83 11 60 13 36z";
  const LANG = "M50 22c17 0 25 11 24 26l-5 30c-2 10-9 15-19 15s-17-5-19-15l-5-30c-1-15 7-26 24-26z";

  const auge = (x, y, froh, r = 4.6) => froh
    ? l(`M${x - r - 1} ${y + 2}q${r + 1} ${-r - 4} ${2 * r + 2} 0`, INK, 3.2)
    : `<g class="auge">${c(x, y, r, INK)}${c(x + r * 0.35, y - r * 0.4, r * 0.32, WEISS)}</g>`;
  const augen = (x, y, froh, r) => auge(x, y, froh, r) + auge(100 - x, y, froh, r);
  const ohrSpitz = (a, b) => s(p("M17 46L14 6l32 20z", a) + p("M21 34L20 16l15 10z", b));
  const ohrRund = (a, b, r = 14, x = 24, y = 26) => s(c(x, y, r, a) + c(x, y, r * 0.55, b));
  const ohrSeite = (a, b) => s(p("M30 40C16 42 6 36 4 26c12-4 24 0 30 8z", a) + p("M27 37c-8 0-14-3-17-8 8-1 14 2 19 6z", b));
  const mund = (y, w = 7) => l(`M${50 - w} ${y}q${w / 2} ${w * 0.75} ${w} 0q${w / 2} ${w * 0.75} ${w} 0`, INK, 2.4);
  const bart = s(l("M30 70l-18-3M30 75l-17 4", INK, 1.6));

  const hundeartig = (fell, hell, ohr) => (f) => ohrSpitz(fell, ohr) + p(KEIL, fell) + s(p("M13 41c16 2 30 18 37 50C31 83 13 62 13 41z", hell)) + augen(34, 53, f) + e(50, 86, 6.5, 5, INK);
  const fisch = (oben, bauch, muster, form) => (f) => p("M72 50l24-20c-5 13-5 27 0 40z", oben) + p(form || "M4 52c10-22 30-30 48-28 18 2 26 14 30 26-4 14-14 25-32 27C32 79 14 72 4 52z", oben) +
    p("M5 54c18 8 50 10 76-2-4 13-14 23-31 25C32 79 15 72 5 54z", bauch) + p("M38 26c4-12 16-14 24-12l-4 14z", oben) + muster + l("M32 36q9 14 1 29", INK, 2) + auge(20, 46, f, 4.4);
  const eulenartig = (fell, scheibe, brauen, ohren) => (f) => (ohren ? s(p("M18 40L14 8l26 16z", fell)) : "") + p(KOPF, fell) + s(c(33, 48, 18, scheibe) + (f ? "" : c(33, 48, 11, brauen))) +
    (f ? augen(33, 49, true, 7) : s(`<g class="auge">${c(33, 48, 6.5, INK)}</g>`)) + p("M44 54h12l-6 14z", "#f0a73a") + s(l("M36 76q4 4 8 0", scheibe, 3));

  const TIERE = {
    FUCHS: ["Fuchs", hundeartig("#e8743b", WEISS, INK)],
    WOLF: ["Wolf", hundeartig("#76818f", "#e8ebee", "#3e4651")],
    MARDER: ["Marder", (f) => ohrRund("#7b4d31", "#f0d9b0", 12) + p(KEIL, "#7b4d31") + p("M36 70h28c2 8-6 17-14 21-8-4-16-13-14-21z", "#f7dfae") + augen(34, 52, f) + e(50, 70, 5.5, 4.5, INK)],
    LUCHS: ["Luchs", (f) => s(l("M15 12L11 1", INK, 4)) + ohrSpitz("#d99c58", INK) + p(KOPF, "#d99c58") + s(p("M15 56l-8 20 22 8c8-4 12-12 12-20z", "#f6ead8")) + e(50, 73, 17, 12, "#f6ead8") + s(c(34, 31, 2.6, INK) + c(25, 41, 2.4, INK)) + c(50, 28, 2.6, INK) + augen(34, 52, f) + e(50, 67, 5, 4, "#c4574b") + mund(73)],
    DACHS: ["Dachs", (f) => ohrRund(INK, WEISS, 10, 22, 28) + p(KOPF, WEISS) + s(p("M30 21c-12 12-14 38-2 60l10 5c3-20 4-46 0-67z", "#33363d")) + (f ? s(l("M27 54q6-8 12 0", WEISS, 3.2)) : s(`<g class="auge">${c(33, 52, 4.6, WEISS)}${c(33, 52, 2.6, INK)}</g>`)) + e(50, 80, 7, 5.5, INK)],
    PANDA: ["Panda", (f) => ohrRund(INK, INK, 14, 21, 24) + p(KOPF, "#f4f3ef") + s(`<ellipse cx="33" cy="51" rx="10" ry="12.500" transform="rotate(25 33 51)" fill="${INK}"/>`) + (f ? s(l("M27 52q6-8 12 0", WEISS, 3)) : s(`<g class="auge">${c(35, 49, 3.6, WEISS)}</g>`)) + e(50, 67, 6, 4.5, INK) + mund(73)],
    KOALA: ["Koala", (f) => ohrRund("#8f9ba8", "#e6cfd0", 20, 18, 34) + p(KOPF, "#8f9ba8") + augen(32, 50, f) + e(50, 58, 8.5, 13, INK) + mund(76, 6)],
    TIGER: ["Tiger", (f) => ohrRund("#ee9a35", INK, 13) + p(KOPF, "#ee9a35") + s(e(40, 72, 13, 10, WEISS) + p("M15 50l14 4-14 5zM17 64l14 2-11 7zM35 21l6 13 2-15z", INK)) + p("M46 18h8l-4 19z", INK) + augen(35, 50, f) + e(50, 65, 6, 4.5, "#c4574b") + mund(71)],
    BIBER: ["Biber", (f) => ohrRund("#8a5a36", "#5c3a21", 10, 23, 27) + p(KOPF, "#8a5a36") + p("M43 74h14v15H43z", WEISS) + l("M50 75v13", INK, 1.8) + s(e(40, 69, 13, 10, "#c79a6b")) + augen(34, 48, f) + e(50, 61, 8, 6, INK)],
    OTTER: ["Otter", (f) => ohrRund("#6d4a35", "#4a3022", 8, 19, 33) + p(KOPF, "#6d4a35") + p("M18 62c8-8 56-8 64 0-4 18-17 27-32 27S22 80 18 62z", "#e4c9a4") + augen(33, 48, f) + e(50, 61, 7, 5, INK) + mund(68) + bart],
    ROBBE: ["Robbe", (f) => p(KOPF, "#8fa9bb") + s(c(26, 34, 3, "#6b8699") + c(37, 27, 2.4, "#6b8699")) + s(e(41, 68, 12, 9.5, "#dfe8ee")) + augen(32, 49, f, 6) + e(50, 60, 6.5, 4.8, INK) + bart],
    IGEL: ["Igel", (f) => `<g fill="#5b4636">${Array.from({ length: 17 }, (_, i) => `<path d="M42 46L50 2l8 44z" transform="rotate(${-128 + i * 16} 50 52)"/>`).join("")}</g>` + p("M50 34c18 0 27 12 26 26-2 18-14 29-26 29S26 78 24 60c-1-14 8-26 26-26z", "#f0d3a8") + augen(37, 57, f) + c(50, 72, 6, INK) + l("M43 81q7 5 14 0", INK, 2.4)],
    HIRSCH: ["Hirsch", (f) => s(l("M38 28C26 22 22 12 24 2M27 17L12 14M25 10L14 3", "#6b4a2f", 5)) + ohrSeite("#b5763f", "#f0d3a8") + p(LANG, "#b5763f") + p("M33 74c8-8 26-8 34 0 1 12-7 19-17 19s-18-7-17-19z", "#f0d3a8") + augen(36, 50, f) + e(50, 77, 8, 6, INK)],
    GEMSE: ["Gämse", (f) => s(l("M43 28C42 14 38 4 30 4c-5 0-7 5-5 9", INK, 4.5)) + ohrSeite("#7a5334", "#f3e3c6") + p(LANG, "#f3e3c6") + s(p("M27 40c8 2 13 12 12 34l-7 2-6-30z", "#5a3a22")) + augen(34, 50, f, 4) + e(50, 79, 8, 6, INK)],
    STEINBOCK: ["Steinbock", (f) => s(p("M46 32C42 14 28 2 8 8 0 20 2 34 10 44c0-16 10-24 22-12z", "#8c7355") + l("M30 10l-7 13M18 10l-3 15M8 18l4 12", "#5e4a34", 3)) + p("M42 84h16l-8 15z", "#6b4f35") + ohrSeite("#a98560", "#ecd9bd") + p(LANG, "#a98560") + p("M34 74c8-7 24-7 32 0 0 12-7 18-16 18s-16-6-16-18z", "#ecd9bd") + augen(36, 52, f) + e(50, 78, 7, 5, INK)],
    LAMA: ["Lama", (f) => s(p("M34 34C22 26 22 8 30 2c10 6 14 18 13 28z", "#efe2c8") + p("M34 28c-6-6-6-14-3-19 5 5 7 11 7 18z", "#d8a89a")) + p(LANG, "#efe2c8") + [32, 44, 56, 68].map((x, i) => c(x, i % 3 ? 22 : 29, 10, "#fff8e8")).join("") + augen(35, 52, f) + e(50, 76, 15, 13, "#fff8e8") + e(50, 70, 5, 3.6, INK) + mund(77, 6)],
    ZEBRA: ["Zebra", (f) => s(p("M32 34C20 28 18 14 24 6c10 4 16 14 16 24z", WEISS) + p("M31 28c-6-4-7-11-5-16 5 3 8 9 9 15z", INK)) + p("M42 8h16v28H42z", INK) + p(LANG, WEISS) + s(p("M27 40l16 4-16 4zM28 56l13 1-12 5zM38 25l6 11 2-13z", INK)) + p("M33 72c8-6 26-6 34 0 1 14-7 21-17 21s-18-7-17-21z", "#4a4d55") + augen(35, 51, f) + s(c(43, 80, 2.4, WEISS))],

    EULE: ["Eule", eulenartig("#9a6b43", "#f3dfbd", "#f0a73a", true)],
    KAUZ: ["Kauz", eulenartig("#7d7f86", "#e9e7e1", "#f6cf55", false)],
    ADLER: ["Adler", (f) => p("M10 92c0-20 12-32 40-32s40 12 40 32z", "#5d4029") + p(KOPF, "#f7f4ec") + s(p("M26 45l20 7-1-6-18-8z", "#5d4029")) + augen(35, 52, f) + p("M37 58c5-6 21-6 26 0 2 12-5 16-11 26-2-8-15-12-15-26z", "#f2b134") + l("M40 66q10 5 20 0", "#b97a14", 2)],
    FALKE: ["Falke", (f) => p(KOPF, "#f3ead9") + p("M15 52c0-20 12-34 35-34s35 14 35 34c-8-8-18-11-35-11s-27 3-35 11z", "#4c5b70") + s(p("M26 44h15l-6 32c-7-6-10-18-9-32z", "#4c5b70")) + s(c(34, 49, 8, "#f6cf55")) + augen(34, 49, f) + p("M41 56c4-4 14-4 18 0 1 9-4 12-8 19-2-6-10-10-10-19z", "#39424f")],
    KRAEHE: ["Krähe", (f) => s(l("M40 22L32 9M47 19L45 5", "#2b2f3a", 5)) + p(KOPF, "#2b2f3a") + s(c(34, 48, 9, "#dfe3ea")) + augen(34, 48, f) + p("M38 56h24L50 86z", "#8a93a3") + l("M40 62h20", "#5a6372", 2)],
    SPECHT: ["Specht", (f) => p("M28 26C34 4 58 0 72 10c-4 2-5 4-4 7 6 0 8 4 8 9z", "#d63a34") + p(KOPF, "#2b2f3a") + p("M22 33c8-18 48-18 56 0-14-6-42-6-56 0z", "#d63a34") + s(e(33, 54, 13, 16, WEISS)) + augen(34, 50, f) + p("M42 58h16l-8 34z", "#6f7785")],
    PINGUIN: ["Pinguin", (f) => p(KOPF, "#2b3140") + p("M50 42c6-12 27-9 27 10 0 20-12 32-27 32S23 72 23 52c0-19 21-22 27-10z", WEISS) + augen(36, 52, f) + s(c(29, 64, 5, "#f5b8a8")) + p("M40 59c6-4 14-4 20 0l-10 12z", "#f2a12e")],

    FORELLE: ["Forelle", fisch("#6f8f6a", "#f2e6c9", [[42, 40], [54, 34], [60, 46], [48, 49], [70, 48]].map(([x, y]) => c(x, y, 2.6, "#c8433a")).join(""))],
    LACHS: ["Lachs", fisch("#e57f6c", "#fbe3d8", l("M44 40q5 4 10 0M56 48q5 4 10 0M46 54q5 4 10 0", "#b95443", 2.4))],
    HECHT: ["Hecht", fisch("#587a4a", "#e9e6bd", [[42, 42], [52, 37], [60, 46], [70, 43]].map(([x, y]) => e(x, y, 4, 2.2, "#d9dc9a")).join(""), "M0 50c14-6 24-22 48-22 20 0 30 10 36 22-6 12-16 22-34 22-22 0-34-10-50-22z")],
    MOLCH: ["Molch", (f) => p("M50 24c26 0 42 16 42 34 0 16-18 26-42 26S8 74 8 58c0-18 16-34 42-34z", "#3d5a80") + p("M9 62c20 10 62 10 82 0-3 14-20 22-41 22S12 76 9 62z", "#f08a3c") + s(c(28, 32, 11, "#3d5a80") + c(28, 32, 7.5, "#f6cf55")) + augen(28, 32, f, 4.2) + [[42, 36], [58, 42], [50, 50], [34, 52], [68, 52]].map(([x, y]) => c(x, y, 3, "#26394f")).join("") + s(c(45, 57, 1.6, INK)) + s(c(38, 72, 2.4, INK)) + l("M26 64q24 10 48 0", INK, 2.6)],
    DELFIN: ["Delfin", (f) => p("M74 62l24-8-8 17 8 15-24-10z", "#4f86ab") + p("M44 24C46 10 58 4 70 6c-6 6-6 14-4 22z", "#4f86ab") + p("M2 62c8-5 14-6 18-10 6-18 20-28 38-28 20 0 30 18 28 44-12 12-30 16-46 12-12-2-18-8-24-11-6 1-12 0-14-7z", "#4f86ab") + p("M5 66c18-2 50 14 78 4-12 11-28 14-43 10-12-2-18-8-24-11-5 1-9 0-11-3z", "#dceaf2") + auge(34, 51, f, 4.4) + l("M8 64q14 1 24-4", INK, 2.2)],
    WAL: ["Wal", (f) => l("M44 22V12M44 12c-2-8-12-8-14-2M44 12c2-8 12-8 14-2", "#7fb7d6", 4) + p("M76 50c2-14-2-20-8-26 12-2 16 2 18 8 2-6 6-8 12-8 0 14-6 24-12 34z", "#2f5d86") + p("M4 56c0-20 16-32 40-32 22 0 30 16 44 22 0 24-18 38-44 38S4 74 4 56z", "#2f5d86") + p("M5 62c20 6 44 6 70 6-7 10-18 16-31 16C20 84 7 76 5 62z", "#dceaf2") + l("M20 70v9M32 72v11M44 73v11M56 72v9", "#9dbccf", 2) + auge(26, 52, f, 4.4) + l("M6 62q14 5 28 1", INK, 2.2)],
  };
  // Für Demo-Codes und unbekannte Codes: ein kleiner Roboter
  const ROBOTER = ["Robo", (f) => l("M50 24V10", INK, 4) + c(50, 9, 6, "#e8743b") + s(`<rect x="6" y="46" width="12" height="20" fill="${INK}"/>`) + `<rect x="14" y="24" width="72" height="62" rx="6" fill="#c9d1d8"/><rect x="24" y="36" width="52" height="24" rx="3" fill="#ffffff"/>` + augen(38, 48, f, 5) + l("M36 73h28", INK, 4)];

  /* Grosse Tiere schauen dem Mauszeiger nach */
  let wartet = false;
  if (window.matchMedia && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.addEventListener("pointermove", (ev) => {
      if (wartet || ev.pointerType === "touch") return;
      wartet = true;
      requestAnimationFrame(() => {
        wartet = false;
        document.querySelectorAll("svg.tier").forEach((svg) => {
          const r = svg.getBoundingClientRect();
          if (r.width < 70) return;
          const dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2), weit = Math.hypot(dx, dy) || 1;
          const kraft = Math.min(1, weit / 160) * 2.4;
          svg.querySelectorAll(".auge").forEach((a) => {
            const gespiegelt = a.parentNode.closest && a.parentNode.closest("g[transform^='translate(100']") ? -1 : 1;
            a.style.translate = `${(dx / weit * kraft * gespiegelt).toFixed(2)}px ${(dy / weit * kraft).toFixed(2)}px`;
          });
        });
      });
    }, { passive: true });
  }

  const tier = (code) => TIERE[String(code || "").toUpperCase().split("-")[0].trim()];
  window.Tiere = {
    alle: Object.keys(TIERE),
    kennt: (code) => !!tier(code),
    name: (code) => (tier(code) || ROBOTER)[0],
    bild: (code, o = {}) => `<svg class="tier ${o.klasse || ""}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">${(tier(code) || ROBOTER)[1](!!o.froh)}</svg>`,
  };
})();
