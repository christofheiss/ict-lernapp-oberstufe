/*
 * Kapitelübersicht 7.–9. Klasse nach dem Lehrplan für die Volksschule Kanton Solothurn,
 * Fachbereich Informatische Bildung (IB), Zyklus 3 (entspricht Medien und Informatik im Lehrplan 21).
 *
 * Kompetenzstufen: Die erste Stufe im Zyklus 3 ist der Grundanspruch (= Niveau B),
 *   z. B. IB.2.2.g. Höhere Stufen (IB.2.2.h, IB.2.2.i) sind erweiterte Ansprüche (= Niveau E).
 *
 * Bereiche:
 *   IB.1.1 Leben in der Mediengesellschaft      IB.2.1 Datenstrukturen
 *   IB.1.2 Medien und Medienbeiträge verstehen  IB.2.2 Algorithmen
 *   IB.1.3 Medien und Medienbeiträge produzieren IB.2.3 Informatiksysteme
 *   IB.1.4 Mit Medien kommunizieren und kooperieren
 *   AW = Anwendungskompetenzen (Word, PowerPoint, Excel, Recherche)
 *
 * Differenzierung: Jedes Kapitel hat dieselben Kompetenzen für alle.
 *   B = Grundansprüche, einfache Sprache, kleine Schritte, Tipps, Vorlesen
 *   E = zusätzlich Vertiefung und Challenges
 *
 * Ausgearbeitete Kapitel liefern ihre "schritte" in einer eigenen Datei
 * (z. B. kapitel-7-2.js). Alle anderen erscheinen als "in Vorbereitung".
 */
window.BEREICHE = {
  "IB.1.1": "Leben in der Mediengesellschaft",
  "IB.1.2": "Medien verstehen",
  "IB.1.3": "Medien produzieren",
  "IB.1.4": "Kommunizieren und kooperieren",
  "IB.2.1": "Datenstrukturen",
  "IB.2.2": "Algorithmen",
  "IB.2.3": "Informatiksysteme",
  "AW": "Anwendungskompetenzen",
};

window.KAPITEL = [
  // ---------- 7. Klasse ----------
  { id: "7-1", stufe: 7, nr: 1, icon: "📱", titel: "Mein digitaler Alltag",
    kurz: "Wie viel Zeit verbringe ich am Handy? Mediennutzung beobachten und mit Word einen Bericht schreiben.",
    bereiche: ["IB.1.1", "AW"] },
  { id: "7-2", stufe: 7, nr: 2, icon: "💡", titel: "Alles ist Code: Bits & Bytes",
    kurz: "Wie speichert ein Computer Zahlen, Bilder und Texte? Nur mit 0 und 1!",
    bereiche: ["IB.2.1"] },
  { id: "7-3", stufe: 7, nr: 3, icon: "🧭", titel: "Schritt für Schritt: Algorithmen",
    kurz: "Anleitungen so genau schreiben, dass sogar ein Roboter sie versteht.",
    bereiche: ["IB.2.2"] },
  { id: "7-4", stufe: 7, nr: 4, icon: "🖥️", titel: "Was steckt im Computer?",
    kurz: "Eingabe, Verarbeitung, Ausgabe: die Teile eines Computers und was sie tun.",
    bereiche: ["IB.2.3"] },
  { id: "7-5", stufe: 7, nr: 5, icon: "🔐", titel: "Sicher unterwegs: Passwörter & Konten",
    kurz: "Starke Passwörter, Phishing erkennen und Konten schützen.",
    bereiche: ["IB.1.4", "IB.2.3"] },
  { id: "7-6", stufe: 7, nr: 6, icon: "🎤", titel: "Präsentieren mit PowerPoint",
    kurz: "Eine kurze Präsentation über ein Hobby gestalten und vortragen.",
    bereiche: ["AW", "IB.1.3"] },

  // ---------- 8. Klasse ----------
  { id: "8-1", stufe: 8, nr: 1, icon: "🌐", titel: "Wie das Internet funktioniert",
    kurz: "Datenpakete, IP-Adressen und Router: der Weg einer Nachricht um die Welt.",
    bereiche: ["IB.2.3"] },
  { id: "8-2", stufe: 8, nr: 2, icon: "🎮", titel: "Spiele programmieren mit Blöcken",
    kurz: "Schleifen, Bedingungen und Variablen in einem eigenen kleinen Spiel.",
    bereiche: ["IB.2.2"] },
  { id: "8-3", stufe: 8, nr: 3, icon: "📊", titel: "Daten auswerten mit Excel",
    kurz: "Eine Umfrage mit Formeln auswerten und die Resultate als Diagramm zeigen.",
    bereiche: ["AW", "IB.2.1"] },
  { id: "8-4", stufe: 8, nr: 4, icon: "📣", titel: "Werbung, Influencer & der Feed",
    kurz: "Warum sehe ich genau diese Videos? Werbung und Empfehlungs-Algorithmen durchschauen.",
    bereiche: ["IB.1.2", "IB.1.1"] },
  { id: "8-5", stufe: 8, nr: 5, icon: "🗝️", titel: "Geheime Botschaften: Verschlüsselung",
    kurz: "Von der Caesar-Verschiebung bis zum Schloss-Symbol im Browser.",
    bereiche: ["IB.2.1", "IB.2.3"] },
  { id: "8-6", stufe: 8, nr: 6, icon: "🎬", titel: "Eigener Podcast oder Kurzfilm",
    kurz: "Planen, aufnehmen, schneiden: ein eigener Medienbeitrag mit Rechten am Bild und Ton.",
    bereiche: ["IB.1.3", "IB.1.4"] },

  // ---------- 9. Klasse ----------
  { id: "9-1", stufe: 9, nr: 1, icon: "🐍", titel: "Programmieren mit Python",
    kurz: "Ausgaben, Variablen, Bedingungen und Schleifen: richtiger Code direkt in der App.",
    bereiche: ["IB.2.2"] },
  { id: "9-2", stufe: 9, nr: 2, icon: "🤖", titel: "Künstliche Intelligenz verstehen",
    kurz: "Wie lernt eine Maschine? Chancen, Grenzen und Fehler von KI.",
    bereiche: ["IB.2.2", "IB.1.2"] },
  { id: "9-3", stufe: 9, nr: 3, icon: "🕵️", titel: "Fake News & Deepfakes",
    kurz: "Quellen prüfen, Bilder hinterfragen, Falschmeldungen erkennen.",
    bereiche: ["IB.1.2", "IB.1.1"] },
  { id: "9-4", stufe: 9, nr: 4, icon: "⚖️", titel: "Meine Daten, meine Rechte",
    kurz: "Datenschutz, Recht am eigenen Bild und Urheberrecht im Alltag.",
    bereiche: ["IB.1.1", "IB.1.4"] },
  { id: "9-5", stufe: 9, nr: 5, icon: "📄", titel: "Bewerbungsdossier mit Word",
    kurz: "Lebenslauf und Bewerbungsbrief sauber gestalten: Vorlagen, Tabellen, Formatvorlagen.",
    bereiche: ["AW"] },
  { id: "9-6", stufe: 9, nr: 6, icon: "🚀", titel: "Abschlussprojekt",
    kurz: "Ein eigenes digitales Projekt planen, umsetzen und präsentieren.",
    bereiche: ["IB.1.3", "AW"] },
];

window.kapitelById = (id) => window.KAPITEL.find((k) => k.id === id);
