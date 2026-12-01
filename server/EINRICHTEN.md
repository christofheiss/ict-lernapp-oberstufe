# Server einrichten (Supabase)

Mit dem Server arbeiten die SuS auf ihren eigenen Geräten, und du siehst Fortschritt und Abgaben zentral in `lehrer.html`.
Die Einrichtung dauert etwa 15 Minuten. Schritte 1–6 machst du selbst, weil es dein Konto ist. Danach übernimmt Claude den Rest.

## 1. Konto und Projekt anlegen

1. Auf [supabase.com](https://supabase.com) ein Gratis-Konto erstellen.
2. **New project** wählen:
   - **Name:** `ict-lernapp`
   - **Database Password:** ein langes Passwort, im Passwort-Manager speichern. Du brauchst es im Alltag nicht.
   - **Region:** **Zürich** (Central EU, Zurich), falls angeboten, sonst **Frankfurt** (Central EU). Wichtig wegen Datenschutz: Die Daten müssen in Europa liegen.
3. Warten, bis das Projekt bereit ist (1–2 Minuten).

## 2. Datenbank anlegen

1. Links **SQL Editor** → **New query**.
2. Den ganzen Inhalt von [`schema.sql`](schema.sql) hineinkopieren und auf **Run** klicken.
3. Es sollte «Success. No rows returned» erscheinen. Das Skript darfst du bei späteren Updates einfach nochmals ausführen.

## 3. Registrierung sperren

Nur du sollst ein Lehrpersonen-Konto haben, niemand soll sich selbst registrieren können.

- **Authentication** → **Sign In / Providers** → bei **Email**: «**Allow new users to sign up**» **ausschalten** → Speichern.

## 4. Dein Lehrpersonen-Konto erstellen

- **Authentication** → **Users** → **Add user** → **Create new user**
  - deine Schul-E-Mail und ein sicheres Passwort
  - «**Auto Confirm User**» anhaken

Mit diesem Konto meldest du dich später in `lehrer.html` an. Weitere Lehrpersonen legst du gleich an. Jede sieht nur ihre eigenen Klassen.

## 5. Adresse für «Passwort vergessen»

Sobald die App online ist (siehe unten «Hosting»):

- **Authentication** → **URL Configuration** → **Site URL** = Adresse von `lehrer.html`, `https://christofheiss.github.io/ict-lernapp-oberstufe/lehrer.html`

## 6. Zugangsdaten an Claude geben

- **Project Settings** → **Data API** bzw. **API Keys**:
  - **Project URL** (z. B. `https://abcdefgh.supabase.co`)
  - **anon / publishable key** (langer Text, beginnt oft mit `eyJ…` oder `sb_publishable_…`)

Diese beiden Werte gehören in [`../js/config.js`](../js/config.js). Der *anon key* ist dafür gemacht, öffentlich in einer Webseite zu stehen.
Die Daten schützen die Zugriffsregeln in der Datenbank.

> ⚠️ Den **service_role / secret key** und das **Datenbank-Passwort** niemals weitergeben oder in die App eintragen.

## Hosting: Wie kommen die SuS an die App?

Die App ist eine einfache Webseite und braucht ein Webhosting. Gratis-Möglichkeiten:

| Möglichkeit | Repo darf privat bleiben? | Bemerkung |
|---|---|---|
| **GitHub Pages** | nur mit GitHub Pro | Für Lehrpersonen gratis über [GitHub Education](https://education.github.com/teachers). Sonst muss das Repo öffentlich sein (der Code enthält keine Schülerdaten). |
| **Netlify** oder **Cloudflare Pages** | ja | Gratis-Konto nötig, verbindet sich mit dem GitHub-Repo |

## Gut zu wissen

- **Pause bei Nichtgebrauch:** Gratis-Projekte pausieren nach etwa einer Woche ohne Zugriffe (z. B. in den Ferien).
  Im Dashboard mit einem Klick wieder starten (**Restore project**). Die Daten bleiben erhalten.
- **Speicher:** Die Gratis-Stufe hat 500 MB. Das reicht für Tausende Excel-Abgaben. Lösche alte Klassen am Schuljahresende in `lehrer.html`.
- **Datenschutz:** Gespeichert werden nur Pseudonym-Codes (z. B. `FUCHS-27`), Fortschritt und Abgaben, aber keine Namen.
  Die Namensliste bleibt auf Papier bei dir. Informiere trotzdem die Schulleitung bzw. die ICT-Verantwortlichen.
  Supabase bietet einen Auftragsverarbeitungsvertrag (DPA) an.
- **Sicherheit:** Die Zugriffsregeln sind mit automatischen Tests geprüft (Lehrperson sieht nur eigene Klassen,
  SuS nur ihren eigenen Fortschritt, nicht angemeldete Personen gar nichts). Fehlversuche bei der Anmeldung werden gebremst.

## Wie es funktioniert (technisch)

- **SuS** haben kein Konto. `sus_login(klassencode, code)` liefert ein zufälliges Sitzungs-Token.
  Alle weiteren Zugriffe laufen über Datenbankfunktionen (`sus_*`), die das Token prüfen. Auf die Tabellen selbst haben SuS keinen Zugriff.
- **Lehrpersonen** melden sich mit Supabase Auth an. Row Level Security beschränkt alle Tabellen auf die eigenen Klassen.
- **Abgaben** werden in der Tabelle `abgaben` gespeichert (max. 5 MB pro Datei).

## Lehrpersonen-Inhalte (Kommentar, Lösungen, Folien)

Diese Inhalte sind nicht im öffentlichen Repository, sondern nur in der Tabelle `lehrer_inhalte`.
Lesen dürfen sie nur angemeldete Lehrpersonen, ändern kann man sie nur über den SQL Editor.

1. Quellen bearbeiten: `privat/kapitel/lehrer-X-Y.js` (nur lokal vorhanden)
2. `node tools/lehrer-inhalte-export.cjs` ausführen
3. Inhalt von `privat/lehrer-inhalte.sql` im SQL Editor ausführen (überschreibt die bisherigen Inhalte)
