/*
 * Kapitel 8.3 – Daten auswerten mit Excel
 * Lehrplan SO, Informatische Bildung: Anwendungskompetenzen (Tabellenkalkulation), IB.2.1 Datenstrukturen (Daten in Tabellen ordnen)
 */
Object.assign(kapitelById("8-3"), {
  kompetenzen: [
    { code: "AW", text: {
      B: "Ich finde Zellen in einer Tabelle (z. B. B3).",
      E: "Ich kann Zellen und Bereiche (z. B. B2:B7) benennen und auswählen.",
    } },
    { code: "AW", text: {
      B: "Ich kann mit SUMME und MITTELWERT rechnen.",
      E: "Ich kann Formeln mit SUMME, MITTELWERT, MIN, MAX und WENN einsetzen.",
    } },
    { code: "AW", text: {
      B: "Ich kann ein einfaches Diagramm erstellen.",
      E: "Ich kann ein passendes Diagramm wählen und beschriften.",
    } },
    // AW = Anwendungskompetenz «Produktion und Präsentation» (Tabellen, Diagramme), Zyklus 3
    { code: { B: "IB.2.1.b", E: "IB.2.1.j" }, text: {
      B: "Ich kann Daten in einer Tabelle ordnen.",
      E: "Ich kann Daten in Tabellen strukturieren, sortieren und filtern.",
    } },
  ],

  schritte: [
    {
      id: "einstieg", typ: "lesen", titel: "Einstieg: Wie viel Zeit am Bildschirm?",
      karten: [
        {
          titel: "Eine Umfrage",
          text: {
            B: `<p>Eine Klasse hat eine Umfrage gemacht: <strong>Wie viele Stunden pro Tag bist du am Handy?</strong></p>
                <p>Jetzt haben sie viele Zahlen. Was machen sie damit?</p>
                <p>Mit <strong>Excel</strong> kann man Zahlen ordnen, rechnen und als Diagramm zeigen.</p>`,
            E: `<p>Eine Klasse hat 20 Personen befragt: Alter, Handyzeit, Gamezeit und Social-Media-Nutzung.</p>
                <p>Die Rohdaten sagen noch wenig. Erst durch <strong>Auswerten</strong> wird daraus eine Aussage: Wie lange sind Jugendliche im Schnitt am Handy? Wer gamt am meisten? Gibt es einen Zusammenhang mit dem Alter?</p>
                <p>Dafür ist eine <strong>Tabellenkalkulation</strong> wie Excel das richtige Werkzeug.</p>`,
          },
        },
      ],
    },

    {
      id: "lernen", typ: "lesen", titel: "Tabellen, Zellen und Formeln",
      karten: [
        {
          titel: "Spalten, Zeilen, Zellen",
          text: {
            B: `<p><strong>Spalten</strong> gehen nach unten. Sie haben Buchstaben: A, B, C …</p>
                <p><strong>Zeilen</strong> gehen nach rechts. Sie haben Zahlen: 1, 2, 3 …</p>
                <p>Ein Kästchen heisst <strong>Zelle</strong>. Die Zelle hat einen Namen: zuerst der Buchstabe, dann die Zahl. Beispiel: <code>B3</code>.</p>`,
            E: `<p>Ein Tabellenblatt besteht aus <strong>Spalten</strong> (A, B, C …) und <strong>Zeilen</strong> (1, 2, 3 …). Wo sie sich kreuzen, liegt eine <strong>Zelle</strong> mit einer Adresse wie <code>C4</code>.</p>
                <p>Mehrere Zellen bilden einen <strong>Bereich</strong>: <code>B2:B7</code> heisst «von B2 bis B7».</p>`,
          },
          merke: { B: "Zelle = Buchstabe + Zahl, z. B. B3", E: "Zelladresse = Spalte + Zeile (C4). Bereich = erste Zelle : letzte Zelle (B2:B7)." },
        },
        {
          titel: "Formeln",
          text: {
            B: `<p>Eine Formel beginnt <strong>immer</strong> mit <code>=</code>.</p>
                <p><code>=SUMME(B2:B7)</code> zählt alle Zahlen von B2 bis B7 zusammen.</p>
                <p><code>=MITTELWERT(B2:B7)</code> rechnet den Durchschnitt aus.</p>`,
            E: `<p>Formeln beginnen mit <code>=</code>. Sie rechnen automatisch neu, wenn sich ein Wert ändert.</p>
                <table class="mini left">
                  <tr><td><code>=SUMME(B2:B21)</code></td><td>Summe</td></tr>
                  <tr><td><code>=MITTELWERT(B2:B21)</code></td><td>Durchschnitt</td></tr>
                  <tr><td><code>=MIN(B2:B21)</code> / <code>=MAX(B2:B21)</code></td><td>kleinster / grösster Wert</td></tr>
                  <tr><td><code>=ANZAHL(B2:B21)</code></td><td>Wie viele Zahlen?</td></tr>
                  <tr><td><code>=ZÄHLENWENN(E2:E21;"ja")</code></td><td>Wie oft steht «ja»?</td></tr>
                  <tr><td><code>=WENN(C2&gt;3;"viel";"wenig")</code></td><td>Bedingung prüfen</td></tr>
                </table>
                <p>Tipp: Ziehe eine Formel am kleinen Quadrat unten rechts nach unten. Excel passt die Zelladressen automatisch an.</p>`,
          },
          merke: { B: "Jede Formel beginnt mit =", E: "Formeln beginnen mit =. Argumente werden in Excel (Deutsch) mit ; getrennt." },
        },
        {
          titel: "Diagramme",
          text: {
            B: `<p>Ein Diagramm zeigt Zahlen als Bild. So sieht man schnell, was gross und was klein ist.</p>
                <p>So geht es: Zahlen markieren → <strong>Einfügen</strong> → <strong>Diagramm</strong> → Säulen wählen.</p>`,
            E: `<p>Welches Diagramm passt?</p>
                <ul><li><strong>Säulen/Balken:</strong> Werte vergleichen (Handyzeit pro Person)</li>
                <li><strong>Kreis:</strong> Anteile an einem Ganzen (wie viele nutzen Social Media?)</li>
                <li><strong>Linie:</strong> Entwicklung über die Zeit (Handyzeit pro Wochentag)</li></ul>
                <p>Ein gutes Diagramm hat einen <strong>Titel</strong>, beschriftete <strong>Achsen</strong> und nur so viel wie nötig.</p>`,
          },
        },
      ],
    },

    {
      id: "zellen", typ: "uebung", widget: "zellen", titel: { B: "Zellen finden", E: "Zellen, Bereiche, Formeln" },
      auftrag: { B: "<p>Finde die richtigen Zellen in der Tabelle.</p>", E: "<p>Finde Zellen, markiere Bereiche und wähle die passende Formel.</p>" },
    },

    {
      id: "quiz", typ: "quiz", titel: "Quiz: Excel-Grundlagen",
      fragen: [
        { frage: "Womit beginnt jede Formel in Excel?",
          optionen: { B: ["=", "+", "#"], E: ["=", "+", "#", "("] }, richtig: 0,
          tipp: "Es ist das Zeichen für «ist gleich».", erklaerung: "Jede Formel beginnt mit =." },
        { frage: "Welche Zelle liegt in Spalte C und Zeile 5?",
          optionen: { B: ["C5", "5C", "E3"], E: ["C5", "5C", "E3", "C:5"] }, richtig: 0,
          tipp: "Zuerst der Buchstabe, dann die Zahl.", erklaerung: "Zuerst die Spalte (C), dann die Zeile (5)." },
        { frage: "Welche Formel zählt die Zahlen von B2 bis B10 zusammen?",
          optionen: { B: ["=SUMME(B2:B10)", "=MITTELWERT(B2:B10)", "SUMME B2 B10"], E: ["=SUMME(B2:B10)", "=SUMME(B2;B10)", "=ANZAHL(B2:B10)", "SUMME(B2:B10)"] }, richtig: 0,
          tipp: "Zusammenzählen heisst auch summieren.",
          erklaerung: { B: "SUMME zählt zusammen. Der Doppelpunkt heisst «bis».", E: "Der Doppelpunkt bildet den Bereich. =SUMME(B2;B10) würde nur B2 und B10 addieren." } },
        { frage: "Was berechnet MITTELWERT?",
          optionen: { B: ["Den Durchschnitt", "Die grösste Zahl", "Die Anzahl"], E: ["Den Durchschnitt", "Den Wert in der Mitte der Liste", "Die Summe geteilt durch 2", "Den häufigsten Wert"] }, richtig: 0,
          erklaerung: "Mittelwert = Durchschnitt: Summe geteilt durch die Anzahl Werte." },
        { frage: { B: "Wozu braucht man ein Diagramm?", E: "Du willst zeigen, welcher Anteil der Klasse Social Media nutzt. Welches Diagramm passt am besten?" },
          optionen: { B: ["Um Zahlen als Bild zu zeigen", "Um Text zu schreiben", "Um die Datei zu speichern"], E: ["Kreisdiagramm", "Liniendiagramm", "Punktdiagramm", "Gar keines"] }, richtig: 0,
          erklaerung: { B: "Ein Diagramm macht Zahlen sichtbar.", E: "Anteile an einem Ganzen zeigt man mit einem Kreisdiagramm." } },
        { nur: "E", frage: "Was gibt <code>=WENN(C2&gt;3;\"viel\";\"wenig\")</code> aus, wenn in C2 die Zahl 3 steht?",
          optionen: ["wenig", "viel", "3", "FALSCH"], richtig: 0, erklaerung: "3 ist nicht grösser als 3, also gilt der Sonst-Wert: «wenig»." },
        { nur: "E", frage: "Du ziehst <code>=B2*2</code> von Zeile 2 nach Zeile 3. Was steht dann in Zeile 3?",
          optionen: ["=B3*2", "=B2*2", "=C2*2", "=B3*3"], richtig: 0, erklaerung: "Excel passt relative Bezüge beim Ziehen an: aus B2 wird B3." },
      ],
    },

    {
      id: "auftrag", typ: "auftrag", titel: "Auftrag: Umfrage auswerten",
      text: {
        B: `<p>Du bekommst eine Excel-Datei mit einer Umfrage. Du rechnest damit und machst ein Diagramm.</p>
            <p>Arbeite Schritt für Schritt. Hake jeden Schritt ab.</p>`,
        E: `<p>Werte die Umfrage «Bildschirmzeit» vollständig aus. Am Ende soll man auf einen Blick sehen, wie die Klasse ihre Bildschirmzeit nutzt.</p>`,
      },
      datei: { href: "uebungsdateien/8-3_Umfrage_Bildschirmzeit.xlsx", name: "8-3_Umfrage_Bildschirmzeit.xlsx" },
      schritte: {
        B: [
          "Lade die Datei herunter und öffne sie in Excel.",
          "Klicke in die Zelle <code>C23</code>. Schreibe: <code>=SUMME(C2:C21)</code> und drücke Enter.",
          "Klicke in die Zelle <code>C24</code>. Schreibe: <code>=MITTELWERT(C2:C21)</code> und drücke Enter.",
          "Markiere die Zellen <code>A1</code> bis <code>A21</code>. Halte dann die Taste <kbd>Ctrl</kbd> (Mac: <kbd>cmd</kbd>) gedrückt und markiere <code>C1</code> bis <code>C21</code>.",
          "Klicke auf <strong>Einfügen</strong> → <strong>Säulendiagramm</strong>.",
          "Klicke auf den Titel und schreibe: <strong>Handyzeit pro Tag</strong>.",
          "Speichere die Datei mit deinem Code im Namen, z. B. <code>Umfrage_FUCHS-27.xlsx</code>.",
        ],
        E: [
          "Lade die Datei herunter und öffne sie in Excel.",
          "Berechne in Zeile 23–26 für Alter, Handy und Games jeweils Summe, Mittelwert, Minimum und Maximum.",
          "Zähle mit <code>ZÄHLENWENN</code>, wie viele Personen Social Media nutzen (ja/nein).",
          "Füge in Spalte F eine Spalte «Total Bildschirmzeit» (Handy + Games) ein und ziehe die Formel nach unten.",
          "Füge in Spalte G mit <code>WENN</code> eine Bewertung ein: über 5 Stunden = «hoch», sonst «ok».",
          "Erstelle zwei passende Diagramme (z. B. Säulen für die Handyzeit, Kreis für Social Media). Beide brauchen einen Titel, das Säulendiagramm beschriftete Achsen.",
          "Schreibe in ein Textfeld zwei Sätze: Was fällt dir an den Daten auf?",
          "Speichere die Datei mit deinem Code im Namen, z. B. <code>Umfrage_FUCHS-27.xlsx</code>.",
        ],
      },
      checkliste: {
        B: ["Ich habe die SUMME berechnet.", "Ich habe den MITTELWERT berechnet.", "Ich habe ein Säulendiagramm mit Titel gemacht."],
        E: ["Summe, Mittelwert, Min und Max sind berechnet.", "ZÄHLENWENN für Social Media funktioniert.", "Die Spalten «Total» und «Bewertung» sind ausgefüllt.", "Zwei Diagramme mit Titel und Achsenbeschriftung.", "Zwei Sätze zur Auswertung geschrieben."],
      },
      abgabe: { accept: ".xlsx,.xls,.ods", text: { B: "Lade deine fertige Excel-Datei hier hoch.", E: "Gib deine ausgewertete Excel-Datei hier ab." } },
    },

    {
      id: "lernkontrolle", typ: "lernkontrolle", titel: "Lernkontrolle: Was kann ich?",
      ichKann: [
        { text: { B: "Ich finde eine Zelle wie B3.", E: "Ich kann Zellen und Bereiche benennen und markieren." } },
        { text: { B: "Ich weiss: Eine Formel beginnt mit =.", E: "Ich kann Formeln schreiben und nach unten ziehen." } },
        { text: { B: "Ich kann SUMME und MITTELWERT benutzen.", E: "Ich kann SUMME, MITTELWERT, MIN, MAX und ZÄHLENWENN benutzen." } },
        { text: { B: "Ich kann ein Säulendiagramm machen.", E: "Ich kann ein passendes Diagramm wählen und beschriften." } },
        { nur: "E", text: "Ich kann mit WENN eine Bedingung prüfen." },
      ],
    },
  ],
});
