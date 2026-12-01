/*
 * Einstellungen der Lern-App.
 *
 * Ist SUPABASE_URL leer, läuft die App im Demo-Modus: Klassen, Fortschritt und
 * Abgaben werden nur im Browser dieses Geräts gespeichert.
 * Mit eingetragenem Supabase-Projekt läuft der Schulbetrieb (siehe server/EINRICHTEN.md).
 *
 * Der «publishable key» ist dafür gemacht, öffentlich in einer Webseite zu stehen.
 * Geschützt sind die Daten durch die Zugriffsregeln in der Datenbank (server/schema.sql).
 * Den geheimen Schlüssel (sb_secret_…) NIE hier eintragen.
 */
window.CONFIG = {
  SUPABASE_URL: "https://bprvkzfvfazvtnlcqoip.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_xZxCUEsUMweOjf629Ghj4g_-d6BTerQ",

  // Maximale Grösse einer Abgabe im Demo-Modus (Browser-Speicher ist klein)
  DEMO_MAX_UPLOAD_MB: 2,
};
