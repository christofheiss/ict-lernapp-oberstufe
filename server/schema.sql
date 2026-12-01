-- =====================================================================
-- ICT-Lernapp: Datenbank für Supabase
--
-- Einmal im Supabase-Dashboard unter «SQL Editor» ausführen.
-- Das Skript kann gefahrlos mehrmals ausgeführt werden.
--
-- Sicherheitsmodell
--   Lehrperson: meldet sich mit E-Mail + Passwort an (Supabase Auth).
--               Sieht und ändert nur ihre eigenen Klassen (Row Level Security).
--   SuS:        haben KEIN Konto. Sie melden sich mit Klassencode + Pseudonym an
--               und erhalten ein zufälliges Sitzungs-Token. Alle Zugriffe laufen
--               über die Funktionen sus_* unten, die das Token prüfen.
--               Direkter Zugriff auf die Tabellen ist für SuS gesperrt.
--   Es werden keine Namen gespeichert, nur Pseudonym-Codes.
-- =====================================================================

-- ---------- Tabellen ----------

create table if not exists public.klassen (
  code      text primary key,
  lehrer_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name      text not null check (length(name) between 1 and 80),
  stufe     int  not null check (stufe between 7 and 9),
  niveau    text not null check (niveau in ('B', 'E')),
  erstellt  timestamptz not null default now()
);

create table if not exists public.schueler (
  klasse   text not null references public.klassen (code) on delete cascade,
  code     text not null check (length(code) between 3 and 30),
  niveau   text check (niveau in ('B', 'E')),          -- null = Niveau der Klasse
  erstellt timestamptz not null default now(),
  primary key (klasse, code)
);

create table if not exists public.sitzungen (
  token    uuid primary key default gen_random_uuid(),
  klasse   text not null,
  schueler text not null,
  erstellt timestamptz not null default now(),
  foreign key (klasse, schueler) references public.schueler (klasse, code) on delete cascade
);

create table if not exists public.fortschritt (
  klasse   text not null,
  schueler text not null,
  kapitel  text not null,
  schritt  text not null,
  daten    jsonb not null default '{}'::jsonb,
  zeit     timestamptz not null default now(),
  primary key (klasse, schueler, kapitel, schritt),
  foreign key (klasse, schueler) references public.schueler (klasse, code) on delete cascade
);

create table if not exists public.abgaben (
  id       uuid primary key default gen_random_uuid(),
  klasse   text not null,
  schueler text not null,
  kapitel  text not null,
  schritt  text not null,
  name     text not null,
  typ      text,
  groesse  int  not null,
  data     text not null,                                -- Datei als data:-URL (base64)
  zeit     timestamptz not null default now(),
  unique (klasse, schueler, kapitel, schritt),
  foreign key (klasse, schueler) references public.schueler (klasse, code) on delete cascade
);

-- Fehlgeschlagene Anmeldungen (Schutz gegen Durchprobieren von Codes)
create table if not exists public.login_fehler (
  id   bigint generated always as identity primary key,
  zeit timestamptz not null default now()
);

create index if not exists fortschritt_klasse_idx on public.fortschritt (klasse);
create index if not exists abgaben_klasse_idx on public.abgaben (klasse);
create index if not exists sitzungen_schueler_idx on public.sitzungen (klasse, schueler);
create index if not exists login_fehler_zeit_idx on public.login_fehler (zeit);

-- ---------- Row Level Security: Lehrperson sieht nur eigene Klassen ----------

alter table public.klassen      enable row level security;
alter table public.schueler     enable row level security;
alter table public.sitzungen    enable row level security;
alter table public.fortschritt  enable row level security;
alter table public.abgaben      enable row level security;
alter table public.login_fehler enable row level security;

create or replace function public.ist_meine_klasse(p_klasse text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.klassen k where k.code = p_klasse and k.lehrer_id = auth.uid());
$$;

drop policy if exists klassen_lehrer on public.klassen;
create policy klassen_lehrer on public.klassen for all to authenticated
  using (lehrer_id = auth.uid()) with check (lehrer_id = auth.uid());

drop policy if exists schueler_lehrer on public.schueler;
create policy schueler_lehrer on public.schueler for all to authenticated
  using (public.ist_meine_klasse(klasse)) with check (public.ist_meine_klasse(klasse));

drop policy if exists fortschritt_lehrer on public.fortschritt;
create policy fortschritt_lehrer on public.fortschritt for select to authenticated
  using (public.ist_meine_klasse(klasse));

drop policy if exists abgaben_lehrer on public.abgaben;
create policy abgaben_lehrer on public.abgaben for select to authenticated
  using (public.ist_meine_klasse(klasse));
drop policy if exists abgaben_lehrer_del on public.abgaben;
create policy abgaben_lehrer_del on public.abgaben for delete to authenticated
  using (public.ist_meine_klasse(klasse));

-- sitzungen und login_fehler: keine Policies = kein direkter Zugriff

-- ---------- Funktionen für SuS (ohne Konto, mit Sitzungs-Token) ----------

-- Prüft ein Token und liefert Klasse + Code. Wirft einen Fehler, wenn ungültig.
create or replace function public._sus_aus_token(p_token uuid, out o_klasse text, out o_schueler text)
language plpgsql stable security definer set search_path = public as $$
begin
  select s.klasse, s.schueler into o_klasse, o_schueler
  from public.sitzungen s where s.token = p_token and s.erstellt > now() - interval '180 days';
  if o_klasse is null then
    raise exception 'Sitzung abgelaufen. Bitte neu anmelden.' using errcode = '28000';
  end if;
end $$;

create or replace function public._sus_info(p_klasse text, p_schueler text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'klasse', k.code, 'klassenName', k.name, 'stufe', k.stufe,
    'schueler', s.code, 'niveau', coalesce(s.niveau, k.niveau))
  from public.klassen k join public.schueler s on s.klasse = k.code
  where k.code = p_klasse and s.code = p_schueler;
$$;

create or replace function public.sus_login(p_klasse text, p_code text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_klasse text := upper(regexp_replace(coalesce(p_klasse, ''), '\s', '', 'g'));
  v_code   text := upper(regexp_replace(coalesce(p_code, ''), '\s', '', 'g'));
  v_token  uuid;
begin
  -- Bremse: mehr als 200 Fehlversuche in 10 Minuten -> vorübergehend gesperrt
  if (select count(*) from public.login_fehler where zeit > now() - interval '10 minutes') > 200 then
    raise exception 'Zu viele Versuche. Bitte in ein paar Minuten nochmals probieren.';
  end if;
  if not exists (select 1 from public.schueler where klasse = v_klasse and code = v_code) then
    insert into public.login_fehler default values;
    delete from public.login_fehler where zeit < now() - interval '1 day';
    perform pg_sleep(0.5);
    if not exists (select 1 from public.klassen where code = v_klasse) then
      raise exception 'Diesen Klassencode gibt es nicht. Prüfe die Schreibweise.';
    end if;
    raise exception 'Dein persönlicher Code passt nicht zu dieser Klasse.';
  end if;
  insert into public.sitzungen (klasse, schueler) values (v_klasse, v_code) returning token into v_token;
  return public._sus_info(v_klasse, v_code) || jsonb_build_object('token', v_token);
end $$;

create or replace function public.sus_sitzung(p_token uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare t record;
begin
  select * into t from public._sus_aus_token(p_token);
  return public._sus_info(t.o_klasse, t.o_schueler);
end $$;

create or replace function public.sus_logout(p_token uuid)
returns void language sql volatile security definer set search_path = public as $$
  delete from public.sitzungen where token = p_token;
$$;

-- Fortschritt als { kapitel: { schritte: { schritt: daten }, zuletzt: ms } }
create or replace function public.sus_fortschritt(p_token uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare t record;
begin
  select * into t from public._sus_aus_token(p_token);
  return coalesce((
    select jsonb_object_agg(kapitel, jsonb_build_object('schritte', schritte, 'zuletzt', zuletzt))
    from (
      select kapitel,
             jsonb_object_agg(schritt, daten || jsonb_build_object('zeit', (extract(epoch from zeit) * 1000)::bigint)) as schritte,
             (extract(epoch from max(zeit)) * 1000)::bigint as zuletzt
      from public.fortschritt
      where klasse = t.o_klasse and schueler = t.o_schueler
      group by kapitel
    ) x), '{}'::jsonb);
end $$;

create or replace function public.sus_schritt_speichern(p_token uuid, p_kapitel text, p_schritt text, p_daten jsonb)
returns void language plpgsql volatile security definer set search_path = public as $$
declare
  t record;
  v_alt jsonb;
  v_neu jsonb := coalesce(p_daten, '{}'::jsonb) - 'zeit';
begin
  select * into t from public._sus_aus_token(p_token);
  if length(p_kapitel) > 20 or length(p_schritt) > 40 or pg_column_size(v_neu) > 200000 then
    raise exception 'Ungültige Daten.';
  end if;
  select daten into v_alt from public.fortschritt
   where klasse = t.o_klasse and schueler = t.o_schueler and kapitel = p_kapitel and schritt = p_schritt;
  -- Bestes Quiz-Resultat behalten
  if v_alt ? 'punkte' and v_neu ? 'punkte' and (v_alt->>'punkte')::numeric > (v_neu->>'punkte')::numeric then
    v_neu := v_neu || jsonb_build_object('punkte', v_alt->'punkte', 'max', v_alt->'max');
  end if;
  insert into public.fortschritt (klasse, schueler, kapitel, schritt, daten, zeit)
  values (t.o_klasse, t.o_schueler, p_kapitel, p_schritt, coalesce(v_alt, '{}'::jsonb) || v_neu, now())
  on conflict (klasse, schueler, kapitel, schritt)
  do update set daten = excluded.daten, zeit = now();
end $$;

create or replace function public.sus_abgeben(
  p_token uuid, p_kapitel text, p_schritt text, p_name text, p_typ text, p_groesse int, p_data text)
returns void language plpgsql volatile security definer set search_path = public as $$
declare t record;
begin
  select * into t from public._sus_aus_token(p_token);
  if p_groesse > 5 * 1024 * 1024 or length(p_data) > 7 * 1024 * 1024 then
    raise exception 'Die Datei ist zu gross (max. 5 MB).';
  end if;
  if p_data not like 'data:%' then
    raise exception 'Ungültige Datei.';
  end if;
  insert into public.abgaben (klasse, schueler, kapitel, schritt, name, typ, groesse, data)
  values (t.o_klasse, t.o_schueler, p_kapitel, p_schritt, left(p_name, 200), left(p_typ, 120), p_groesse, p_data)
  on conflict (klasse, schueler, kapitel, schritt)
  do update set name = excluded.name, typ = excluded.typ, groesse = excluded.groesse, data = excluded.data, zeit = now();
  perform public.sus_schritt_speichern(p_token, p_kapitel, p_schritt, jsonb_build_object('fertig', true, 'datei', left(p_name, 200)));
end $$;

create or replace function public.sus_meine_abgabe(p_token uuid, p_kapitel text, p_schritt text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare t record; r jsonb;
begin
  select * into t from public._sus_aus_token(p_token);
  select jsonb_build_object('name', name, 'zeit', (extract(epoch from zeit) * 1000)::bigint) into r
  from public.abgaben
  where klasse = t.o_klasse and schueler = t.o_schueler and kapitel = p_kapitel and schritt = p_schritt;
  return r;
end $$;

-- ---------- Rechte ----------

revoke all on function public.ist_meine_klasse(text) from public;
revoke all on function public._sus_aus_token(uuid) from public, anon, authenticated;
revoke all on function public._sus_info(text, text) from public, anon, authenticated;
grant execute on function public.ist_meine_klasse(text) to authenticated;

do $$
declare f text;
begin
  foreach f in array array[
    'sus_login(text,text)', 'sus_sitzung(uuid)', 'sus_logout(uuid)', 'sus_fortschritt(uuid)',
    'sus_schritt_speichern(uuid,text,text,jsonb)', 'sus_abgeben(uuid,text,text,text,text,int,text)',
    'sus_meine_abgabe(uuid,text,text)'
  ] loop
    execute format('revoke all on function public.%s from public', f);
    execute format('grant execute on function public.%s to anon, authenticated', f);
  end loop;
end $$;

revoke all on public.sitzungen, public.login_fehler from anon, authenticated;
revoke all on public.klassen, public.schueler, public.fortschritt, public.abgaben from anon;
grant select, insert, update, delete on public.klassen, public.schueler to authenticated;
grant select on public.fortschritt to authenticated;
grant select, delete on public.abgaben to authenticated;

-- ---------- Lehrpersonen-Inhalte (Kommentar, Lösungen, Folien) ----------
-- Nur für angemeldete Lehrpersonen lesbar. Geschrieben wird ausschliesslich
-- über den SQL Editor (Skript aus tools/lehrer-inhalte-export.cjs), nicht über die App.

create table if not exists public.lehrer_inhalte (
  kapitel      text primary key,
  daten        jsonb not null,
  aktualisiert timestamptz not null default now()
);
alter table public.lehrer_inhalte enable row level security;
drop policy if exists lehrer_inhalte_lesen on public.lehrer_inhalte;
create policy lehrer_inhalte_lesen on public.lehrer_inhalte for select to authenticated using (true);
revoke all on public.lehrer_inhalte from anon, authenticated;
grant select on public.lehrer_inhalte to authenticated;
