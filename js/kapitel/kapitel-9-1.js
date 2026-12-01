/*
 * Kapitel 9.1 – Programmieren mit Python
 * Lehrplan SO, Informatische Bildung: IB.2.2 Algorithmen (Programme mit Variablen, Verzweigungen, Schleifen schreiben und testen)
 *
 * B: Lückentexte und kleine Änderungen an fertigem Code, sehr kleinschrittig.
 * E: Eigene Programme mit Variablen, Bedingungen und Schleifen.
 */
(function () {
  const zeilen = (out) => out.split("\n").map((z) => z.trim()).filter((z) => z !== "");

  Object.assign(kapitelById("9-1"), {
    kompetenzen: [
      // B = Grundanspruch Zyklus 3 (IB.2.2.g) mit Vorstufen e/d; E = erweiterte Ansprüche (IB.2.2.h)
      { code: { B: "IB.2.2.e", E: "IB.2.2.g" }, text: {
        B: "Ich weiss: Ein Programm ist eine Liste von Befehlen. Ich kann mit print() etwas ausgeben.",
        E: "Ich kann Programme mit Schleifen und Verzweigungen (if/else) schreiben und testen.",
      } },
      { code: "IB.2.2.g", text: {
        B: "Ich kann fertige Programme mit Schleifen und if ergänzen und testen.",
        E: "Ich kann eigene Lösungswege als lauffähiges Programm formulieren.",
      } },
      { code: { B: "IB.2.2.d", E: "IB.2.2.h" }, text: {
        B: "Ich kann ein kurzes Programm lesen und sagen, was es macht.",
        E: "Ich kann Programme mit Variablen schreiben und Fehler im Code finden.",
      } },
    ],

    schritte: [
      {
        id: "einstieg", typ: "lesen", titel: "Einstieg: Was ist Programmieren?",
        karten: [
          {
            titel: "Dem Computer sagen, was er tun soll",
            text: {
              B: `<p>Ein <strong>Programm</strong> ist eine Liste mit Befehlen für den Computer.</p>
                  <p>Der Computer macht <strong>genau</strong> das, was im Programm steht. Nicht mehr und nicht weniger.</p>
                  <p><strong>Python</strong> ist eine Programmiersprache. Viele Profis benutzen sie, zum Beispiel für Apps, Webseiten und künstliche Intelligenz.</p>`,
              E: `<p>Ein Programm ist ein <strong>Algorithmus</strong>, geschrieben in einer Sprache, die der Computer ausführen kann. Python ist eine der beliebtesten Programmiersprachen: Sie wird für Webseiten, Datenanalyse, Spiele und KI eingesetzt.</p>
                  <p>Im Gegensatz zur Blockprogrammierung schreibst du den Code selbst. Dafür musst du genau sein: Ein fehlendes Zeichen führt zu einem Fehler.</p>`,
            },
          },
        ],
      },

      {
        id: "lernen", typ: "lesen", titel: "Die wichtigsten Befehle",
        karten: [
          {
            titel: "Ausgabe mit print()",
            text: {
              B: `<p><code>print("Hallo")</code> schreibt <strong>Hallo</strong> auf den Bildschirm.</p>
                  <p>Text steht immer in <strong>Anführungszeichen</strong> " ".</p>
                  <p>Zahlen brauchen keine Anführungszeichen: <code>print(3 + 4)</code> schreibt <strong>7</strong>.</p>`,
              E: `<p><code>print()</code> gibt etwas aus. Text (ein <em>String</em>) steht in Anführungszeichen, Zahlen nicht. Mit Komma kannst du mehreres ausgeben:</p>
                  <pre class="code-ex">print("Ergebnis:", 3 * 4)   # Ergebnis: 12</pre>
                  <p>Rechenzeichen: <code>+ - * /</code>, ganzzahlige Division <code>//</code>, Rest <code>%</code>, Potenz <code>**</code>.</p>`,
            },
            merke: { B: "Text in Anführungszeichen: print(\"Hallo\")", E: "Strings stehen in Anführungszeichen, Zahlen nicht." },
          },
          {
            titel: "Variablen",
            text: {
              B: `<p>Eine <strong>Variable</strong> ist wie eine Box mit einem Namen. Du legst etwas hinein.</p>
                  <pre class="code-ex">name = "Mia"\nprint(name)</pre>
                  <p>Der Computer schreibt: <strong>Mia</strong></p>`,
              E: `<p>Eine Variable speichert einen Wert unter einem Namen. Mit <code>=</code> weist du einen Wert zu.</p>
                  <pre class="code-ex">alter = 14\nalter = alter + 1\nprint(f"Nächstes Jahr bin ich {alter}.")</pre>
                  <p>Mit einem <strong>f-String</strong> (f vor den Anführungszeichen) setzt du Variablen in geschweiften Klammern direkt in einen Text ein.</p>`,
            },
          },
          {
            titel: "Schleifen: Wiederholen",
            text: {
              B: `<p>Eine <strong>Schleife</strong> wiederholt Befehle.</p>
                  <pre class="code-ex">for i in range(3):\n    print("Hallo")</pre>
                  <p>Das schreibt 3-mal <strong>Hallo</strong>.</p>
                  <p>Wichtig: Die Zeile in der Schleife beginnt mit 4 Leerzeichen.</p>`,
              E: `<p><code>for i in range(n):</code> wiederholt den eingerückten Block n-mal. <code>i</code> zählt dabei von 0 bis n−1. Mit <code>range(1, 11)</code> zählt i von 1 bis 10.</p>
                  <pre class="code-ex">for i in range(1, 4):\n    print(i, "x 5 =", i * 5)</pre>`,
            },
            merke: { B: "Eingerückt (4 Leerzeichen) = gehört zur Schleife.", E: "Einrückung (4 Leerzeichen) bestimmt, was zur Schleife gehört." },
          },
          {
            titel: { B: "Wenn … dann … sonst", E: "Verzweigungen: if / else" },
            text: {
              B: `<p>Mit <code>if</code> kann das Programm <strong>entscheiden</strong>.</p>
                  <pre class="code-ex">temperatur = 30\nif temperatur > 25:\n    print("Es ist heiss!")\nelse:\n    print("Nimm eine Jacke mit.")</pre>
                  <p><strong>Wenn</strong> die Temperatur grösser als 25 ist, <strong>dann</strong> schreibt es «Es ist heiss!».</p>
                  <p><strong>Sonst</strong> (else) schreibt es «Nimm eine Jacke mit.».</p>`,
              E: `<p>Mit <code>if</code> prüft das Programm eine Bedingung:</p>
                  <pre class="code-ex">note = 4.5\nif note >= 4:\n    print("genügend")\nelse:\n    print("ungenügend")</pre>
                  <p>Vergleiche: <code>==</code> gleich, <code>!=</code> ungleich, <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code>, <code>&gt;=</code>. Achtung: <code>=</code> weist zu, <code>==</code> vergleicht!</p>`,
            },
            merke: { B: "if = wenn, else = sonst. Nach if und else kommt ein Doppelpunkt :", E: "= weist zu, == vergleicht." },
          },
        ],
      },

      {
        id: "python", typ: "python", titel: { B: "Python ausprobieren", E: "Python-Aufgaben" },
        intro: {
          B: `<p>Ändere den Code. Ersetze die Lücken <code>___</code>. Klicke dann auf <strong>▶ Ausführen</strong> und danach auf <strong>✓ Prüfen</strong>.</p>`,
          E: `<p>Löse die Aufgaben. Mit <strong>▶ Ausführen</strong> testest du deinen Code, mit <strong>✓ Prüfen</strong> wird er kontrolliert.</p>`,
        },
        aufgaben: [
          // ---------- B ----------
          { id: "b1", nur: "B", titel: "Hallo!",
            text: `<p>Ersetze <code>___</code> durch deinen Lieblingsnamen. Lass die Anführungszeichen stehen.</p>`,
            start: `print("Hallo ___")`,
            tipp: `Zum Beispiel: <code>print("Hallo Welt")</code>`,
            pruefe: (out) => /^Hallo \S+/.test(out) || "Die Ausgabe soll mit «Hallo» und einem Wort beginnen." },
          { id: "b2", nur: "B", titel: "Rechnen",
            text: `<p>Der Computer kann rechnen. Ändere die Rechnung so, dass er <strong>12 mal 5</strong> rechnet.</p><p>Mal heisst in Python <code>*</code>.</p>`,
            start: `print(3 + 4)`,
            tipp: `Schreibe <code>print(12 * 5)</code>`,
            pruefe: (out, code) => (out === "60" && /12\s*\*\s*5|5\s*\*\s*12/.test(code)) || "Der Computer soll 12 * 5 rechnen. Das Resultat ist 60." },
          { id: "b3", nur: "B", titel: "Eine Box für deinen Namen",
            text: `<p>Lege deinen Namen in die Variable <code>name</code>. Ersetze <code>___</code>.</p>`,
            start: `name = "___"\nprint("Ich heisse", name)`,
            tipp: `Zum Beispiel: <code>name = "Luca"</code>`,
            pruefe: (out) => /^Ich heisse \S+/.test(out) || "Schreibe einen Namen zwischen die Anführungszeichen." },
          { id: "b4", nur: "B", titel: "Wiederholen",
            text: `<p>Die Schleife schreibt den Satz 3-mal. Ändere den Code so, dass der Satz <strong>5-mal</strong> kommt.</p>`,
            start: `for i in range(3):\n    print("Python ist cool!")`,
            tipp: `Ändere nur die Zahl 3 in die Zahl 5.`,
            pruefe: (out) => { const z = zeilen(out); return (z.length === 5 && z.every((x) => x === "Python ist cool!")) || `Der Satz kommt ${z.length}-mal. Er soll 5-mal kommen.`; } },
          { id: "b5", nur: "B", titel: "Zählen",
            text: `<p>Dieses Programm zählt. Klicke zuerst auf <strong>▶ Ausführen</strong> und schau, was passiert.</p><p>Ändere es dann so, dass es von <strong>1 bis 10</strong> zählt.</p>`,
            start: `for zahl in range(1, 4):\n    print(zahl)`,
            tipp: `range(1, 4) zählt 1, 2, 3. Es hört <strong>vor</strong> der 4 auf. Für 1 bis 10 brauchst du range(1, 11).`,
            pruefe: (out) => zeilen(out).join(",") === "1,2,3,4,5,6,7,8,9,10" || "Es sollen die Zahlen 1 bis 10 untereinander stehen." },
          { id: "b6", nur: "B", titel: "Wenn … dann",
            text: `<p>Das Programm entscheidet: Ist es heiss oder kalt?</p>
                   <p>1. Ersetze <code>___</code> durch einen Satz, z. B. <code>Es ist heiss!</code></p>
                   <p>2. Klicke auf <strong>▶ Ausführen</strong>. Ändere dann die 30 in eine 10 und führe es nochmals aus. Was passiert?</p>`,
            start: `temperatur = 30\nif temperatur > 25:\n    print("___")\nelse:\n    print("Nimm eine Jacke mit.")`,
            tipp: `Schreibe deinen Satz zwischen die Anführungszeichen: <code>print("Es ist heiss!")</code>`,
            pruefe: (out, code) => (/\bif\b/.test(code) && /\belse\b/.test(code) && out.trim() !== "") || "Lass if und else im Programm stehen.",
            // Getestet wird auch der Sonst-Fall
            varianten: [{ name: "temperatur = 10", code: (c) => c.replace(/^temperatur\s*=\s*-?[\d.]+/m, "temperatur = 10"), erwartet: "Nimm eine Jacke mit." }] },

          // ---------- E ----------
          { id: "e1", nur: "E", titel: "Steckbrief mit Variablen",
            text: `<p>Ergänze das Programm so, dass es genau diese zwei Zeilen ausgibt (die Werte kommen aus den Variablen):</p>
                   <pre class="code-ex">Ich heisse Sam und bin 14 Jahre alt.\nIn 5 Jahren bin ich 19.</pre>
                   <p>Benutze die Variablen und rechne <code>alter + 5</code> im Code aus.</p>`,
            start: `name = "Sam"\nalter = 14\n\n# Dein Code:\n`,
            tipp: `<code>print(f"Ich heisse {name} und bin {alter} Jahre alt.")</code>`,
            pruefe: (out, code) => {
              if (!/alter\s*\+\s*5/.test(code)) return "Rechne das Alter in 5 Jahren mit alter + 5 aus.";
              return zeilen(out).join("\n") === "Ich heisse Sam und bin 14 Jahre alt.\nIn 5 Jahren bin ich 19." || "Die Ausgabe stimmt noch nicht genau (Leerzeichen und Punkt beachten).";
            } },
          { id: "e2", nur: "E", titel: "Kiosk-Rechner",
            text: `<p>Am Kiosk kostet ein Gipfeli <code>preis = 1.8</code> Franken. Du kaufst <code>anzahl = 4</code>. Gib das Total so aus:</p>
                   <pre class="code-ex">Total: 7.2 CHF</pre>`,
            start: `preis = 1.8\nanzahl = 4\n\n# Berechne das Total und gib es aus\n`,
            pruefe: (out, code) => {
              if (!/preis/.test(code) || !/anzahl/.test(code) || !/\*/.test(code)) return "Berechne das Total mit den Variablen preis und anzahl.";
              return out.trim() === "Total: 7.2 CHF" || "Die Ausgabe soll genau «Total: 7.2 CHF» sein. Tipp: round(total, 2).";
            } },
          { id: "e3", nur: "E", titel: "Genügend oder nicht?",
            text: `<p>Schreibe ein Programm, das für die Note in der Variable <code>note</code> «genügend» ausgibt, wenn sie mindestens 4 ist, sonst «ungenügend».</p>
                   <p>Das Programm wird mit verschiedenen Noten getestet.</p>`,
            start: `note = 3.5\n\n# if / else\n`,
            pruefe: (out, code) => (/\bif\b/.test(code) && /\belse\b/.test(code)) || "Benutze if und else.",
            // Der Code wird zusätzlich mit anderen Noten ausgeführt
            varianten: [3.5, 4, 3.9, 6].map((n) => ({
              name: `note = ${n}`,
              code: (c) => c.replace(/^note\s*=\s*[\d.]+/m, `note = ${n}`),
              erwartet: n >= 4 ? "genügend" : "ungenügend",
            })) },
          { id: "e4", nur: "E", titel: "Einmaleins",
            text: `<p>Gib mit einer <code>for</code>-Schleife das 7er-Einmaleins aus, genau so:</p>
                   <pre class="code-ex">1 x 7 = 7\n2 x 7 = 14\n...\n10 x 7 = 70</pre>`,
            start: `# Dein Code:\n`,
            pruefe: (out, code) => {
              if (!/\bfor\b/.test(code)) return "Benutze eine for-Schleife.";
              const soll = Array.from({ length: 10 }, (_, i) => `${i + 1} x 7 = ${(i + 1) * 7}`).join("\n");
              return zeilen(out).join("\n") === soll || "Die Ausgabe stimmt nicht. Erste Zeile: «1 x 7 = 7», letzte: «10 x 7 = 70».";
            } },
          { id: "e5", nur: "E", titel: "Challenge: Fehler finden",
            text: `<p>Dieses Programm soll die Zahlen von 1 bis 100 zusammenzählen und <strong>5050</strong> ausgeben. Es hat aber <strong>vier Fehler</strong>. Finde und korrigiere sie.</p>`,
            start: `summe = 0\nfor i in range(1, 100)\nsumme = summe + i\nprint("Summe:" summe)`,
            tipp: `Achte auf: den Doppelpunkt, die Einrückung, die Grenze von range() und das Komma in print().`,
            pruefe: (out) => out.trim() === "Summe: 5050" || "Die Ausgabe soll «Summe: 5050» sein." },
          { id: "e6", nur: "E", titel: "Dein eigenes Programm",
            text: `<p>Hier schreibst du dein eigenes Programm für den Auftrag (nächster Schritt). Es braucht mindestens eine <strong>Variable</strong>, eine <strong>for-Schleife</strong> und ein <strong>if</strong>.</p>`,
            start: `# Mein Programm: ...\n`,
            tipp: `Idee Countdown: <code>for i in range(10, 0, -1):</code> zählt rückwärts von 10 bis 1.`,
            pruefe: (out, code) => {
              if (!/^\s*\w+\s*=[^=]/m.test(code)) return "Dein Programm braucht eine Variable.";
              if (!/\bfor\b/.test(code)) return "Dein Programm braucht eine for-Schleife.";
              if (!/\bif\b/.test(code)) return "Dein Programm braucht ein if.";
              return out.trim() !== "" || "Dein Programm soll etwas ausgeben.";
            } },
        ],
      },

      {
        id: "quiz", typ: "quiz", titel: "Quiz: Python",
        fragen: [
          { frage: "Was macht <code>print(\"Hallo\")</code>?",
            optionen: { B: ["Es schreibt Hallo auf den Bildschirm", "Es druckt ein Blatt aus", "Es löscht Hallo"], E: ["Es gibt Hallo aus", "Es druckt auf dem Drucker", "Es speichert Hallo in einer Variable", "Nichts, es fehlt ein Semikolon"] },
            richtig: 0, tipp: "print heisst «zeigen» auf dem Bildschirm.", erklaerung: "print() gibt Text auf dem Bildschirm aus." },
          { frage: "Was gibt <code>print(2 * 3)</code> aus?",
            optionen: { B: ["6", "23", "2 * 3"], E: ["6", "23", "2 * 3", "5"] }, richtig: 0,
            tipp: "* heisst mal.", erklaerung: "2 mal 3 = 6. Ohne Anführungszeichen wird gerechnet." },
          { frage: "Was gibt <code>print(\"2 * 3\")</code> aus?",
            optionen: { B: ["2 * 3", "6", "Fehler"], E: ["2 * 3", "6", "Fehler", "\"6\""] }, richtig: 0,
            tipp: "Achtung: Diesmal sind Anführungszeichen da.", erklaerung: "In Anführungszeichen ist es Text. Text wird nicht gerechnet." },
          { frage: "Wie oft schreibt dieses Programm «Hi»?<pre class=\"code-ex\">for i in range(4):\n    print(\"Hi\")</pre>",
            optionen: { B: ["4-mal", "1-mal", "3-mal"], E: ["4-mal", "3-mal", "5-mal", "1-mal"] }, richtig: 0,
            tipp: "Schau auf die Zahl in range().", erklaerung: "range(4) wiederholt 4-mal (i = 0, 1, 2, 3)." },
          { frage: "Was ist eine Variable?",
            optionen: { B: ["Eine Box mit Namen, in der ein Wert ist", "Ein Fehler im Programm", "Ein Teil vom Computer"], E: ["Ein Name für einen gespeicherten Wert", "Ein Befehl, der etwas ausgibt", "Eine Schleife", "Eine Fehlermeldung"] },
            richtig: 0, erklaerung: "Eine Variable speichert einen Wert unter einem Namen." },
          { nur: "E", frage: "Was ist der Unterschied zwischen <code>=</code> und <code>==</code>?",
            optionen: ["= weist einen Wert zu, == vergleicht", "Es gibt keinen Unterschied", "= vergleicht, == weist zu", "== ist für Zahlen, = für Text"], richtig: 0,
            erklaerung: "x = 5 speichert 5 in x. x == 5 prüft, ob x gleich 5 ist." },
          { nur: "E", frage: "Welche Zahlen erzeugt <code>range(2, 6)</code>?",
            optionen: ["2, 3, 4, 5", "2, 3, 4, 5, 6", "2, 6", "0, 1, 2, 3, 4, 5"], richtig: 0,
            erklaerung: "range(start, stopp) hört vor dem Stopp-Wert auf." },
          { nur: "E", frage: "Was passiert, wenn die Zeile nach <code>if</code> nicht eingerückt ist?",
            optionen: ["Python meldet einen IndentationError", "Die Zeile wird immer ausgeführt", "Die Zeile wird nie ausgeführt", "Nichts, Einrückung ist egal"], richtig: 0,
            erklaerung: "In Python bestimmt die Einrückung, was zum if gehört. Fehlt sie, gibt es einen Fehler." },
        ],
      },

      {
        id: "auftrag", typ: "auftrag", titel: { B: "Auftrag: Code erklären", E: "Auftrag: Eigenes Programm" },
        text: {
          B: `<p>Arbeite mit einer Partnerin oder einem Partner.</p>
              <p>Zeige deinem Partner eine Aufgabe, die du gelöst hast. Erkläre: Was macht jede Zeile?</p>
              <p>Dann tauscht ihr.</p>`,
          E: `<p>Schreibe ein eigenes kleines Programm. Es muss mindestens eine <strong>Variable</strong>, eine <strong>Schleife</strong> und ein <strong>if</strong> enthalten.</p>
              <p>Ideen: ein Countdown für einen Raketenstart, eine Notentabelle, ein Sparplan («Wie lange spare ich für ein neues Handy?»).</p>
              <p>Schreibe dein Programm in der Aufgabe «Dein eigenes Programm» auf der Python-Seite. Kopiere es danach in eine Textdatei (<code>.py</code> oder <code>.txt</code>) und gib sie hier ab.</p>`,
        },
        checkliste: {
          B: ["Ich habe meinem Partner eine Aufgabe erklärt.", "Mein Partner hat mir eine Aufgabe erklärt.", "Ich weiss, was print() macht."],
          E: ["Mein Programm hat eine Variable.", "Mein Programm hat eine Schleife.", "Mein Programm hat ein if.", "Ich habe das Programm getestet und es läuft ohne Fehler."],
        },
        // Nur E gibt eine Datei ab
        abgabe: { nur: "E", accept: ".py,.txt", text: "Gib deine Programmdatei hier ab." },
      },

      {
        id: "lernkontrolle", typ: "lernkontrolle", titel: "Lernkontrolle: Was kann ich?",
        ichKann: [
          { text: { B: "Ich kann mit print() etwas ausgeben.", E: "Ich kann Ausgaben mit print() und f-Strings machen." } },
          { text: { B: "Ich weiss, dass Text in Anführungszeichen steht.", E: "Ich kann Variablen benutzen und mit ihnen rechnen." } },
          { text: { B: "Ich kann eine Zahl in einer Schleife ändern.", E: "Ich kann for-Schleifen mit range() schreiben." } },
          { nur: "E", text: "Ich kann if/else für Entscheidungen benutzen." },
          { nur: "E", text: "Ich kann Fehlermeldungen lesen und Fehler im Code finden." },
        ],
      },
    ],
  });
})();
