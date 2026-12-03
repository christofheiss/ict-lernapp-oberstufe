# ICT-Lernapp Oberstufe

Lern-App für **Informatische Bildung** im Zyklus 3 (7.–9. Klasse) nach dem **Lehrplan für die Volksschule Kanton Solothurn** (entspricht «Medien und Informatik» im Lehrplan 21).

**Online:** <https://christofheiss.github.io/ict-lernapp-oberstufe/> (SuS) · <https://christofheiss.github.io/ict-lernapp-oberstufe/lehrer.html> (Lehrperson)
Der Aufbau orientiert sich an *Connected*, aber mit eigenen Themen: pro Klasse ein Band mit sechs Kapiteln.
Jedes Kapitel baut gezielt Kompetenzen aus IB.1 (Medien), IB.2 (Informatik) und den Anwendungskompetenzen auf.

## Differenzierung: Niveau B und E

Alle SuS arbeiten an denselben Kapiteln und Kompetenzen, aber auf zwei Wegen:

| | **Niveau B** (Grundansprüche) | **Niveau E** (erweitert) |
|---|---|---|
| Sprache | sehr einfach, kurze Sätze | fachsprachlich |
| Hilfe | 🔊 Vorlesen, 💡 Tipps bei jeder Quizfrage, sofortige Rückmeldung | Tipps nur bei Bedarf |
| Quiz | 3 Antwortmöglichkeiten | 4 Antwortmöglichkeiten + Zusatzfragen |
| Übungen | kleinere Zahlen und Bilder, Rechenweg sichtbar | grösser, plus Umkehraufgaben |
| Programmieren | Lückentexte und kleine Änderungen an fertigem Code | eigene Programme, Fehlersuche |
| Inhalte | Kerninhalte | zusätzliche Vertiefungskarten und -schritte |

Das Niveau wird von der Lehrperson pro Klasse festgelegt und kann **pro SuS** übersteuert werden.

## Aufbau eines Kapitels

1. **Einstieg**: Alltagsbezug, Frage zum Nachdenken
2. **Lernteil**: Erklärkarten mit «Merke»-Kasten
3. **Üben**: interaktive Übungen in der App
4. **Quiz**: mit Erklärung zu jeder Antwort, Fehler wiederholen
5. **Auftrag**: Arbeit ausserhalb der App (Partnerarbeit, Word/Excel/PowerPoint) mit Checkliste und Abgabe
6. **Lernkontrolle**: «Ich kann …»-Selbsteinschätzung

### Für die Lehrperson: «Themen & Unterricht»

In `lehrer.html` gibt es zu jedem ausgearbeiteten Kapitel einen Lehrpersonen-Kommentar:

- **Überblick**: Ziel, Kompetenzen B und E nebeneinander, Schritte in der App
- **Hintergrundwissen**: Sachinformation zum Thema
- **Unterrichtsplanung**: Ablauf in Lektionen à 45 Minuten
- **Didaktik & Differenzierung**: typische Fehlvorstellungen, Hinweise für B und E, Tipps
- **Lösungen**: Quiz (automatisch aus den Kapiteldaten), Übungen, Musterlösungen Python, Excel-Resultate, Bewertungshilfen
- **Präsentieren**: Folien für den Beamer im Vollbild, mit interaktiven Übungen, Notizen und Umschalten B/E

Jeder Reiter lässt sich drucken.

**Die Lehrpersonen-Inhalte (inkl. Lösungen) sind nicht im öffentlichen Repository.** Sie liegen in der Datenbank-Tabelle
`lehrer_inhalte`, die nur angemeldete Lehrpersonen lesen können. Die bearbeitbaren Quellen liegen lokal im Ordner
`privat/kapitel/lehrer-X-Y.js` (per `.gitignore` ausgeschlossen, auf OneDrive gesichert). Nach einer Änderung:

```bash
node tools/lehrer-inhalte-export.cjs
```

Das Skript erzeugt `privat/lehrer-inhalte.sql` (im Supabase SQL Editor ausführen) und `privat/lehrer-inhalte.js` (für den Demo-Modus lokal).

## Kapitelübersicht

| | 7. Klasse | 8. Klasse | 9. Klasse |
|---|---|---|---|
| 1 | Mein digitaler Alltag | Wie das Internet funktioniert | **Programmieren mit Python** ✅ |
| 2 | **Alles ist Code: Bits & Bytes** ✅ | Spiele programmieren mit Blöcken | Künstliche Intelligenz verstehen |
| 3 | Schritt für Schritt: Algorithmen | **Daten auswerten mit Excel** ✅ | Fake News & Deepfakes |
| 4 | Was steckt im Computer? | Werbung, Influencer & der Feed | Meine Daten, meine Rechte |
| 5 | Sicher unterwegs: Passwörter & Konten | Geheime Botschaften: Verschlüsselung | Bewerbungsdossier mit Word |
| 6 | Präsentieren mit PowerPoint | Eigener Podcast oder Kurzfilm | Abschlussprojekt |

✅ = ausgearbeitet. Die anderen Kapitel erscheinen in der App als «In Vorbereitung».

## Datenschutz

- SuS melden sich mit **Klassencode + Pseudonym-Code** an (z. B. `7K4PX` + `FUCHS-27`). Es werden **keine Namen** gespeichert.
- Die Zuordnung Code → Name steht nur auf der ausgedruckten Codeliste der Lehrperson.
- Es gibt keine Tracker und keine Werbung. Externe Inhalte werden nur geladen, wenn sie gebraucht werden: Python (Pyodide von cdn.jsdelivr.net) im Kapitel 9.1 und im Server-Modus die Supabase-Bibliothek auf der Lehrpersonen-Seite.

## Betrieb

Die App erkennt den Modus selbst an `js/config.js`:

### Demo-Modus (`SUPABASE_URL` leer)

Ohne Server speichert die App alles **im Browser des Geräts**. Das eignet sich zum Ausprobieren und für feste Geräte pro SuS.
Die Lehrpersonen-Übersicht (`lehrer.html`, mit PIN) sieht nur, was im selben Browser passiert ist.

### Schulbetrieb mit Server (`SUPABASE_URL` eingetragen)

SuS arbeiten auf beliebigen Geräten und melden sich mit Klassencode und Pseudonym an.
Die Lehrperson meldet sich mit E-Mail und Passwort an und sieht Fortschritt und Abgaben aller ihrer Klassen.
Daten liegen in einem Supabase-Projekt (Gratis-Stufe, Serverstandort Schweiz/EU).

➡️ **Anleitung:** [server/EINRICHTEN.md](server/EINRICHTEN.md)

Die Zugriffsregeln der Datenbank werden mit automatischen Tests geprüft:

```bash
cd server/tests && npm install && npm test
```

## Lokal starten

Die App ist eine statische Webseite ohne Build-Schritt:

```bash
python3 -m http.server 8000
```

Dann <http://localhost:8000> (SuS) bzw. <http://localhost:8000/lehrer.html> (Lehrperson) öffnen.
Zum Ausprobieren gibt es beim Login die Knöpfe «Demo Niveau B» und «Demo Niveau E».

## Neues Kapitel hinzufügen

1. In `js/kapitel/uebersicht.js` ist das Kapitel bereits eingetragen (Titel, Bereiche).
2. Neue Datei `js/kapitel/kapitel-X-Y.js` nach dem Muster von `kapitel-7-2.js` anlegen:
   - Texte als `{ B: "...", E: "..." }` schreiben, wenn sie sich je nach Niveau unterscheiden.
   - `nur: "E"` bzw. `nur: "B"` an Karten, Fragen, Schritten oder Aufgaben blendet sie für das andere Niveau aus.
3. Die Datei in `index.html` und `lehrer.html` einbinden.

Schritt-Typen: `lesen`, `uebung` (Widgets in `js/uebungen.js`), `quiz`, `auftrag`, `python`, `lernkontrolle`.

## Dateien

```
index.html               SuS-Ansicht
lehrer.html              Lehrpersonen-Übersicht
css/style.css            Gestaltung (Farben und Schriften oben als Variablen)
fonts/                   Schriften Aleo und Source Sans 3 (lokal, SIL Open Font License)
js/tiere.js              Tier-Avatar zu jedem Pseudonym-Code (eigene SVG-Zeichnungen)
js/grafik.js             Icons und Titelbilder der Kapitel (eigene SVG-Zeichnungen)
js/config.js             Einstellungen (Server-Adresse und Schlüssel)
js/store.js              Datenschicht Demo-Modus (Browser-Speicher)
js/store-server.js       Datenschicht Server-Modus (Supabase)
js/app.js                SuS-Ansicht: Login, Bände, Kapitel, Schritte
js/lehrer.js             Klassen, Codes, Niveau, Fortschritt, Abgaben
js/lehrer-kapitel.js     Lehrpersonen-Kommentar
js/praesentation.js      Präsentationsmodus (Folien, «Wer ist dran?», Timer)
js/uebungen.js           Interaktive Übungen
js/python.js             Python im Browser (Pyodide)
js/kapitel/              Kapitelübersicht und Kapitelinhalte (kapitel-X-Y.js)
privat/                  NICHT im Repo: Lehrpersonen-Inhalte und Lösungen (Quelle für die Datenbank)
uebungsdateien/          Dateien zum Herunterladen (z. B. Excel)
tools/                   Übungsdateien erzeugen, Lehrpersonen-Inhalte exportieren
server/schema.sql        Datenbank, Zugriffsregeln und Funktionen (Supabase)
server/EINRICHTEN.md     Schritt-für-Schritt-Anleitung für den Server
server/tests/            Sicherheitstests für die Datenbank
```

## Gestaltung ändern

- Farben stehen als Variablen oben in `css/style.css`. Jeder Band hat eine eigene Farbe (`.band-7`, `.band-8`, `.band-9`).
- Das Titelbild eines Kapitels ist eine kleine Zeichnung in `js/grafik.js` unter `MOTIVE`.
- Nach Änderungen an CSS oder JS die Versionsnummer `?v=4` in `index.html` und `lehrer.html` erhöhen, damit die Browser die neuen Dateien laden.
