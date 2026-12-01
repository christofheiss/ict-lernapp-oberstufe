import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
const db = new PGlite();
const A = "11111111-1111-1111-1111-111111111111", B = "22222222-2222-2222-2222-222222222222";
let ok = 0, fail = 0;
const check = (name, cond, info) => { if (cond) { ok++; console.log("✓", name); } else { fail++; console.log("✗", name, info ?? ""); } };
async function als(rolle, uid, sql, params) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${uid ?? ""}', false); set role ${rolle};`);
  try { return { rows: (await db.query(sql, params)).rows }; } catch (e) { return { error: e.message }; } finally { await db.exec("reset role"); }
}
// Supabase-Umgebung nachbauen
await db.exec(`
  create schema auth; create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create role anon nologin; create role authenticated nologin;
  grant usage on schema public, auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on functions to anon, authenticated;
  insert into auth.users values ('${A}'), ('${B}');
`);
const schema = fs.readFileSync(process.argv[2], "utf8");
await db.exec(schema); await db.exec(schema); // zweimal: muss wiederholbar sein
console.log("Schema 2x ausgeführt");

let r = await als("authenticated", A, "insert into klassen (code, name, stufe, niveau) values ('7ABCD','1. Sek B',7,'B') returning lehrer_id");
check("Lehrperson A legt Klasse an", r.rows?.[0]?.lehrer_id === A, r.error);
r = await als("authenticated", A, "insert into schueler (klasse, code) values ('7ABCD','FUCHS-27'), ('7ABCD','DACHS-11')");
check("Lehrperson A legt SuS-Codes an", !r.error, r.error);
r = await als("authenticated", B, "select * from klassen");
check("Lehrperson B sieht Klasse von A nicht", r.rows?.length === 0, r.error);
r = await als("authenticated", B, "insert into schueler (klasse, code) values ('7ABCD','HACK-1')");
check("Lehrperson B kann keine Codes in Klasse von A einfügen", !!r.error);
r = await als("authenticated", B, "insert into klassen (code, name, stufe, niveau, lehrer_id) values ('7XXXX','x',7,'E','${A}')");
check("Lehrperson B kann keine Klasse für A anlegen", !!r.error);
r = await als("anon", null, "select * from klassen");
check("Anonym: kein Zugriff auf Klassen", !!r.error || r.rows.length === 0, r.error);
r = await als("anon", null, "select * from sitzungen");
check("Anonym: kein Zugriff auf Sitzungen", !!r.error);
r = await als("anon", null, "select * from schueler");
check("Anonym: kein Zugriff auf SuS-Codes", !!r.error || r.rows.length === 0);
r = await als("anon", null, "select public._sus_info('7ABCD','FUCHS-27')");
check("Anonym: interne Funktion gesperrt", !!r.error);

r = await als("anon", null, "select sus_login('7abcd','fuchs-99') as x");
check("Login mit falschem Code -> Meldung", /passt nicht/.test(r.error ?? ""), r.error);
r = await als("anon", null, "select sus_login('7ZZZZ','FUCHS-27') as x");
check("Login mit falscher Klasse -> Meldung", /gibt es nicht/.test(r.error ?? ""), r.error);
r = await als("anon", null, "select sus_login(' 7abcd ','fuchs-27') as x");
const s = r.rows?.[0]?.x; const token = s?.token;
check("Login klappt (Gross/Klein, Leerzeichen egal)", !!token && s.niveau === "B" && s.stufe === 7, r.error ?? JSON.stringify(s));

r = await als("anon", null, "select sus_schritt_speichern($1,'7-2','quiz','{\"fertig\":true,\"punkte\":5,\"max\":6}')", [token]);
check("Schritt speichern", !r.error, r.error);
await als("anon", null, "select sus_schritt_speichern($1,'7-2','quiz','{\"fertig\":true,\"punkte\":3,\"max\":6}')", [token]);
await als("anon", null, "select sus_schritt_speichern($1,'7-2','lernen','{\"fertig\":true}')", [token]);
r = await als("anon", null, "select sus_fortschritt($1) as f", [token]);
const f = r.rows?.[0]?.f;
check("Bestes Quiz-Resultat bleibt (5 statt 3)", f?.["7-2"]?.schritte?.quiz?.punkte === 5, JSON.stringify(f));
check("Fortschritt hat Zeitstempel", typeof f?.["7-2"]?.zuletzt === "number" || typeof f?.["7-2"]?.zuletzt === "string", JSON.stringify(f));

r = await als("anon", null, "select sus_abgeben($1,'8-3','auftrag','test.xlsx','application/x',4,'data:application/x;base64,AAAA')", [token]);
check("Datei abgeben", !r.error, r.error);
r = await als("anon", null, "select sus_abgeben($1,'8-3','auftrag','boese.html','text/html',4,'javascript:alert(1)')", [token]);
check("Nur data:-URLs erlaubt", !!r.error);
r = await als("anon", null, "select sus_meine_abgabe($1,'8-3','auftrag') as a", [token]);
check("Eigene Abgabe abrufbar", r.rows?.[0]?.a?.name === "test.xlsx", r.error);
r = await als("authenticated", A, "select schueler, name from abgaben");
check("Lehrperson A sieht die Abgabe", r.rows?.length === 1, r.error);
r = await als("authenticated", B, "select * from abgaben");
check("Lehrperson B sieht die Abgabe nicht", r.rows?.length === 0, r.error);
r = await als("authenticated", A, "select * from fortschritt");
check("Lehrperson A sieht Fortschritt", r.rows?.length === 3, r.error ?? r.rows?.length);
r = await als("authenticated", A, "update fortschritt set daten='{}'");
check("Lehrperson kann Fortschritt nicht fälschen", !!r.error || r.rows?.length === 0);

r = await als("anon", null, "select sus_fortschritt('00000000-0000-0000-0000-000000000000') as f");
check("Ungültiges Token -> abgelehnt", /abgelaufen/.test(r.error ?? ""), r.error);
r = await als("authenticated", A, "update schueler set niveau='E' where code='FUCHS-27'");
r = await als("anon", null, "select sus_sitzung($1) as s", [token]);
check("Niveau-Änderung der Lehrperson wirkt sofort", r.rows?.[0]?.s?.niveau === "E", r.error);
await als("anon", null, "select sus_logout($1)", [token]);
r = await als("anon", null, "select sus_sitzung($1) as s", [token]);
check("Nach Abmelden ist Token ungültig", !!r.error);
r = await als("authenticated", A, "delete from klassen where code='7ABCD'");
r = await db.query("select (select count(*) from schueler) s, (select count(*) from fortschritt) f, (select count(*) from abgaben) a");
check("Klasse löschen entfernt alle Daten", Number(r.rows[0].s) + Number(r.rows[0].f) + Number(r.rows[0].a) === 0, JSON.stringify(r.rows[0]));

// Lehrpersonen-Inhalte (Lösungen): nur angemeldete Lehrpersonen dürfen lesen, niemand darf über die App schreiben
await db.exec(`insert into lehrer_inhalte (kapitel, daten) values ('7-2', '{"loesung":"geheim"}')`);
r = await als("anon", null, "select * from lehrer_inhalte");
check("Anonym: Lösungen nicht lesbar", !!r.error || r.rows.length === 0, r.error);
r = await als("authenticated", A, "select daten from lehrer_inhalte");
check("Lehrperson: Lösungen lesbar", r.rows?.[0]?.daten?.loesung === "geheim", r.error);
r = await als("authenticated", A, "update lehrer_inhalte set daten = '{}'");
check("Lehrperson kann Lösungen nicht ändern", !!r.error, r.error);
r = await als("authenticated", B, "insert into lehrer_inhalte (kapitel, daten) values ('x', '{}')");
check("Lehrperson kann keine Inhalte einfügen", !!r.error, r.error);
console.log(`\n${ok} ok, ${fail} fehlgeschlagen`);
process.exit(fail ? 1 : 0);
