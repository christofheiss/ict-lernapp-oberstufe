/*
 * Kapitel 7.2 – Alles ist Code: Bits & Bytes
 * Lehrplan SO, Informatische Bildung: IB.2.1 Datenstrukturen (Daten codieren, Zahlen/Text/Bilder als Bits)
 *
 * Texte als { B: "...", E: "..." } sind niveau-abhängig.
 * nur: "E" = nur für E-SuS (Vertiefung).
 */
Object.assign(kapitelById("7-2"), {
  kompetenzen: [
    // Baut auf IB.2.1.d (Daten digital darstellen) auf und führt zu IB.2.3.k (Leistungseinheiten: Speicher, Bildauflösung)
    { code: "IB.2.1.d", text: {
      B: "Ich weiss: Der Computer speichert alles mit 0 und 1.",
      E: "Ich kann erklären, wie Computer Zahlen, Texte und Bilder mit 0 und 1 speichern.",
    } },
    { code: "IB.2.1.d", text: {
      B: "Ich kann kleine Zahlen mit 0 und 1 schreiben (bis 15).",
      E: "Ich kann Zahlen zwischen dem Dezimal- und dem Binärsystem umrechnen (bis 255).",
    } },
    { code: { B: "IB.2.1.d", E: "IB.2.3.k" }, text: {
      B: "Ich kann ein einfaches Bild aus 0 und 1 zeichnen.",
      E: "Ich kann berechnen, wie viel Speicher ein Bild oder ein Text braucht.",
    } },
  ],

  schritte: [
    {
      id: "einstieg", typ: "lesen", titel: "Einstieg: Licht an, Licht aus",
      karten: [
        {
          titel: { B: "Nur zwei Zustände", E: "Ein Computer kennt nur zwei Zustände" },
          text: {
            B: `<p>Eine Lampe ist <strong>an</strong> oder <strong>aus</strong>.</p>
                <p>Im Computer ist es genau so. Es gibt nur zwei Zustände:</p>
                <p class="gross">💡 an = <strong>1</strong> &nbsp;&nbsp; ⚫ aus = <strong>0</strong></p>
                <p>Mit vielen 0 und 1 speichert der Computer <strong>alles</strong>: Zahlen, Texte, Bilder, Musik und Videos.</p>`,
            E: `<p>In einem Computer stecken Milliarden winziger Schalter, die <strong>Transistoren</strong>. Jeder kann nur zwei Zustände haben: Strom fliesst (1) oder Strom fliesst nicht (0).</p>
                <p>Trotzdem kann der Computer Fotos, Musik, Videos und Texte speichern. Wie geht das, wenn es nur 0 und 1 gibt? Darum geht es in diesem Kapitel.</p>`,
          },
        },
        {
          titel: "Denk nach",
          text: {
            B: `<p>Was ist auch nur <strong>an</strong> oder <strong>aus</strong>? Finde zwei Beispiele aus deinem Alltag.</p>`,
            E: `<p>Mit einer Lampe kannst du 2 verschiedene Nachrichten senden (an/aus). Wie viele verschiedene Nachrichten kannst du mit <strong>zwei</strong> Lampen senden? Und mit drei?</p>`,
          },
        },
      ],
    },

    {
      id: "lernen", typ: "lesen", titel: "Bits, Bytes und das Binärsystem",
      karten: [
        {
          titel: "Das Bit",
          text: {
            B: `<p>Eine einzelne 0 oder 1 heisst <strong>Bit</strong>.</p>`,
            E: `<p>Die kleinste Informationseinheit ist das <strong>Bit</strong> (binary digit). Ein Bit ist entweder 0 oder 1.</p>
                <p>Mit <em>n</em> Bits gibt es 2<sup>n</sup> Möglichkeiten: 1 Bit → 2, 2 Bits → 4, 3 Bits → 8, 8 Bits → 256.</p>`,
          },
          merke: { B: "1 Bit = eine 0 oder eine 1.", E: "1 Bit = 0 oder 1. Mit n Bits gibt es 2<sup>n</sup> Möglichkeiten." },
        },
        {
          titel: "Das Byte",
          text: {
            B: `<p>8 Bits zusammen sind ein <strong>Byte</strong>.</p><p>Beispiel: <code>01000001</code> ist ein Byte.</p>`,
            E: `<p>8 Bits bilden ein <strong>Byte</strong>. Ein Byte kann 256 verschiedene Werte haben (0 bis 255). Für einen Buchstaben braucht man meistens 1 Byte.</p>`,
          },
          merke: "8 Bits = 1 Byte",
        },
        {
          titel: { B: "Zahlen mit 0 und 1", E: "Das Binärsystem (Zweiersystem)" },
          text: {
            B: `<p>Jede Lampe hat einen Wert: <strong>8, 4, 2, 1</strong>.</p>
                <p>Ist die Lampe an (1), zählst du ihren Wert dazu.</p>
                <table class="mini"><tr><th>8</th><th>4</th><th>2</th><th>1</th></tr><tr><td>1</td><td>0</td><td>1</td><td>0</td></tr></table>
                <p>8 + 2 = <strong>10</strong>. Also ist <code>1010</code> die Zahl 10.</p>`,
            E: `<p>Wir rechnen im <strong>Dezimalsystem</strong> mit den Stellenwerten 1, 10, 100 … Der Computer rechnet im <strong>Binärsystem</strong>: Jede Stelle ist doppelt so viel wert wie die Stelle rechts davon.</p>
                <table class="mini"><tr><th>128</th><th>64</th><th>32</th><th>16</th><th>8</th><th>4</th><th>2</th><th>1</th></tr><tr><td>0</td><td>0</td><td>1</td><td>0</td><td>1</td><td>1</td><td>0</td><td>1</td></tr></table>
                <p>32 + 8 + 4 + 1 = <strong>45</strong>, also 00101101<sub>2</sub> = 45<sub>10</sub>.</p>
                <p><strong>Umrechnen Dezimal → Binär:</strong> Beginne beim grössten Stellenwert, der noch in die Zahl passt, setze dort eine 1 und ziehe ihn ab. Wiederhole mit dem Rest.</p>`,
          },
          merke: { B: "Lampe an = Wert zählen. Lampe aus = nicht zählen.", E: "Stellenwerte im Binärsystem: 128, 64, 32, 16, 8, 4, 2, 1" },
        },
        {
          titel: "Bilder aus Pixeln",
          text: {
            B: `<p>Ein Bild besteht aus vielen kleinen Kästchen. Sie heissen <strong>Pixel</strong>.</p>
                <p>Bei einem Schwarz-Weiss-Bild gilt: 1 = schwarz, 0 = weiss.</p>`,
            E: `<p>Ein digitales Bild ist ein Raster aus <strong>Pixeln</strong>. Bei Schwarz-Weiss reicht 1 Bit pro Pixel. Für Farben braucht man mehr Bits: Meist je 8 Bits für Rot, Grün und Blau, also <strong>24 Bits pro Pixel</strong> (über 16 Millionen Farben).</p>
                <p>Ein Handyfoto mit 12 Millionen Pixeln braucht so 12 000 000 × 3 Bytes = 36 MB. Darum werden Bilder komprimiert (z. B. JPG).</p>`,
          },
        },
        {
          nur: "E",
          titel: "Text als Zahlen (ASCII)",
          text: `<p>Jedes Zeichen hat eine Nummer. In der <strong>ASCII-Tabelle</strong> ist A = 65, B = 66, a = 97, das Leerzeichen = 32. Die Nummer wird als Byte gespeichert: A = 01000001.</p>
                 <p>Für Umlaute, andere Schriften und Emojis gibt es heute <strong>Unicode</strong>. Ein Emoji braucht bis zu 4 Bytes.</p>`,
        },
        {
          nur: "E",
          titel: "Grössere Einheiten",
          text: `<table class="mini left"><tr><td>1 Kilobyte (KB)</td><td>= 1000 Bytes</td><td>eine kurze Textseite</td></tr>
                 <tr><td>1 Megabyte (MB)</td><td>= 1000 KB</td><td>ein Handyfoto: ca. 3 MB</td></tr>
                 <tr><td>1 Gigabyte (GB)</td><td>= 1000 MB</td><td>ein Film: ca. 2–4 GB</td></tr>
                 <tr><td>1 Terabyte (TB)</td><td>= 1000 GB</td><td>eine grosse Festplatte</td></tr></table>`,
        },
      ],
    },

    {
      id: "binaer", typ: "uebung", widget: "binaer", titel: { B: "Lampen-Code", E: "Binär-Schalter" },
      auftrag: {
        B: "<p>Klicke auf die Lampen, um sie ein- oder auszuschalten. Über jeder Lampe steht ihr Wert.</p>",
        E: "<p>Stelle Dezimalzahlen binär ein und lies Binärzahlen ab. Du hast 8 Bits = 1 Byte.</p>",
      },
    },

    {
      id: "pixel", typ: "uebung", widget: "pixel", titel: { B: "Geheimes Bild", E: "Pixelbild entschlüsseln" },
      auftrag: { B: "<p>Hinter dem Code versteckt sich ein Bild. Findest du es?</p>", E: "<p>Entschlüssle das Bild und berechne den Speicherbedarf.</p>" },
    },

    {
      id: "ascii", typ: "uebung", widget: "textbits", nur: "E", titel: "Text in Bits",
      auftrag: "<p>So wird Text gespeichert. Probiere verschiedene Wörter aus und löse die Challenge.</p>",
    },

    {
      id: "quiz", typ: "quiz", titel: "Quiz: Bits & Bytes",
      fragen: [
        { frage: "Welche zwei Zeichen benutzt der Computer, um Daten zu speichern?",
          optionen: { B: ["0 und 1", "A und B", "+ und −"], E: ["0 und 1", "0 bis 9", "A bis Z", "+ und −"] },
          richtig: 0, tipp: "Denk an die Lampe: an und aus.",
          erklaerung: "Der Computer kennt nur zwei Zustände: 0 (aus) und 1 (an)." },
        { frage: "Wie viele Bits sind ein Byte?",
          optionen: { B: ["8", "2", "100"], E: ["8", "2", "10", "1024"] }, richtig: 0,
          tipp: "Ein Byte hat gleich viele Bits wie ein Oktopus Arme.",
          erklaerung: "8 Bits = 1 Byte." },
        { frage: { B: "Welche Zahl ist <code>0011</code>? (Werte: 8 4 2 1)", E: "Welche Dezimalzahl ist <code>00011001</code>?" },
          optionen: { B: ["3", "11", "2"], E: ["25", "19", "11001", "50"] }, richtig: 0,
          tipp: "Die zwei Lampen rechts sind an: 2 und 1.",
          erklaerung: { B: "2 + 1 = 3.", E: "16 + 8 + 1 = 25." } },
        { frage: { B: "Wie schreibt man die Zahl 6 mit 0 und 1? (Werte: 8 4 2 1)", E: "Wie lautet 100 im Binärsystem?" },
          optionen: { B: ["0110", "0011", "1100"], E: ["01100100", "01010100", "00110010", "11001000"] }, richtig: 0,
          tipp: "6 = 4 + 2. Welche Lampen musst du einschalten?",
          erklaerung: { B: "4 + 2 = 6, also 0110.", E: "100 = 64 + 32 + 4 → 01100100." } },
        { frage: "Wie heissen die kleinen Kästchen, aus denen ein digitales Bild besteht?",
          optionen: { B: ["Pixel", "Bytes", "Punkte-Code"], E: ["Pixel", "Bits", "Bytes", "Raster"] }, richtig: 0,
          tipp: "Das Wort beginnt mit P.", erklaerung: "Ein Bild besteht aus Pixeln." },
        { frage: { B: "Ein Schwarz-Weiss-Bild: Was bedeutet die 1?", E: "Wie viele verschiedene Werte kann man mit 4 Bits darstellen?" },
          optionen: { B: ["Kästchen schwarz", "Kästchen weiss", "Bild ist fertig"], E: ["16", "4", "8", "15"] }, richtig: 0,
          erklaerung: { B: "1 = schwarz (ausmalen), 0 = weiss (leer).", E: "2⁴ = 16 Werte (0 bis 15)." } },
        { nur: "E", frage: "Welches ist am grössten?",
          optionen: ["1 Gigabyte", "500 Megabyte", "900 000 Kilobyte", "8000 Bits"], richtig: 0,
          erklaerung: "1 GB = 1000 MB. 900 000 KB = 900 MB. 8000 Bits = 1000 Bytes = 1 KB." },
        { nur: "E", frage: "Der Buchstabe A hat den ASCII-Code 65. Welchen Code hat C?",
          optionen: ["67", "66", "99", "3"], richtig: 0, erklaerung: "A = 65, B = 66, C = 67." },
        { nur: "E", frage: "Wie viele Bytes braucht ein Farbpixel mit 24 Bits?",
          optionen: ["3", "24", "8", "1"], richtig: 0, erklaerung: "24 Bits : 8 = 3 Bytes (je 1 Byte für Rot, Grün, Blau)." },
      ],
    },

    {
      id: "auftrag", typ: "auftrag", titel: { B: "Auftrag: Zählen mit den Fingern", E: "Auftrag: Geheimbotschaft" },
      text: {
        B: `<p><strong>Mit einer Hand kannst du bis 31 zählen!</strong></p>
            <p>Jeder Finger ist eine Lampe. Finger oben = 1, Finger unten = 0.</p>
            <p>Daumen = 1, Zeigefinger = 2, Mittelfinger = 4, Ringfinger = 8, kleiner Finger = 16.</p>
            <p>Arbeite mit einer Partnerin oder einem Partner.</p>`,
        E: `<p><strong>Schreibt euch eine Geheimbotschaft in Binärcode.</strong></p>
            <p>Wählt ein Wort mit 4–6 Buchstaben. Schreibt jeden Buchstaben als 8-Bit-Code auf ein Blatt (nutzt die Übung «Text in Bits» als Tabelle). Tauscht die Blätter und entschlüsselt die Botschaft der anderen Gruppe.</p>
            <p><strong>Zusatz:</strong> Berechnet, wie viele Bits eure Botschaft braucht. Wie viele Bits bräuchte die gleiche Botschaft als Emoji-Nachricht (4 Bytes pro Emoji)?</p>`,
      },
      checkliste: {
        B: ["Ich habe die Zahlen 1 bis 5 mit den Fingern gezeigt.", "Ich habe meinem Partner eine Zahl gezeigt und er hat sie erraten.", "Ich habe die Zahl 10 mit den Fingern gezeigt."],
        E: ["Wir haben ein Wort binär codiert.", "Wir haben die Botschaft der anderen Gruppe entschlüsselt.", "Wir haben den Speicherbedarf berechnet."],
      },
    },

    {
      id: "lernkontrolle", typ: "lernkontrolle", titel: "Lernkontrolle: Was kann ich?",
      ichKann: [
        { text: { B: "Ich weiss, dass der Computer nur 0 und 1 kennt.", E: "Ich kann erklären, warum Computer mit 0 und 1 arbeiten." } },
        { text: { B: "Ich weiss: 8 Bits sind 1 Byte.", E: "Ich kenne Bit, Byte, KB, MB und GB." } },
        { text: { B: "Ich kann Zahlen bis 15 mit 0 und 1 schreiben.", E: "Ich kann Zahlen bis 255 ins Binärsystem umrechnen und zurück." } },
        { text: { B: "Ich kann ein Bild aus einem 0-1-Code zeichnen.", E: "Ich kann den Speicherbedarf eines Bildes berechnen." } },
        { nur: "E", text: "Ich kann erklären, wie Text mit ASCII gespeichert wird." },
      ],
    },
  ],
});
