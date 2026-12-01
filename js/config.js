/*
 * Einstellungen der Lern-App.
 *
 * Solange SUPABASE_URL leer ist, läuft die App im Demo-Modus:
 * Klassen, Fortschritt und Abgaben werden nur im Browser dieses Geräts gespeichert.
 * Für den Schulbetrieb (SuS auf eigenen Geräten, Lehrperson sieht alles)
 * wird hier später das Supabase-Projekt eingetragen.
 */
window.CONFIG = {
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",

  // Maximale Grösse einer Abgabe im Demo-Modus (Browser-Speicher ist klein)
  DEMO_MAX_UPLOAD_MB: 2,
};
