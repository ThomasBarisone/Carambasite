-- FILE UNICO DA INCOLLARE NEL SQL EDITOR DI SUPABASE (schema + dati iniziali)

-- =====================================================================
--  CARABINIERI — ROMA SOVRANA RP
--  Schema del database (Supabase / PostgreSQL)
--
--  Come si usa: Supabase → SQL Editor → New query → incolla TUTTO il file
--  "setup_completo.sql" (che contiene questo schema + i dati iniziali) → Run.
--  Lo script si può rilanciare senza fare danni.
--
--  Livelli: 1 Carabinieri · 2 Brigadieri · 3 Ispettori · 4 Ufficiali · 5 Generali
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

do $$ begin
  create extension if not exists pg_net;
exception when others then
  raise notice 'pg_net non disponibile: le notifiche Discord resteranno disattivate';
end $$;

-- ---------------------------------------------------------------------
--  TABELLE
-- ---------------------------------------------------------------------

create table if not exists public.ranks (
  id text primary key,
  nome text not null,
  abbr text not null default '',
  livello int not null check (livello between 1 and 5),
  ordine int not null,
  insegna text not null default 'plain'
);

create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  ordine int not null default 0,
  attiva boolean not null default true
);

create sequence if not exists public.matricola_seq start 1001;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  nome text not null,
  cognome text not null,
  rank_id text not null references public.ranks(id),
  matricola text not null unique default ('CC-' || nextval('public.matricola_seq')),
  discord text not null default '',
  telefono text not null default '',
  foto_url text not null default '',
  bio text not null default '',
  stato text not null default 'attivo' check (stato in ('attivo', 'sospeso', 'espulso')),
  is_editor boolean not null default false,
  arruolato_il date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.service_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  unit text not null,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  chiuso_da uuid references public.profiles(id) on delete set null
);
create unique index if not exists service_one_open on public.service_sessions(user_id) where ended_at is null;
create index if not exists service_started on public.service_sessions(started_at);

create table if not exists public.sections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  titolo text not null,
  icona text not null default 'file-text',
  area text not null default 'riservata' check (area in ('pubblica', 'riservata', 'formazione')),
  livello_min int not null default 1,
  contenuto text not null default '',
  ordine int not null default 0,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id) on delete set null
);

create table if not exists public.listino_items (
  id uuid primary key default gen_random_uuid(),
  listino text not null check (listino in ('cp', 'cds', 'attestati')),
  categoria text not null default '',
  articolo text not null default '',
  rubrica text not null,
  descrizione text not null default '',
  note text not null default '',
  importo numeric,
  mesi int,
  punti int,
  accessoria text not null default '',
  ordine int not null default 0
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  titolo text not null,
  descrizione text not null default '',
  categoria text not null default 'altro',
  pubblico boolean not null default false,
  bucket text not null,
  path text not null,
  mime text not null default '',
  size bigint not null default 0,
  created_at timestamptz not null default now(),
  uploaded_by uuid references public.profiles(id) on delete set null
);

create table if not exists public.candidature (
  id uuid primary key default gen_random_uuid(),
  codice text not null unique,
  stato text not null default 'in_attesa' check (stato in ('in_attesa', 'in_valutazione', 'colloquio', 'accettata', 'respinta')),
  messaggio_pubblico text not null default '',
  ooc_nome text not null,
  ooc_eta int not null,
  ooc_maturita int not null check (ooc_maturita between 1 and 10),
  discord text not null,
  ic_nome text not null,
  ic_cognome text not null,
  ic_eta int not null,
  ic_laurea text not null default '',
  ic_fedina text not null check (ic_fedina in ('pulita', 'non_pulita')),
  ic_porto_armi boolean not null default false,
  ic_perche text not null,
  ic_descrizione text not null,
  ic_perche_noi text not null,
  account_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.valutazioni (
  id uuid primary key default gen_random_uuid(),
  candidatura_id uuid not null references public.candidature(id) on delete cascade,
  autore_id uuid references public.profiles(id) on delete set null,
  voto int check (voto between 1 and 5),
  nota text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.prenotazioni (
  id uuid primary key default gen_random_uuid(),
  codice text not null unique,
  tipo text not null,
  attestato text not null default '',
  nome_ic text not null,
  discord text not null default '',
  telefono text not null default '',
  data_preferita text not null default '',
  ora_preferita text not null default '',
  messaggio text not null default '',
  stato text not null default 'nuova' check (stato in ('nuova', 'confermata', 'completata', 'annullata')),
  assegnata_a uuid references public.profiles(id) on delete set null,
  note_interne text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.provvedimenti (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  autore_id uuid references public.profiles(id) on delete set null,
  tipo text not null check (tipo in ('richiamo', 'encomio')),
  motivo text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.comunicati (
  id uuid primary key default gen_random_uuid(),
  titolo text not null,
  testo text not null default '',
  pubblico boolean not null default true,
  in_evidenza boolean not null default false,
  autore_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create sequence if not exists public.verbale_seq start 1;

create table if not exists public.verbali (
  id uuid primary key default gen_random_uuid(),
  numero text not null unique default ('VB-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.verbale_seq')::text, 4, '0')),
  autore_id uuid references public.profiles(id) on delete set null,
  data date not null default current_date,
  luogo text not null default '',
  soggetto_nome text not null,
  soggetto_cognome text not null,
  soggetto_nascita text not null default '',
  colleghi text not null default '',
  reati jsonb not null default '[]'::jsonb,
  multa_totale numeric not null default 0,
  mesi_totali int not null default 0,
  punti_totali int not null default 0,
  sequestri text not null default '',
  descrizione text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.ricercati (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  cognome text not null default '',
  alias text not null default '',
  foto_url text not null default '',
  reati text not null default '',
  pericolosita text not null default 'media' check (pericolosita in ('bassa', 'media', 'alta', 'estrema')),
  taglia numeric,
  stato text not null default 'ricercato' check (stato in ('ricercato', 'catturato')),
  note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.secret_settings (
  key text primary key,
  value jsonb not null
);

create table if not exists public.audit_log (
  id bigserial primary key,
  autore_id uuid references public.profiles(id) on delete set null,
  autore_nome text not null default 'Sistema',
  azione text not null,
  dettagli text not null default '',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
--  FUNZIONI DI SUPPORTO (permessi)
-- ---------------------------------------------------------------------

create or replace function public.my_level() returns int
language sql stable security definer set search_path = public as $$
  select coalesce((
    select r.livello from profiles p join ranks r on r.id = p.rank_id
    where p.id = auth.uid() and p.stato = 'attivo'
  ), 0)
$$;

create or replace function public.my_rank_order() returns int
language sql stable security definer set search_path = public as $$
  select coalesce((
    select r.ordine from profiles p join ranks r on r.id = p.rank_id
    where p.id = auth.uid() and p.stato = 'attivo'
  ), 0)
$$;

create or replace function public.rank_order_of(uid uuid) returns int
language sql stable security definer set search_path = public as $$
  select coalesce((select r.ordine from profiles p join ranks r on r.id = p.rank_id where p.id = uid), 0)
$$;

create or replace function public.is_editor() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_editor from profiles where id = auth.uid() and stato = 'attivo'), false)
$$;

create or replace function public.can_edit_content() returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_level() >= 4 or public.is_editor()
$$;

create or replace function public.my_name() returns text
language sql stable security definer set search_path = public as $$
  select r.abbr || ' ' || p.nome || ' ' || p.cognome
  from profiles p join ranks r on r.id = p.rank_id where p.id = auth.uid()
$$;

create or replace function public.log_action(p_azione text, p_dettagli text) returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into audit_log (autore_id, autore_nome, azione, dettagli)
  values (
    (select id from profiles where id = auth.uid()),
    coalesce(public.my_name(), 'Sistema'),
    p_azione, coalesce(p_dettagli, '')
  );
end $$;

create or replace function public.notify_discord(p_text text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare v_url text;
begin
  select value #>> '{}' into v_url from secret_settings where key = 'discord_webhook';
  if v_url is null or v_url = '' then return; end if;
  begin
    perform net.http_post(
      url := v_url,
      body := jsonb_build_object('content', left(p_text, 1900)),
      headers := '{"Content-Type": "application/json"}'::jsonb
    );
  exception when others then
    null; -- pg_net non attivo: nessuna notifica
  end;
end $$;

create or replace function public.random_code(p_prefix text) returns text
language sql volatile as $$
  select p_prefix || '-' || substr(translate(upper(encode(extensions.gen_random_bytes(9), 'base64')), '+/=0O1I', ''), 1, 6)
$$;

-- ---------------------------------------------------------------------
--  ACCOUNT (solo tramite funzioni: nessuno scrive direttamente su profiles)
-- ---------------------------------------------------------------------

create or replace function public.create_account(
  p_email text, p_password text, p_nome text, p_cognome text, p_rank_id text,
  p_discord text default '', p_telefono text default ''
) returns uuid
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_id uuid := gen_random_uuid();
  v_email text := lower(trim(p_email));
  v_rank_ordine int;
begin
  if public.my_level() < 4 then raise exception 'Solo Ufficiali e Generali possono creare account'; end if;
  select ordine into v_rank_ordine from ranks where id = p_rank_id;
  if v_rank_ordine is null then raise exception 'Grado non valido'; end if;
  if v_rank_ordine >= public.my_rank_order() then raise exception 'Puoi assegnare solo gradi inferiori al tuo'; end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Email non valida'; end if;
  if length(coalesce(p_password, '')) < 6 then raise exception 'La password deve avere almeno 6 caratteri'; end if;
  if exists (select 1 from auth.users where email = v_email) then raise exception 'Esiste già un account con questa email'; end if;

  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token
  ) values (
    '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_email,
    crypt(p_password, gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('nome', p_nome, 'cognome', p_cognome), now(), now(),
    '', '', '', ''
  );

  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), v_id, v_id::text,
    jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true),
    'email', now(), now(), now());

  insert into profiles (id, email, nome, cognome, rank_id, discord, telefono)
  values (v_id, v_email, trim(p_nome), trim(p_cognome), p_rank_id, coalesce(p_discord, ''), coalesce(p_telefono, ''));

  perform public.log_action('Account creato', (select nome from ranks where id = p_rank_id) || ' ' || p_nome || ' ' || p_cognome || ' (' || v_email || ')');
  return v_id;
end $$;

create or replace function public.update_account(
  p_id uuid, p_email text, p_nome text, p_cognome text, p_rank_id text, p_discord text, p_telefono text
) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_old profiles%rowtype;
  v_email text := lower(trim(p_email));
  v_new_ordine int;
  v_old_ordine int;
begin
  if public.my_level() < 4 then raise exception 'Permesso negato'; end if;
  select * into v_old from profiles where id = p_id;
  if not found then raise exception 'Account non trovato'; end if;
  v_old_ordine := public.rank_order_of(p_id);
  if v_old_ordine >= public.my_rank_order() then raise exception 'Non puoi modificare un militare di grado uguale o superiore al tuo'; end if;
  select ordine into v_new_ordine from ranks where id = p_rank_id;
  if v_new_ordine is null then raise exception 'Grado non valido'; end if;
  if v_new_ordine >= public.my_rank_order() then raise exception 'Puoi assegnare solo gradi inferiori al tuo'; end if;
  if v_email <> v_old.email then
    if exists (select 1 from auth.users where email = v_email and id <> p_id) then raise exception 'Email già in uso'; end if;
    update auth.users set email = v_email, updated_at = now() where id = p_id;
    update auth.identities set identity_data = identity_data || jsonb_build_object('email', v_email) where user_id = p_id and provider = 'email';
  end if;
  update profiles set email = v_email, nome = trim(p_nome), cognome = trim(p_cognome), rank_id = p_rank_id,
    discord = coalesce(p_discord, ''), telefono = coalesce(p_telefono, '')
  where id = p_id;
  if v_old.rank_id <> p_rank_id then
    perform public.log_action(
      case when v_new_ordine > v_old_ordine then 'Promozione' else 'Retrocessione' end,
      p_nome || ' ' || p_cognome || ': ' || (select nome from ranks where id = v_old.rank_id) || ' → ' || (select nome from ranks where id = p_rank_id));
  else
    perform public.log_action('Account modificato', p_nome || ' ' || p_cognome);
  end if;
end $$;

create or replace function public.set_account_status(p_id uuid, p_stato text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.my_level() < 5 then raise exception 'Solo i Generali possono sospendere o espellere'; end if;
  if p_stato not in ('attivo', 'sospeso', 'espulso') then raise exception 'Stato non valido'; end if;
  if public.rank_order_of(p_id) >= public.my_rank_order() then raise exception 'Non puoi modificare un militare di grado uguale o superiore al tuo'; end if;
  update profiles set stato = p_stato where id = p_id;
  if p_stato <> 'attivo' then
    update service_sessions set ended_at = now(), chiuso_da = auth.uid() where user_id = p_id and ended_at is null;
  end if;
  perform public.log_action(
    case p_stato when 'attivo' then 'Account riattivato' when 'sospeso' then 'Account sospeso' else 'Militare espulso' end,
    (select nome || ' ' || cognome from profiles where id = p_id));
end $$;

create or replace function public.delete_account(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_nome text;
begin
  if public.my_level() < 5 then raise exception 'Solo i Generali possono cancellare account'; end if;
  if p_id = auth.uid() then raise exception 'Non puoi cancellare il tuo account'; end if;
  if public.rank_order_of(p_id) >= public.my_rank_order() then raise exception 'Non puoi cancellare un militare di grado uguale o superiore al tuo'; end if;
  select nome || ' ' || cognome || ' (' || email || ')' into v_nome from profiles where id = p_id;
  delete from auth.users where id = p_id;
  perform public.log_action('Account cancellato', coalesce(v_nome, p_id::text));
end $$;

create or replace function public.reset_password(p_id uuid, p_password text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if public.my_level() < 4 then raise exception 'Permesso negato'; end if;
  if public.rank_order_of(p_id) >= public.my_rank_order() then raise exception 'Non puoi modificare un militare di grado uguale o superiore al tuo'; end if;
  if length(coalesce(p_password, '')) < 6 then raise exception 'La password deve avere almeno 6 caratteri'; end if;
  update auth.users set encrypted_password = crypt(p_password, gen_salt('bf')), updated_at = now() where id = p_id;
  perform public.log_action('Password reimpostata', (select nome || ' ' || cognome from profiles where id = p_id));
end $$;

create or replace function public.set_editor(p_id uuid, p_value boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.my_level() < 5 then raise exception 'Solo i Generali possono nominare gli Editor'; end if;
  update profiles set is_editor = p_value where id = p_id;
  perform public.log_action(case when p_value then 'Nominato Editor' else 'Rimosso da Editor' end,
    (select nome || ' ' || cognome from profiles where id = p_id));
end $$;

create or replace function public.update_my_profile(p_discord text, p_telefono text, p_foto_url text, p_bio text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Non autenticato'; end if;
  update profiles set discord = coalesce(p_discord, ''), telefono = coalesce(p_telefono, ''),
    foto_url = coalesce(p_foto_url, ''), bio = left(coalesce(p_bio, ''), 500)
  where id = auth.uid();
end $$;

-- ---------------------------------------------------------------------
--  SERVIZIO E ORE
-- ---------------------------------------------------------------------

create or replace function public.week_start() returns timestamptz
language sql stable as $$
  select (date_trunc('week', now() at time zone 'Europe/Rome')) at time zone 'Europe/Rome'
$$;

create or replace function public.service_start(p_unit text) returns public.service_sessions
language plpgsql security definer set search_path = public as $$
declare v_row service_sessions;
begin
  if public.my_level() < 1 then raise exception 'Account non attivo'; end if;
  if not exists (select 1 from units where nome = p_unit and attiva) then raise exception 'Unità non valida'; end if;
  if exists (select 1 from service_sessions where user_id = auth.uid() and ended_at is null) then raise exception 'Sei già in servizio'; end if;
  insert into service_sessions (user_id, unit) values (auth.uid(), p_unit) returning * into v_row;
  return v_row;
end $$;

create or replace function public.service_stop() returns void
language plpgsql security definer set search_path = public as $$
begin
  update service_sessions set ended_at = now(), chiuso_da = auth.uid() where user_id = auth.uid() and ended_at is null;
end $$;

create or replace function public.service_force_stop(p_session uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_user uuid;
begin
  if public.my_level() < 3 then raise exception 'Solo dagli Ispettori in su'; end if;
  select user_id into v_user from service_sessions where id = p_session and ended_at is null;
  if v_user is null then raise exception 'Servizio non trovato o già chiuso'; end if;
  if v_user <> auth.uid() and public.rank_order_of(v_user) >= public.my_rank_order() then
    raise exception 'Non puoi chiudere il servizio di un superiore';
  end if;
  update service_sessions set ended_at = now(), chiuso_da = auth.uid() where id = p_session;
  perform public.log_action('Servizio chiuso d''ufficio', (select nome || ' ' || cognome from profiles where id = v_user));
end $$;

create or replace function public.dashboard_stats() returns json
language plpgsql stable security definer set search_path = public as $$
declare
  v_ws timestamptz := public.week_start();
  v_lvl int := public.my_level();
begin
  if v_lvl < 1 then raise exception 'Account non attivo'; end if;
  return json_build_object(
    'in_servizio', (select count(*) from service_sessions s join profiles p on p.id = s.user_id where s.ended_at is null and p.stato = 'attivo'),
    'effettivi', (select count(*) from profiles where stato = 'attivo'),
    'ore_settimana', coalesce((select sum(extract(epoch from (coalesce(ended_at, now()) - greatest(started_at, v_ws)))) / 3600
        from service_sessions where coalesce(ended_at, now()) > v_ws), 0),
    'mie_ore', coalesce((select sum(extract(epoch from (coalesce(ended_at, now()) - greatest(started_at, v_ws)))) / 3600
        from service_sessions where user_id = auth.uid() and coalesce(ended_at, now()) > v_ws), 0),
    'candidature_nuove', case when v_lvl >= 2 then (select count(*) from candidature where stato = 'in_attesa') else 0 end,
    'prenotazioni_nuove', case when v_lvl >= 2 then (select count(*) from prenotazioni where stato = 'nuova') else 0 end
  );
end $$;

create or replace function public.on_duty_now()
returns table (user_id uuid, nome text, cognome text, rank_id text, unit text, started_at timestamptz)
language sql stable security definer set search_path = public as $$
  select s.user_id, p.nome, p.cognome, p.rank_id, s.unit, s.started_at
  from service_sessions s join profiles p on p.id = s.user_id
  where s.ended_at is null and p.stato = 'attivo' and public.my_level() >= 1
  order by s.started_at
$$;

-- ---------------------------------------------------------------------
--  FUNZIONI PUBBLICHE (sito per tutti)
-- ---------------------------------------------------------------------

create or replace function public.public_gerarchia()
returns table (id uuid, nome text, cognome text, rank_id text, foto_url text)
language sql stable security definer set search_path = public as $$
  select p.id, p.nome, p.cognome, p.rank_id, p.foto_url
  from profiles p join ranks r on r.id = p.rank_id
  where p.stato = 'attivo'
  order by r.ordine desc, p.cognome
$$;

create or replace function public.submit_application(p jsonb) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare v_codice text;
begin
  if coalesce((select value #>> '{}' from settings where key = 'bando_aperto'), 'false') <> 'true' then
    raise exception 'Il bando è attualmente chiuso';
  end if;
  if coalesce(trim(p->>'ooc_nome'), '') = '' or coalesce(trim(p->>'ic_nome'), '') = '' or coalesce(trim(p->>'ic_cognome'), '') = ''
     or coalesce(trim(p->>'discord'), '') = '' then
    raise exception 'Compila tutti i campi obbligatori';
  end if;
  if (select count(*) from candidature where discord = trim(p->>'discord') and created_at > now() - interval '1 day') >= 3 then
    raise exception 'Hai già inviato troppe candidature oggi';
  end if;
  loop
    v_codice := public.random_code('RSRP');
    exit when not exists (select 1 from candidature where codice = v_codice);
  end loop;
  insert into candidature (codice, ooc_nome, ooc_eta, ooc_maturita, discord, ic_nome, ic_cognome, ic_eta, ic_laurea,
    ic_fedina, ic_porto_armi, ic_perche, ic_descrizione, ic_perche_noi)
  values (v_codice, left(trim(p->>'ooc_nome'), 60), (p->>'ooc_eta')::int, (p->>'ooc_maturita')::int, left(trim(p->>'discord'), 60),
    left(trim(p->>'ic_nome'), 60), left(trim(p->>'ic_cognome'), 60), (p->>'ic_eta')::int, left(coalesce(p->>'ic_laurea', ''), 120),
    p->>'ic_fedina', coalesce((p->>'ic_porto_armi')::boolean, false),
    left(coalesce(p->>'ic_perche', ''), 3000), left(coalesce(p->>'ic_descrizione', ''), 3000), left(coalesce(p->>'ic_perche_noi', ''), 3000));
  perform public.notify_discord('📝 **Nuova candidatura** ' || v_codice || ' — ' || (p->>'ic_nome') || ' ' || (p->>'ic_cognome') || ' (Discord: ' || (p->>'discord') || ')');
  return v_codice;
end $$;

create or replace function public.application_status(p_codice text)
returns table (codice text, stato text, messaggio_pubblico text, ic_nome text, ic_cognome text, created_at timestamptz, updated_at timestamptz)
language sql stable security definer set search_path = public as $$
  select c.codice, c.stato, c.messaggio_pubblico, c.ic_nome, c.ic_cognome, c.created_at, c.updated_at
  from candidature c where c.codice = upper(trim(p_codice))
$$;

create or replace function public.submit_booking(p jsonb) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare v_codice text;
begin
  if coalesce(trim(p->>'nome_ic'), '') = '' or coalesce(trim(p->>'tipo'), '') = '' then
    raise exception 'Compila tutti i campi obbligatori';
  end if;
  if coalesce(trim(p->>'discord'), '') = '' and coalesce(trim(p->>'telefono'), '') = '' then
    raise exception 'Indica almeno un contatto (Discord o telefono)';
  end if;
  loop
    v_codice := public.random_code('PR');
    exit when not exists (select 1 from prenotazioni where codice = v_codice);
  end loop;
  insert into prenotazioni (codice, tipo, attestato, nome_ic, discord, telefono, data_preferita, ora_preferita, messaggio)
  values (v_codice, left(p->>'tipo', 80), left(coalesce(p->>'attestato', ''), 120), left(trim(p->>'nome_ic'), 80),
    left(coalesce(p->>'discord', ''), 60), left(coalesce(p->>'telefono', ''), 30), left(coalesce(p->>'data_preferita', ''), 20),
    left(coalesce(p->>'ora_preferita', ''), 10), left(coalesce(p->>'messaggio', ''), 2000));
  perform public.notify_discord('📅 **Nuova prenotazione** ' || v_codice || ' — ' || (p->>'tipo') || ' — ' || (p->>'nome_ic'));
  return v_codice;
end $$;

-- ---------------------------------------------------------------------
--  TRIGGER DI CONTROLLO
-- ---------------------------------------------------------------------

create or replace function public.sections_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.my_level() < 5 and (new.slug <> old.slug or new.area <> old.area or new.livello_min <> old.livello_min) then
    raise exception 'Solo i Generali possono cambiare indirizzo o visibilità di una sezione';
  end if;
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $$;
drop trigger if exists sections_guard on public.sections;
create trigger sections_guard before update on public.sections for each row execute function public.sections_guard();

create or replace function public.candidature_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.stato <> old.stato and new.stato in ('accettata', 'respinta') and public.my_level() < 4 then
    raise exception 'Solo Ufficiali e Generali possono accettare o respingere una candidatura';
  end if;
  -- le risposte del candidato non si possono modificare
  new.codice := old.codice; new.created_at := old.created_at;
  new.ooc_nome := old.ooc_nome; new.ooc_eta := old.ooc_eta; new.ooc_maturita := old.ooc_maturita; new.discord := old.discord;
  new.ic_nome := old.ic_nome; new.ic_cognome := old.ic_cognome; new.ic_eta := old.ic_eta; new.ic_laurea := old.ic_laurea;
  new.ic_fedina := old.ic_fedina; new.ic_porto_armi := old.ic_porto_armi; new.ic_perche := old.ic_perche;
  new.ic_descrizione := old.ic_descrizione; new.ic_perche_noi := old.ic_perche_noi;
  new.updated_at := now();
  if new.stato <> old.stato then
    perform public.log_action('Candidatura ' || replace(new.stato, '_', ' '), new.codice || ' — ' || new.ic_nome || ' ' || new.ic_cognome);
  end if;
  return new;
end $$;
drop trigger if exists candidature_guard on public.candidature;
create trigger candidature_guard before update on public.candidature for each row execute function public.candidature_guard();

create or replace function public.audit_generic() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_label text := coalesce(TG_ARGV[0], TG_TABLE_NAME);
  v_row jsonb := case when TG_OP = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  v_nome text;
begin
  if auth.uid() is null then return coalesce(new, old); end if;
  v_nome := coalesce(v_row->>'titolo', v_row->>'rubrica', v_row->>'nome', v_row->>'key', v_row->>'motivo', '');
  if TG_TABLE_NAME = 'ricercati' then v_nome := coalesce(v_row->>'nome', '') || ' ' || coalesce(v_row->>'cognome', ''); end if;
  if TG_TABLE_NAME = 'provvedimenti' then
    v_nome := upper(v_row->>'tipo') || ' a ' || coalesce((select nome || ' ' || cognome from profiles where id = (v_row->>'user_id')::uuid), '?') || ': ' || coalesce(v_row->>'motivo', '');
  end if;
  perform public.log_action(
    v_label || ' — ' || case TG_OP when 'INSERT' then 'aggiunto' when 'UPDATE' then 'modificato' else 'eliminato' end,
    left(v_nome, 300));
  return coalesce(new, old);
end $$;

do $$
declare t record;
begin
  for t in select * from (values
    ('listino_items', 'Listino'), ('sections', 'Sezione'), ('documents', 'Documento'), ('settings', 'Impostazione'),
    ('ranks', 'Grado'), ('units', 'Unità'), ('ricercati', 'Ricercato'), ('provvedimenti', 'Provvedimento'),
    ('comunicati', 'Comunicato')
  ) as x(tab, label) loop
    execute format('drop trigger if exists audit_%1$s on public.%1$I', t.tab);
    execute format('create trigger audit_%1$s after insert or update or delete on public.%1$I for each row execute function public.audit_generic(%2$L)', t.tab, t.label);
  end loop;
end $$;

-- ---------------------------------------------------------------------
--  SICUREZZA: RLS (Row Level Security)
-- ---------------------------------------------------------------------

alter table public.ranks enable row level security;
alter table public.units enable row level security;
alter table public.profiles enable row level security;
alter table public.service_sessions enable row level security;
alter table public.sections enable row level security;
alter table public.listino_items enable row level security;
alter table public.documents enable row level security;
alter table public.candidature enable row level security;
alter table public.valutazioni enable row level security;
alter table public.prenotazioni enable row level security;
alter table public.provvedimenti enable row level security;
alter table public.comunicati enable row level security;
alter table public.verbali enable row level security;
alter table public.ricercati enable row level security;
alter table public.settings enable row level security;
alter table public.secret_settings enable row level security;
alter table public.audit_log enable row level security;

do $$
declare r record;
begin
  -- rimuove le policy precedenti di questo script (così si può rilanciare)
  for r in select policyname, tablename from pg_policies where schemaname = 'public' and policyname like 'rsrp_%' loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- Gradi: tutti leggono (serve per la gerarchia pubblica), solo i Generali modificano
create policy rsrp_ranks_select on public.ranks for select using (true);
create policy rsrp_ranks_write on public.ranks for all using (public.my_level() >= 5) with check (public.my_level() >= 5);

-- Unità PMZ
create policy rsrp_units_select on public.units for select using (public.my_level() >= 1);
create policy rsrp_units_write on public.units for all using (public.my_level() >= 5) with check (public.my_level() >= 5);

-- Profili: li vedono i militari attivi (e ognuno vede il proprio). Scrittura solo via funzioni.
create policy rsrp_profiles_select on public.profiles for select using (public.my_level() >= 1 or id = auth.uid());

-- Servizio: ognuno vede i suoi turni, dai Brigadieri in su si vedono tutti
create policy rsrp_service_select on public.service_sessions for select using (user_id = auth.uid() or public.my_level() >= 2);

-- Sezioni
create policy rsrp_sections_select on public.sections for select using (area <> 'riservata' or public.my_level() >= livello_min);
create policy rsrp_sections_insert on public.sections for insert with check (public.my_level() >= 5);
create policy rsrp_sections_update on public.sections for update using (public.can_edit_content()) with check (public.can_edit_content());
create policy rsrp_sections_delete on public.sections for delete using (public.my_level() >= 5);

-- Listini: pubblici, li modificano Ufficiali, Generali ed Editor
create policy rsrp_listino_select on public.listino_items for select using (true);
create policy rsrp_listino_write on public.listino_items for all using (public.can_edit_content()) with check (public.can_edit_content());

-- Documenti: caricano Ufficiali in su ed Editor
create policy rsrp_docs_select on public.documents for select using (pubblico or public.my_level() >= 1);
create policy rsrp_docs_write on public.documents for all using (public.can_edit_content()) with check (public.can_edit_content());

-- Candidature: inviate dal sito pubblico (funzione), gestite dai Brigadieri in su
create policy rsrp_cand_select on public.candidature for select using (public.my_level() >= 2);
create policy rsrp_cand_update on public.candidature for update using (public.my_level() >= 2) with check (public.my_level() >= 2);
create policy rsrp_cand_delete on public.candidature for delete using (public.my_level() >= 5);

create policy rsrp_val_select on public.valutazioni for select using (public.my_level() >= 2);
create policy rsrp_val_insert on public.valutazioni for insert with check (public.my_level() >= 2 and autore_id = auth.uid());
create policy rsrp_val_delete on public.valutazioni for delete using (autore_id = auth.uid() or public.my_level() >= 5);

-- Prenotazioni
create policy rsrp_pren_select on public.prenotazioni for select using (public.my_level() >= 2);
create policy rsrp_pren_update on public.prenotazioni for update using (public.my_level() >= 2) with check (public.my_level() >= 2);
create policy rsrp_pren_delete on public.prenotazioni for delete using (public.my_level() >= 4);

-- Provvedimenti: richiami ed encomi dai Marescialli (Ispettori) in su, solo a gradi inferiori
create policy rsrp_prov_select on public.provvedimenti for select using (user_id = auth.uid() or public.my_level() >= 2);
create policy rsrp_prov_insert on public.provvedimenti for insert
  with check (public.my_level() >= 3 and autore_id = auth.uid() and public.rank_order_of(user_id) < public.my_rank_order());
create policy rsrp_prov_delete on public.provvedimenti for delete using (public.my_level() >= 4);

-- Comunicati (pubblici) e bacheca interna
create policy rsrp_com_select on public.comunicati for select using (pubblico or public.my_level() >= 1);
create policy rsrp_com_insert on public.comunicati for insert
  with check (public.can_edit_content() or (public.my_level() >= 2 and not pubblico and autore_id = auth.uid()));
create policy rsrp_com_update on public.comunicati for update
  using (public.can_edit_content() or autore_id = auth.uid()) with check (public.can_edit_content() or (autore_id = auth.uid() and not pubblico));
create policy rsrp_com_delete on public.comunicati for delete using (public.can_edit_content() or autore_id = auth.uid());

-- Verbali
create policy rsrp_verb_select on public.verbali for select using (public.my_level() >= 1);
create policy rsrp_verb_insert on public.verbali for insert with check (public.my_level() >= 1 and autore_id = auth.uid());
create policy rsrp_verb_update on public.verbali for update using (autore_id = auth.uid() or public.my_level() >= 3) with check (public.my_level() >= 1);
create policy rsrp_verb_delete on public.verbali for delete using (public.my_level() >= 4);

-- Ricercati: lista pubblica, gestita dagli Ispettori in su
create policy rsrp_ric_select on public.ricercati for select using (true);
create policy rsrp_ric_write on public.ricercati for all using (public.my_level() >= 3) with check (public.my_level() >= 3);

-- Impostazioni del sito
create policy rsrp_set_select on public.settings for select using (true);
create policy rsrp_set_write on public.settings for all
  using (public.my_level() >= 5 or (public.can_edit_content() and key in ('hero_titolo', 'hero_sottotitolo', 'hero_motto', 'hero_immagine', 'chi_siamo', 'reparti', 'galleria', 'bando_testo')))
  with check (public.my_level() >= 5 or (public.can_edit_content() and key in ('hero_titolo', 'hero_sottotitolo', 'hero_motto', 'hero_immagine', 'chi_siamo', 'reparti', 'galleria', 'bando_testo')));
create policy rsrp_secret_all on public.secret_settings for all using (public.my_level() >= 5) with check (public.my_level() >= 5);

-- Registro attività: solo Generali
create policy rsrp_log_select on public.audit_log for select using (public.my_level() >= 5);

-- Permessi di base per le API di Supabase (le regole RLS qui sopra decidono cosa si può davvero fare)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
grant execute on all functions in schema public to anon, authenticated;

-- Funzioni interne: non richiamabili dall'esterno
revoke execute on function public.log_action(text, text) from public, anon, authenticated;
revoke execute on function public.notify_discord(text) from public, anon, authenticated;

-- ---------------------------------------------------------------------
--  FILE (Supabase Storage)
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public) values ('pubblico', 'pubblico', true) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('riservato', 'riservato', false) on conflict (id) do nothing;

drop policy if exists rsrp_pub_insert on storage.objects;
drop policy if exists rsrp_pub_update on storage.objects;
drop policy if exists rsrp_pub_delete on storage.objects;
drop policy if exists rsrp_ris_select on storage.objects;
drop policy if exists rsrp_ris_insert on storage.objects;
drop policy if exists rsrp_ris_delete on storage.objects;

create policy rsrp_pub_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'pubblico' and public.my_level() >= 1);
create policy rsrp_pub_update on storage.objects for update to authenticated
  using (bucket_id = 'pubblico' and (public.can_edit_content() or owner_id = auth.uid()::text));
create policy rsrp_pub_delete on storage.objects for delete to authenticated
  using (bucket_id = 'pubblico' and (public.can_edit_content() or owner_id = auth.uid()::text));
create policy rsrp_ris_select on storage.objects for select to authenticated
  using (bucket_id = 'riservato' and public.my_level() >= 1);
create policy rsrp_ris_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'riservato' and public.can_edit_content());
create policy rsrp_ris_delete on storage.objects for delete to authenticated
  using (bucket_id = 'riservato' and public.can_edit_content());

-- ---------------------------------------------------------------------
--  PRIMO ACCOUNT: il Comandante Generale
--  Uso (dal SQL Editor, una sola volta):
--  select public.setup_comandante('tua@email.it', 'PasswordSicura', 'Nome', 'Cognome');
-- ---------------------------------------------------------------------

create or replace function public.setup_comandante(p_email text, p_password text, p_nome text, p_cognome text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_id uuid;
  v_email text := lower(trim(p_email));
begin
  select id into v_id from auth.users where email = v_email;
  if v_id is null then
    v_id := gen_random_uuid();
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_email,
      crypt(p_password, gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''
    );
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), v_id, v_id::text,
      jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true), 'email', now(), now(), now());
  else
    update auth.users set encrypted_password = crypt(p_password, gen_salt('bf')), email_confirmed_at = coalesce(email_confirmed_at, now()) where id = v_id;
  end if;
  insert into profiles (id, email, nome, cognome, rank_id)
  values (v_id, v_email, p_nome, p_cognome, 'comandante-generale')
  on conflict (id) do update set rank_id = 'comandante-generale', stato = 'attivo', nome = excluded.nome, cognome = excluded.cognome;
  return 'Comandante Generale creato: ' || v_email;
end $$;

revoke execute on function public.setup_comandante(text, text, text, text) from public, anon, authenticated;


-- =====================================================================
--  DATI INIZIALI — generati automaticamente da src/data (npm run gen:sql)
--  Non vengono duplicati se lo script viene rilanciato.
-- =====================================================================

-- Gradi
insert into public.ranks (id, nome, abbr, livello, ordine, insegna) values
  ('allievo-carabiniere', 'Allievo Carabiniere', 'All. Car.', 1, 1, 'plain'),
  ('carabiniere', 'Carabiniere', 'Car.', 1, 2, 'plain'),
  ('carabiniere-scelto', 'Carabiniere Scelto', 'Car. Sc.', 1, 3, 'chev-red-1'),
  ('appuntato', 'Appuntato', 'App.', 1, 4, 'chev-red-2'),
  ('appuntato-scelto', 'Appuntato Scelto', 'App. Sc.', 1, 5, 'chev-red-3'),
  ('appuntato-scelto-qs', 'Appuntato Scelto Qualifica Speciale', 'App. Sc. Q.S.', 1, 6, 'chev-red-3-star'),
  ('vice-brigadiere', 'Vice Brigadiere', 'V. Brig.', 2, 7, 'chev-silver-1'),
  ('brigadiere', 'Brigadiere', 'Brig.', 2, 8, 'chev-silver-2'),
  ('brigadiere-capo', 'Brigadiere Capo', 'Brig. Ca.', 2, 9, 'chev-silver-3'),
  ('brigadiere-capo-qs', 'Brigadiere Capo Qualifica Speciale', 'Brig. Ca. Q.S.', 2, 10, 'chev-silver-3-star'),
  ('allievo-maresciallo', 'Allievo Maresciallo', 'All. M.llo', 2, 11, 'am'),
  ('maresciallo', 'Maresciallo', 'M.llo', 3, 12, 'bar-1'),
  ('maresciallo-ordinario', 'Maresciallo Ordinario', 'M.llo Ord.', 3, 13, 'bar-2'),
  ('maresciallo-capo', 'Maresciallo Capo', 'M.llo Ca.', 3, 14, 'bar-3'),
  ('maresciallo-maggiore', 'Maresciallo Maggiore', 'M.llo Magg.', 3, 15, 'bar-3-red'),
  ('luogotenente', 'Luogotenente', 'Lgt.', 3, 16, 'lgt'),
  ('luogotenente-cs', 'Luogotenente Cariche Speciali', 'Lgt. C.S.', 3, 17, 'lgt-cs'),
  ('sottotenente', 'Sottotenente', 'S.Ten.', 4, 18, 'star-1'),
  ('tenente', 'Tenente', 'Ten.', 4, 19, 'star-2'),
  ('capitano', 'Capitano', 'Cap.', 4, 20, 'star-3'),
  ('maggiore', 'Maggiore', 'Magg.', 4, 21, 'tower-1'),
  ('tenente-colonnello', 'Tenente Colonnello', 'Ten. Col.', 4, 22, 'tower-2'),
  ('colonnello', 'Colonnello', 'Col.', 4, 23, 'tower-3'),
  ('generale-brigata', 'Generale di Brigata', 'Gen. B.', 5, 24, 'gen-1'),
  ('generale-divisione', 'Generale di Divisione', 'Gen. D.', 5, 25, 'gen-2'),
  ('comandante-generale', 'Comandante Generale', 'Com. Gen.', 5, 26, 'gen-cg')
on conflict (id) do nothing;

-- Unità (PMZ)
insert into public.units (nome, ordine) values
  ('COMANDO', 10),
  ('PMZ 11', 20),
  ('PMZ 13', 30),
  ('PMZ 15', 40),
  ('PMZ 17', 50),
  ('PMZ 19', 60),
  ('PMZ 21', 70),
  ('PMZ 23', 80),
  ('PMZ 25', 90)
on conflict (nome) do nothing;

-- Impostazioni
insert into public.settings (key, value) values
  ('bando_aperto', 'true'::jsonb),
  ('bando_testo', '"Il Comando ricerca nuovi Allievi Carabinieri. Se hai senso del dovere, rispetto per le regole e voglia di fare roleplay serio, compila la candidatura: verrai ricontattato su Discord per il colloquio."'::jsonb),
  ('discord_url', '""'::jsonb),
  ('hero_titolo', '"Arma dei Carabinieri"'::jsonb),
  ('hero_sottotitolo', '"Comando Provinciale di Roma Sovrana"'::jsonb),
  ('hero_motto', '"Nei Secoli Fedele"'::jsonb),
  ('hero_immagine', '""'::jsonb),
  ('chi_siamo', '"L''Arma dei Carabinieri di Roma Sovrana RP garantisce sicurezza, ordine pubblico e legalità in tutta la città. Pattuglie del Radiomobile 24 ore su 24, controlli stradali, indagini e vicinanza ai cittadini: ogni militare indossa la divisa con disciplina e onore."'::jsonb),
  ('numero_emergenza', '"112"'::jsonb),
  ('ore_minime', '5'::jsonb),
  ('reparti', '[{"sigla":"N.O.R.M.","titolo":"Nucleo Operativo e Radiomobile","descrizione":"Pronto intervento 24 ore su 24 con le gazzelle PMZ. Il primo volto dell''Arma sulle strade di Roma Sovrana.","icona":"siren"},{"sigla":"STAZIONE","titolo":"Stazione Carabinieri","descrizione":"Il presidio sul territorio: denunce, colloqui, attestati e rapporto diretto con i cittadini.","icona":"landmark"},{"sigla":"R.O.S.","titolo":"Raggruppamento Operativo Speciale","descrizione":"Investigazioni d''élite contro criminalità organizzata e traffici illeciti.","icona":"search"},{"sigla":"G.I.S.","titolo":"Gruppo di Intervento Speciale","descrizione":"Teste di cuoio dell''Arma: interventi ad alto rischio, ostaggi e minacce armate.","icona":"crosshair"},{"sigla":"N.A.S.","titolo":"Nucleo Antisofisticazioni e Sanità","descrizione":"Controlli igienico-sanitari sulle attività alimentari e verifica degli attestati HACCP.","icona":"clipboard-check"}]'::jsonb),
  ('galleria', '[]'::jsonb)
on conflict (key) do nothing;

insert into public.secret_settings (key, value) values ('discord_webhook', '""'::jsonb) on conflict (key) do nothing;

-- Sezioni (materiale formativo e area riservata)
insert into public.sections (slug, titolo, icona, area, livello_min, contenuto, ordine) values
  ('storia', 'Storia dell''Arma', 'landmark', 'formazione', 0, 'L''**Arma dei Carabinieri** venne fondata il **13 luglio 1814** a Torino da Re **Vittorio Emanuele I** di Savoia, dapprima come *Corpo dei Carabinieri Reali* e poi come *Arma dei Carabinieri Reali*.

È una delle forze di polizia italiane, con **competenza generale** e in **servizio permanente di pubblica sicurezza**. Allo stesso tempo è parte delle **Forze Armate** italiane: dal 2000 ha il rango di forza armata autonoma.

- Dipende dal **Ministero della Difesa**, con dipendenza funzionale dal **Ministero dell''Interno** per i compiti di ordine e sicurezza pubblica.
- Svolge compiti di **polizia militare** sulle altre tre forze armate, in Patria e all''estero.
- Al vertice vi è un **Comandante Generale** con il grado di Generale di Corpo d''Armata.

> **Il motto dell''Arma**
>
> *Nei Secoli Fedele* (italiano) — *Semper Fidelis* (latino)

### Perché è importante conoscerla
Chi indossa la divisa rappresenta oltre due secoli di storia. Anche in roleplay, conoscere le origini dell''Arma aiuta a interpretare il proprio personaggio con rispetto e credibilità.', 10),
  ('simboli', 'Simboli e tradizioni', 'flame', 'formazione', 0, '### La Fiamma
Il simbolo dell''Arma è la **granata con la fiamma**: una bomba a mano sormontata da una fiamma ardente. Rappresenta lo spirito di sacrificio e l''ardore con cui ogni carabiniere svolge il proprio dovere. Si trova sul copricapo, sulla divisa e su tutti i mezzi.

### La Virgo Fidelis
La **Virgo Fidelis** è la patrona dell''Arma. Si celebra il **21 novembre**, giorno in cui si ricordano anche i caduti dell''Arma e la battaglia di Culqualber (1941).

### La Festa dell''Arma
Il **5 giugno** si celebra la Festa dell''Arma dei Carabinieri, con la consegna delle ricompense ai militari che si sono distinti.

### La Grande Uniforme Speciale
È la divisa storica con la **lucerna** (il cappello a due punte con il pennacchio rosso e blu), la giubba nera con gli alamari argentati e i pantaloni con la **doppia banda rossa**. Viene indossata nelle cerimonie più importanti.

### Le bande rosse
Le bande rosse sui pantaloni sono il segno distintivo dei carabinieri: per questo nei colori del sito trovi sempre il **blu notte** e il **rosso**.', 20),
  ('gradi', 'Gradi', 'chevrons-up', 'formazione', 0, 'I gradi si portano sulle **controspalline** della divisa. Imparare a riconoscerli è fondamentale: in servizio ci si rivolge sempre ai superiori con il loro grado (es. *"Signorsì, Maresciallo"*).

{{gradi}}

### Come si legge la gerarchia
- **Carabinieri e Appuntati** — galloni rossi a "V".
- **Sovrintendenti (Brigadieri)** — galloni argentati.
- **Ispettori (Marescialli e Luogotenenti)** — barrette argentate e stelle su riquadro.
- **Ufficiali inferiori** — stelle a cinque punte (da 1 a 3).
- **Ufficiali superiori** — stelle con la torre.
- **Generali** — stelle con la greca argentata.', 30),
  ('salvo-dacquisto', 'Salvo D''Acquisto', 'medal', 'formazione', 0, '**Salvo D''Acquisto** è stato un vicebrigadiere dei Carabinieri che si è sacrificato per salvare un gruppo di civili durante un rastrellamento delle truppe tedesche nel corso della Seconda Guerra Mondiale.

Il **22 settembre 1943**, durante un''esplorazione di case abbandonate, una bomba a mano scoppiò uccidendo due soldati tedeschi e ferendone altri due. Vennero scelte a caso e rastrellate **22 persone** fra gli abitanti della zona. Gli ostaggi furono portati vicino alla **Torre di Palidoro** e costretti a scavare le proprie fosse: al termine dell''operazione sarebbe avvenuta la fucilazione.

Fu in quel momento che Salvo D''Acquisto chiese di poter parlare privatamente con l''ufficiale tedesco presente sul posto, servendosi di un interprete. Al termine della conversazione **i prigionieri vennero liberati** e il vicebrigadiere restò da solo nella fossa.

> L''autoaccusa di Salvo D''Acquisto è stata considerata un grande atto di eroismo, che ha valso al carabiniere ventiduenne la **Medaglia d''Oro al Valor Militare**.

### Altri esempi da ricordare
- **Carlo Alberto dalla Chiesa** — Generale dell''Arma, protagonista della lotta al terrorismo e alla mafia, ucciso a Palermo nel 1982.
- **I caduti di Nassiriya** (2003) — 12 carabinieri morti in missione di pace in Iraq.', 40),
  ('reparti', 'I reparti', 'shield', 'formazione', 0, '### N.O.R.M. — Nucleo Operativo e Radiomobile
Il Nucleo Operativo e Radiomobile è un organo del Comando di reparto territoriale (o compagnia) che assicura il **pronto intervento 24 ore su 24** e l''attività info-investigativa. Le autovetture in dotazione all''aliquota radiomobile sono dette ufficialmente **autoradio** e, in gergo, **gazzelle**, per via del tradizionale distintivo sulle fiancate.

*Su Roma Sovrana RP le pattuglie del Radiomobile si identificano in radio con la sigla **PMZ** seguita dal numero (es. PMZ 11, PMZ 13).*

### R.O.S. — Raggruppamento Operativo Speciale
Il ROS è l''**organo investigativo d''élite** dell''Arma, l''unico con competenza centralizzata sulla **criminalità organizzata** e sul **terrorismo**.
- Un''operazione recente che ricordiamo è l''**arresto di Matteo Messina Denaro**, compiuto dal ROS insieme al GIS.
- **Capitano Ultimo** è noto per aver eseguito, a capo dell''unità Crimor del ROS, l''arresto del capo di Cosa Nostra **Totò Riina** il 15 gennaio 1993.

### G.I.S. — Gruppo di Intervento Speciale
Il GIS è un reparto d''élite dell''Arma, qualificato come **Forza Speciale (Tier 1)** delle Forze Armate italiane. Ha una duplice natura: nato nel **1978** come unità d''élite delle Forze dell''Ordine (le "teste di cuoio"), dal 2000 opera anche in teatri di guerra (Balcani, Afghanistan, Iraq, Corno d''Africa) e nelle sedi diplomatiche più a rischio. Dal 2004 è validato come unità delle forze speciali italiane.

### N.A.S. — Nucleo Antisofisticazioni e Sanità
I NAS controllano **igiene e sicurezza alimentare**: ristoranti, bar, supermercati e produttori. Sono il reparto che verifica che le attività abbiano l''**attestato HACCP** in regola (lo trovi nei Listini).

### 1° Reggimento Carabinieri Paracadutisti "Tuscania"
Reparto di fanteria paracadutista dell''Arma, impiegato in missioni all''estero e in operazioni ad alto rischio.

### Reggimento Corazzieri
La guardia d''onore del **Presidente della Repubblica**, riconoscibile per l''altezza dei militari e l''elmo con la criniera.

### Carabinieri Forestali
Tutelano **ambiente, boschi e animali**: incendi boschivi, bracconaggio, discariche abusive.', 50),
  ('polizia-giudiziaria', 'La Polizia Giudiziaria', 'scale', 'formazione', 0, 'A norma dell''**art. 55 del Codice di Procedura Penale**, la polizia giudiziaria deve, anche di propria iniziativa:

1. **Prendere notizia dei reati.**
2. **Impedire che i reati vengano portati a conseguenze ulteriori**, ricercandone gli autori.
3. **Compiere gli atti necessari per assicurare le fonti di prova**, raccogliendo tutto quello che possa servire per l''applicazione del codice penale.
4. **Svolgere ogni indagine e attività disposta o delegata dall''autorità giudiziaria.**

### In pratica, in servizio
- Se assisti a un reato **devi intervenire**: non è una scelta.
- Prima di tutto **metti in sicurezza** le persone e la scena.
- **Raccogli le prove**: testimonianze, oggetti, video, targhe.
- Al termine **redigi il verbale** nell''area riservata, indicando i reati contestati.', 60),
  ('direttive-procura', 'Direttive della Procura', 'gavel', 'formazione', 0, '### Posto di blocco e posto di controllo
- **Posto di controllo**: viene solitamente effettuato da una pattuglia parcheggiata al margine della carreggiata. I veicoli vengono fermati a campione.
- **Posto di blocco**: consiste nello **sbarramento materiale** della corsia o della carreggiata con auto di servizio o transenne. Nessuno passa senza essere controllato.

### Perquisizioni
Un soggetto **si può perquisire solo se è mascherato o in flagranza di reato**.
> Attenzione: alcuni reati del Codice Penale riportano la nota *"Perquisizione vietata con solo questo reato"* (es. oltraggio a pubblico ufficiale, procurato allarme). Controlla sempre i Listini.

### Cos''è la flagranza di reato?
Indica il caso in cui un soggetto viene **sorpreso nell''atto di commettere un reato**.

### Cos''è la quasi flagranza?
Indica i casi in cui un soggetto viene sorpreso **nei momenti successivi** alla commissione di un reato, con **tracce o indizi** dai quali traspaia la commissione del reato (es. inseguito subito dopo una rapina, con la refurtiva addosso).

### Cos''è la flagranza differita?
Indica i casi in cui un soggetto viene sorpreso a commettere un reato tramite la **visione di videoregistrazioni** (GoPro, telecamere).

### Stato di fermo e arresto
- **Arresto**: è il momento in cui viene formalizzata l''accusa di un soggetto che è stato precedentemente **colto in flagranza** di reato.
- **Stato di fermo**: quando un soggetto **non** viene colto in flagranza, ma si presume che abbia commesso un reato oppure detenga il corpo di un reato, lo si trasferisce in caserma per accertamenti. **Lo stato di fermo può durare fino a 24 ore.**', 70),
  ('procedure', 'Procedure operative', 'list-checks', 'formazione', 0, '### Controllo di un veicolo, passo per passo
1. **Comunica in radio** il controllo: PMZ, posizione, targa e modello del veicolo.
2. Accendi i **lampeggianti** e fai accostare il veicolo in un punto sicuro.
3. Parcheggia l''auto di servizio **dietro e leggermente sfalsata** rispetto al veicolo fermato.
4. Avvicinati dal lato del conducente; il collega copre dal lato passeggero.
5. Saluta e presentati: *"Buongiorno, Carabinieri. Patente e libretto, prego."*
6. Verifica **documenti, assicurazione e revisione**. Controlla se la persona è ricercata.
7. Contesta eventuali infrazioni consultando il **Codice della Strada** nei Listini.
8. Concludi con cortesia e comunica in radio la fine del controllo.

### Arresto e lettura dei diritti
Al momento dell''arresto comunica sempre al soggetto:
> *"Lei è in stato di arresto per [reato]. Ha il diritto di rimanere in silenzio, ha diritto a un avvocato e, se non può permetterselo, gliene verrà assegnato uno d''ufficio."*

Poi: ammanettare, perquisire (se consentito), trasportare in caserma, **redigere il verbale** con il calcolatore sanzioni.

### Uso progressivo della forza
La forza si usa **solo se necessaria** e sempre in modo proporzionato alla minaccia:
1. **Presenza** — la divisa e la pattuglia scoraggiano già molti comportamenti.
2. **Comandi verbali** — ordini chiari e decisi.
3. **Contatto fisico** — prese e tecniche di immobilizzazione.
4. **Strumenti non letali** — manganello, spray, taser.
5. **Arma da fuoco** — solo in caso di pericolo **attuale** per la vita propria o altrui.

### Inseguimenti
- Comunica subito in radio direzione, veicolo e numero di occupanti.
- La **sicurezza dei civili** viene prima della cattura.
- Una sola pattuglia guida l''inseguimento, le altre supportano e chiudono le vie di fuga.
- Se il rischio diventa eccessivo la Centrale può ordinare di **interrompere** l''inseguimento.', 80),
  ('comunicazioni-radio', 'Comunicazioni radio', 'radio', 'formazione', 0, 'In radio si parla **poco, chiaro e in ordine**. Prima chi chiama, poi chi viene chiamato, poi il messaggio.

### Struttura di una chiamata
> **PMZ 13:** *"Centrale da PMZ 13."*
> **Centrale:** *"Avanti PMZ 13."*
> **PMZ 13:** *"Controllo veicolo in via del Corso, Fiat Panda grigia targa Roma-Ancona-123."*
> **Centrale:** *"Ricevuto PMZ 13."*

### Nominativi
Ogni pattuglia usa il nominativo della propria **PMZ**, scelta quando prendi servizio nell''area riservata (es. *PMZ 11, PMZ 13, PMZ 15*).

Chi è di servizio **al desk in caserma** prende servizio sul canale **COMANDO** e risponde in radio come *"Comando"* (es. *"PMZ 13 da Comando, avanti"*).

### Alfabeto fonetico italiano
Per scandire targhe e nomi si usa l''alfabeto fonetico:

| Lettera | Parola | Lettera | Parola |
|---|---|---|---|
| A | Ancona | N | Napoli |
| B | Bologna | O | Otranto |
| C | Como | P | Palermo |
| D | Domodossola | Q | Quarto |
| E | Empoli | R | Roma |
| F | Firenze | S | Savona |
| G | Genova | T | Torino |
| H | Hotel | U | Udine |
| I | Imola | V | Venezia |
| J | Jolly | W | Washington |
| K | Kappa | X | Xilofono |
| L | Livorno | Y | York |
| M | Milano | Z | Zara |

### Regole d''oro
- Non occupare il canale con chiacchiere.
- Aspetta che l''altro abbia finito prima di parlare.
- I codici radio interni li trovi nell''**area riservata**.', 90),
  ('documenti-formativi', 'Documenti da scaricare', 'file-down', 'formazione', 0, 'Qui trovi i PDF del materiale formativo caricati dal Comando.

{{documenti:materiale}}', 100),
  ('regolamento-interno', 'Regolamento interno', 'book-open', 'riservata', 1, '### 1. Comportamento
1.1 Ogni militare rappresenta l''Arma: in servizio si mantiene un comportamento **serio, rispettoso e professionale**.
1.2 È vietato l''uso della divisa e dei mezzi di servizio per scopi personali.
1.3 Il rispetto della **catena di comando** è obbligatorio: gli ordini si eseguono, eventuali contestazioni si fanno dopo, in privato.

### 2. Servizio
2.1 Il servizio inizia **solo** dopo aver premuto *Prendi servizio* nell''area riservata e scelto la propria PMZ.
2.2 A fine turno è obbligatorio **chiudere il servizio**. I servizi dimenticati aperti vengono chiusi d''ufficio e possono comportare un richiamo.
2.3 Ogni militare deve garantire il **monte ore minimo settimanale** stabilito dal Comando.

### 3. Divisa ed equipaggiamento
3.1 In servizio si indossa sempre la divisa prevista per il proprio reparto.
3.2 L''equipaggiamento si ritira e si riconsegna in **armeria**.

### 4. Provvedimenti disciplinari
4.1 I **richiami** possono essere assegnati dai Marescialli in su.
4.2 Tre richiami in 30 giorni comportano la valutazione della posizione da parte degli Ufficiali.
4.3 Gli **encomi** premiano i militari che si distinguono in servizio.

*Il testo è un modello: il Comando può modificarlo con il pulsante "Modifica".*', 10),
  ('direttive', 'Direttive del Comando', 'scroll-text', 'riservata', 1, '### Direttiva n. 1 — Controlli stradali
Durante i controlli stradali la pattuglia deve essere composta da **almeno due militari**. Il capopattuglia è il più alto in grado.

### Direttiva n. 2 — Uso delle armi
L''arma d''ordinanza si estrae solo in presenza di un **pericolo concreto**. Ogni utilizzo dell''arma va riportato nel verbale.

### Direttiva n. 3 — Arresti
Ogni arresto deve essere registrato con un **verbale** nell''area riservata entro la fine del turno.

### Direttiva n. 4 — Rapporti con le altre forze
In caso di operazioni congiunte con Polizia di Stato o Guardia di Finanza si coordina il militare più alto in grado presente.

I PDF ufficiali delle direttive si trovano in **Documenti → Direttive**.', 20),
  ('radio', 'Radio e frequenze', 'radio', 'riservata', 1, '| Canale | Uso |
|---|---|
| **1** | Centrale Operativa — comunicazioni generali |
| **2** | Pattuglie PMZ — coordinamento sul territorio |
| **3** | Operazioni e servizi speciali |
| **4** | Interforze (Polizia di Stato, Guardia di Finanza) |
| **5** | Emergenze sanitarie e Vigili del Fuoco |

### Regole
- In servizio la radio va **sempre accesa** sul canale 1 o 2.
- Il canale 3 si usa solo su disposizione di un superiore.
- Non diffondere le frequenze all''esterno della fazione.', 30),
  ('codici-radio', 'Codici radio', 'hash', 'riservata', 1, '### Codici di priorità
| Codice | Significato |
|---|---|
| **Codice 1** | Intervento non urgente, senza sirena |
| **Codice 2** | Intervento urgente, lampeggianti accesi |
| **Codice 3** | Emergenza: lampeggianti e sirena |

### Codici 10
| Codice | Significato |
|---|---|
| 10-4 | Ricevuto |
| 10-6 | Occupato |
| 10-7 | Fuori servizio |
| 10-8 | In servizio / disponibile |
| 10-9 | Ripetere |
| 10-15 | Soggetto in custodia |
| 10-20 | Posizione |
| 10-32 | Soggetto armato |
| 10-38 | Controllo veicolo |
| 10-50 | Incidente stradale |
| 10-71 | Richiesta supporto |
| 10-80 | Inseguimento in corso |
| 10-99 | Militare in pericolo — tutte le unità |', 40),
  ('dove-trovare', 'Dove trovare le cose', 'map-pin', 'riservata', 1, '| Luogo | Cosa trovi |
|---|---|
| **Caserma — Comando Provinciale** | Spogliatoio, armeria, celle, sala interrogatori |
| **Armeria** | Ritiro e riconsegna armi ed equipaggiamento |
| **Autoparco** | Ritiro dei veicoli di servizio |
| **Deposito sequestri** | Veicoli e oggetti sotto sequestro |
| **Ospedale** | Accompagnamento feriti e arrestati da medicare |
| **Tribunale** | Udienze e consegna atti |

*Aggiungi qui le coordinate o le foto della mappa del server con il pulsante "Modifica".*', 50),
  ('armeria', 'Armeria', 'crosshair', 'riservata', 1, '| Equipaggiamento | Grado minimo | Note |
|---|---|---|
| Manette, torcia, radio | Allievo Carabiniere | Dotazione base |
| Manganello | Carabiniere | Strumento non letale |
| Taser | Carabiniere Scelto | Da usare prima dell''arma da fuoco |
| Pistola d''ordinanza (Beretta 92FS) | Carabiniere | Arma di servizio standard |
| Fucile a pompa | Brigadiere | Solo su autorizzazione |
| Carabina (Beretta ARX160) | Maresciallo | Operazioni ad alto rischio |

### Come funziona
1. Ritira l''equipaggiamento in armeria **a inizio turno**.
2. Verifica che le munizioni siano complete.
3. A fine turno **riconsegna tutto**: non si esce dalla caserma con le armi fuori servizio.

### Uso
Ogni arma si usa secondo il principio dell''**uso progressivo della forza** (vedi Materiale formativo → Procedure operative).', 60),
  ('autoparco', 'Autoparco', 'car', 'riservata', 1, '| Veicolo | Uso | Grado minimo |
|---|---|---|
| **Alfa Romeo Giulia** (gazzella) | Pattuglia Radiomobile | Carabiniere |
| **Alfa Romeo Tonale** | Pattuglia Radiomobile | Carabiniere |
| **Fiat Grande Punto** | Servizi di Stazione | Allievo Carabiniere |
| **Jeep Renegade** | Pattuglia territorio | Carabiniere Scelto |
| **Land Rover Defender** | Fuoristrada / operazioni | Brigadiere |
| **BMW R1250 RT** | Moto — controlli stradali | Appuntato |
| **Fiat Ducato** | Trasporto detenuti | Brigadiere |
| **Auto civetta** | Servizi in borghese | Maresciallo |

### Regole
- Lampeggianti e sirena solo per **Codice 2 e 3**.
- Il veicolo va **riconsegnato all''autoparco** a fine turno.
- Danni ai mezzi vanno segnalati al superiore.', 70),
  ('manuale-graduati', 'Manuale per i graduati', 'clipboard-list', 'riservata', 2, '*Sezione visibile dai Brigadieri in su.*

### Controllo del personale
- Ogni settimana controlla in **Personale** le ore di servizio dei militari: chi è sotto il minimo appare in rosso.
- Verifica che nessuno lasci il servizio aperto a fine turno.

### Candidature
- Leggi le candidature nella sezione **Candidature** e lascia un voto con una nota.
- Puoi spostare una candidatura in *In valutazione* o *Colloquio*; l''esito finale lo decidono gli Ufficiali.

### Prenotazioni
- Controlla le nuove prenotazioni, conferma l''appuntamento e contatta il cittadino su Discord.', 80),
  ('protocollo-ufficiali', 'Protocollo Ufficiali', 'shield-check', 'riservata', 4, '*Sezione visibile dagli Ufficiali in su.*

### Arruolamenti
1. Una candidatura accettata si arruola dal pulsante **Arruola**: il sistema crea l''account come Allievo Carabiniere.
2. Comunica al nuovo militare email e password, e chiedigli di cambiarla dal Tesserino.

### Promozioni
- Le promozioni si fanno da **Personale → Modifica**. Puoi assegnare gradi fino a quello sotto il tuo.
- Ogni promozione viene registrata nel registro attività.

### Contenuti
- Gli Ufficiali possono modificare listini, sezioni, comunicati e caricare documenti.', 90)
on conflict (slug) do nothing;

-- Listini (codice penale, codice della strada, attestati)
insert into public.listino_items (listino, categoria, articolo, rubrica, descrizione, note, importo, mesi, punti, accessoria, ordine)
select * from (values
  ('cp', 'Contro lo Stato', 'Art. 277 c.p.', 'Offesa alla libertà del Presidente della Repubblica', 'Chiunque attenta alla libertà del Presidente della Repubblica, è punito in conformità alle disposizioni di legge.', '', null::numeric, 15, null::int, '', 10),
  ('cp', 'Contro lo Stato', 'Art. 278 c.p.', 'Offesa all''onore o al prestigio del Presidente della Repubblica', 'Chiunque offende l''onore o il prestigio del Presidente della Repubblica è punito in conformità alle disposizioni di legge.', '', null::numeric, 8, null::int, '', 20),
  ('cp', 'Contro la Pubblica Amministrazione', 'Art. 322 c.p.', 'Istigazione alla corruzione', 'Chiunque offre o promette denaro ad altra utilità non dovuti ad un pubblico ufficiale o ad un incaricato di un pubblico servizio per l''esercizio delle sue funzioni o dei suoi poteri oppure per indurre il pubblico ufficiale o l''incaricato di un pubblico servizio a omettere o a ritardare un atto del suo ufficio, o a fare un atto contrario ai suoi doveri è punito in conformità alle disposizioni di legge.', '', null::numeric, 5, null::int, '', 30),
  ('cp', 'Contro la Pubblica Amministrazione', 'Art. 336 c.p.', 'Violenza o minaccia a un pubblico ufficiale', 'Chiunque usa violenza o minaccia a un pubblico ufficiale o ad un incaricato di un pubblico servizio, per costringerlo a fare un atto contrario ai propri doveri, o ad omettere un atto dell''ufficio o del servizio, è punito in conformità alle disposizioni di legge.', '', null::numeric, 8, null::int, '', 40),
  ('cp', 'Contro la Pubblica Amministrazione', 'Art. 337 c.p.', 'Resistenza a un pubblico ufficiale', 'Chiunque usa violenza o minaccia per opporsi a un pubblico ufficiale o ad un incaricato di un pubblico servizio, mentre compie un atto di ufficio o di servizio, o a coloro che, richiesti, gli prestano assistenza, è punito in conformità alle disposizioni di legge.', '', 8000::numeric, 15, null::int, '', 50),
  ('cp', 'Contro la Pubblica Amministrazione', 'Art. 338 c.p.', 'Violenza o minaccia ad un Corpo politico, amministrativo o giudiziario o ai singoli componenti', 'Chiunque usa violenza o minaccia ad un Corpo politico, amministrativo o giudiziario, ai singoli componenti o ad una rappresentanza di esso, o ad una qualsiasi Autorità costituita in collegio o ai suoi singoli componenti, per impedirne, in tutto o in parte, temporaneamente, o per turbarne comunque l''attività, è punito in conformità alle disposizioni di legge.', '', null::numeric, 11, null::int, '', 60),
  ('cp', 'Contro la Pubblica Amministrazione', 'Art. 340 c.p.', 'Interruzione di un ufficio o servizio pubblico o di un servizio di pubblica necessità', 'Chiunque, fuori dei casi preveduti da particolari disposizioni di legge, cagiona una interruzione o turba la regolarità di un ufficio o servizio pubblico o di un servizio di pubblica necessità, è punito in conformità alle disposizioni di legge.', '', null::numeric, 5, null::int, '', 70),
  ('cp', 'Contro la Pubblica Amministrazione', 'Art. 341 bis c.p.', 'Oltraggio a pubblico ufficiale', 'Chiunque, in luogo pubblico o aperto al pubblico e in presenza di più persone, offende l''onore ed il prestigio di un pubblico ufficiale mentre compie un atto d''ufficio ed a causa o nell''esercizio delle sue funzioni è punito in conformità alle disposizioni di legge.', 'Elementi essenziali: luogo PUBBLICO o aperto al pubblico, offendere l''ONORE ed il PRESTIGIO. Perquisizione vietata con solo questo reato.', 6000::numeric, 4, null::int, '', 80),
  ('cp', 'Contro la Pubblica Amministrazione', 'Art. 342 c.p.', 'Oltraggio a un Corpo politico, amministrativo o giudiziario', 'Chiunque offende l''onore o il prestigio di un Corpo politico, amministrativo o giudiziario, o di una rappresentanza di esso, o di una pubblica Autorità costituita in collegio, al cospetto del Corpo, della rappresentanza o del collegio, è punito in conformità alle disposizioni di legge.', '', 5000::numeric, null::int, null::int, '', 90),
  ('cp', 'Contro la Pubblica Amministrazione', 'Art. 343 c.p.', 'Oltraggio a un magistrato in udienza', 'Chiunque offende l''onore o il prestigio di un magistrato in udienza è punito in conformità alle disposizioni di legge.', '', 5000::numeric, 6, null::int, '', 100),
  ('cp', 'Contro la Pubblica Amministrazione', 'Art. 347 c.p.', 'Usurpazione di funzioni pubbliche', 'Chiunque usurpa una funzione pubblica o le attribuzioni inerenti a un pubblico impiego è punito in conformità alle disposizioni di legge.', '', null::numeric, 5, null::int, '', 110),
  ('cp', 'Contro la Pubblica Amministrazione', 'Art. 348 c.p.', 'Esercizio abusivo di una professione', 'Chiunque abusivamente esercita una professione per la quale è richiesta una speciale abilitazione dello Stato è punito in conformità alle disposizioni di legge.', 'Perquisizione vietata con solo questo reato', 15000::numeric, 5, null::int, '', 120),
  ('cp', 'Contro la Pubblica Amministrazione', 'Art. 349 c.p.', 'Violazione di sigilli', 'Chiunque viola i sigilli, per disposizione della legge o per ordine dell''Autorità apposti al fine di assicurare la conservazione o l''identità di una cosa, è punito in conformità alle disposizioni di legge.', '', 1032::numeric, 4, null::int, '', 130),
  ('cp', 'Contro l''Attività Giudiziaria', 'Art. 378 c.p.', 'Favoreggiamento personale', 'Chiunque, dopo che fu commesso un delitto per il quale la legge stabilisce la pena di morte o l''ergastolo o la reclusione, e fuori dei casi di concorso nel medesimo, aiuta taluno a eludere le investigazioni dell''Autorità, o a sottrarsi alle ricerche effettuate dai medesimi soggetti, è punito in conformità alle disposizioni di legge.', '', 5000::numeric, 8, null::int, '', 140),
  ('cp', 'Contro l''Attività Giudiziaria', 'Art. 379 c.p.', 'Favoreggiamento reale', 'Chiunque, dopo che fu commesso un delitto per il quale la legge stabilisce la pena di morte o l''ergastolo o la reclusione, e fuori dei casi di concorso nel medesimo, aiuta taluno a eludere le investigazioni dell''Autorità, o a sottrarsi alle ricerche effettuate dai medesimi soggetti, è punito in conformità alle disposizioni di legge.', '', 2032::numeric, 6, null::int, '', 150),
  ('cp', 'Contro l''Attività Giudiziaria', 'Art. 385 c.p.', 'Evasione', 'Chiunque, essendo legalmente arrestato o detenuto per un reato, evade, è punito in conformità alle disposizioni di legge.', '', null::numeric, 15, null::int, '', 160),
  ('cp', 'Contro l''Attività Giudiziaria', 'Art. 386 c.p.', 'Procurata evasione', 'Chiunque procura o agevola l''evasione di una persona legalmente arrestata o detenuta per un reato, è punito in conformità alle disposizioni di legge.', '', null::numeric, 11, null::int, '', 170),
  ('cp', 'Contro l''Ordine Pubblico', 'Art. 414 c.p.', 'Istigazione a delinquere', 'Chiunque pubblicamente istiga a commettere uno o più reati è punito in conformità alle disposizioni di legge.', '', 1000::numeric, 9, null::int, '', 180),
  ('cp', 'Contro l''Ordine Pubblico', 'Art. 415 c.p.', 'Istigazione a disobbedire alle leggi', 'Chiunque pubblicamente istiga alla disobbedienza delle leggi di ordine pubblico, ovvero all''odio fra le classi sociali, è punito in conformità alle disposizioni di legge.', '', null::numeric, 6, null::int, '', 190),
  ('cp', 'Contro l''Ordine Pubblico', 'Art. 421 c.p.', 'Pubblica intimidazione', 'Chiunque minaccia di commettere delitti contro la pubblica incolumità, ovvero fatti di devastazione o di saccheggio, in modo da incutere pubblico timore, è punito in conformità alle disposizioni di legge.', '', null::numeric, 4, null::int, '', 200),
  ('cp', 'Contro l''Ordine Pubblico', 'Art. 423 c.p.', 'Incendio', 'Chiunque cagiona un incendio è punito in conformità alle disposizioni di legge.', '', null::numeric, 11, null::int, '', 210),
  ('cp', 'Contro l''Ordine Pubblico', 'Art. 494 c.p.', 'Sostituzione di persona', 'Chiunque, al fine di procurare a sé od altri un vantaggio o di recare ad altri un danno, induce taluno in errore, sostituendo illegittimamente la propria all''altrui persona, o attribuendo a sé od ad altri un falso nome, o un falso stato, ovvero una qualità a cui la legge attribuisce effetti giuridici, è punito in conformità alle disposizioni di legge.', '', null::numeric, 6, null::int, '', 220),
  ('cp', 'Contro l''Ordine Pubblico', 'Art. 495 c.p.', 'Falsa attestazione o dichiarazione a un pubblico ufficiale sulla identità o su qualità personali', 'Chiunque dichiara o attesta falsamente al pubblico ufficiale l''identità, lo stato o altre qualità della propria o dell''altrui persona è punito in conformità alle disposizioni di legge.', '', 10000::numeric, 12, null::int, '', 230),
  ('cp', 'Contro l''Ordine Pubblico', 'Art. 498 c.p.', 'Usurpazione di titoli o di onori', 'Chiunque, fuori dei casi previsti dall''articolo 497 ter, abusivamente porta in pubblico la divisa o i segni distintivi di un ufficio o impiego pubblico, o di un Corpo politico, amministrativo o giudiziario, ovvero di una professione per la quale è richiesta una speciale abilitazione dello Stato, ovvero indossa abusivamente in pubblico l''abito ecclesiastico, è punito in conformità alle disposizioni di legge.', '', 1000::numeric, 5, null::int, '', 240),
  ('cp', 'Contro la Persona', 'Art. 56/575 c.p.', 'Tentato omicidio (civile)', 'Chiunque tenta di cagionare la morte di una persona. Se commesso contro pubblico ufficiale la pena è aggravata.', 'Tentato omicidio ai danni di un civile', 20000::numeric, 30, null::int, '', 250),
  ('cp', 'Contro la Persona', 'Art. 56/575 c.p.', 'Tentato omicidio (pubblico ufficiale)', 'Chiunque tenta di cagionare la morte di una persona. Se commesso contro pubblico ufficiale la pena è aggravata.', 'Pena aggravata: commesso contro un pubblico ufficiale', 20000::numeric, 40, null::int, '', 260),
  ('cp', 'Contro la Persona', 'Art. 581 c.p.', 'Percosse', 'Chiunque percuote taluno, se dal fatto non deriva una malattia nel corpo o nella mente.', '', 1000::numeric, 4, null::int, '', 270),
  ('cp', 'Contro la Persona', 'Art. 582 c.p.', 'Lesione personale', 'Chiunque cagiona ad alcuno una lesione personale, dalla quale deriva una malattia nel corpo o nella mente.', '', null::numeric, 11, null::int, '', 280),
  ('cp', 'Contro la Persona', 'Art. 588 c.p.', 'Rissa', 'Chiunque partecipa a una rissa.', '', 2000::numeric, null::int, null::int, '', 290),
  ('cp', 'Contro la Persona', 'Art. 590 bis c.p.', 'Lesioni personali stradali gravi o gravissime', 'Chiunque cagioni per colpa ad altri una lesione personale con violazione delle norme sulla circolazione stradale.', '', null::numeric, 5, null::int, '', 300),
  ('cp', 'Contro la Persona', 'Art. 593 c.p.', 'Omissione di soccorso', 'Chiunque, trovando un minore o altra persona incapace abbandonata, omette di darne immediato avviso all''Autorità.', '', 2500::numeric, 4, null::int, '', 310),
  ('cp', 'Contro la Persona', 'Art. 605 c.p.', 'Sequestro di persona', 'Chiunque priva taluno della libertà personale.', '', 10000::numeric, 38, null::int, '', 320),
  ('cp', 'Contro la Persona', 'Art. 611 c.p.', 'Violenza o minaccia per costringere a commettere un reato', 'Chiunque usa violenza o minaccia per costringere o determinare altri a commettere un reato.', '', null::numeric, 6, null::int, '', 330),
  ('cp', 'Contro la Persona', 'Art. 612 c.p.', 'Minaccia', 'Chiunque minaccia ad altri un ingiusto danno.', '', 1032::numeric, null::int, null::int, '', 340),
  ('cp', 'Contro la Persona', 'Art. 613 bis c.p.', 'Tortura', 'Chiunque cagiona acute sofferenze fisiche o trauma psichico a persona privata della libertà.', '', null::numeric, 19, null::int, '', 350),
  ('cp', 'Contro la Persona', 'Art. 614 c.p.', 'Violazione di domicilio', 'Chiunque s''introduce nell''abitazione altrui contro la volontà di chi ha il diritto di escluderlo.', '', null::numeric, 5, null::int, '', 360),
  ('cp', 'Contro il Patrimonio', 'Art. 624 c.p.', 'Furto', 'Chiunque s''impossessa della cosa mobile altrui sottraendola a chi la detiene per trarne profitto.', 'Punibile solo se il veicolo è intestato ad altra persona (esclusi veicoli aziendali)', 7000::numeric, 8, null::int, '', 370),
  ('cp', 'Contro il Patrimonio', 'Art. 628 c.p.', 'Rapina', 'Chiunque, per procurare a sé o ad altri un profitto, mediante violenza o minaccia s''impossessa della cosa mobile altrui.', '', 10000::numeric, 20, null::int, '', 380),
  ('cp', 'Contro il Patrimonio', 'Art. 628 c.p.', 'Rapina alla Zecca di Stato', 'Chiunque, per procurare a sé o ad altri un profitto, mediante violenza o minaccia s''impossessa della cosa mobile altrui.', 'Ipotesi aggravata: rapina alla Zecca di Stato', 50000::numeric, 30, null::int, '', 390),
  ('cp', 'Contro il Patrimonio', 'Art. 629 c.p.', 'Estorsione', 'Chiunque, mediante violenza o minaccia, costringendo taluno a fare o omettere qualcosa.', '', 4000::numeric, 15, null::int, '', 400),
  ('cp', 'Contro il Patrimonio', 'Art. 635 c.p.', 'Danneggiamento', 'Chiunque distrugge, deteriora o rende inservibili cose mobili o immobili altrui con violenza o minaccia.', '', null::numeric, 4, null::int, '', 410),
  ('cp', 'Contro il Patrimonio', 'Art. 640 c.p.', 'Truffa', 'Chiunque, con artifizi o raggiri, induce taluno in errore procurandosi un ingiusto profitto.', '', 7000::numeric, 9, null::int, '', 420),
  ('cp', 'Contro il Patrimonio', 'Art. 646 c.p.', 'Appropriazione Indebita', 'Chi si appropria di denaro o cosa mobile altrui di cui ha il possesso.', '', 3000::numeric, 8, null::int, '', 430),
  ('cp', 'Contro il Patrimonio', 'Art. 648 c.p.', 'Ricettazione', 'Chi acquista o riceve denaro o cose provenienti da delitto.', 'Condannabile solo su autorizzazione della Guardia di Finanza', 10329::numeric, 10, null::int, '', 440),
  ('cp', 'Contro il Patrimonio', 'Art. 648 bis c.p.', 'Riciclaggio', 'Sostituisce o trasferisce denaro o beni provenienti da delitto per ostacolarne l''identificazione.', 'Condannabile solo su autorizzazione della Guardia di Finanza', 15000::numeric, 11, null::int, '', 450),
  ('cp', 'Contro il Patrimonio', 'Art. 648 ter c.p.', 'Impiego di denaro di provenienza illecita', 'Impiega in attività economiche denaro proveniente da delitto.', 'Condannabile solo su autorizzazione della Guardia di Finanza', 15000::numeric, 11, null::int, '', 460),
  ('cp', 'Contro il Patrimonio', 'Art. 648 ter 1 c.p.', 'Autoriciclaggio', 'Impiega in attività economiche il denaro proveniente da delitto commesso in prima persona.', 'Condannabile solo su autorizzazione della Guardia di Finanza', 15000::numeric, 8, null::int, '', 470),
  ('cp', 'Contravvenzioni', 'Art. 651 c.p.', 'Rifiuto d''indicazioni sulla propria identità', 'Chi rifiuta di dare indicazioni sulla propria identità a un pubblico ufficiale.', '', 1000::numeric, 5, null::int, '', 480),
  ('cp', 'Contravvenzioni', 'Art. 658 c.p.', 'Procurato allarme', 'Annunciando pericoli inesistenti, suscita allarme presso l''Autorità. Perquisizione vietata con solo questo reato.', 'Perquisizione vietata con solo questo reato', 1000::numeric, 4, null::int, '', 490),
  ('cp', 'Contravvenzioni', 'Art. 660 c.p.', 'Molestia o disturbo alle persone', 'Per petulanza o altro biasimevole motivo reca a taluno molestia o disturbo.', '', 5000::numeric, 2, null::int, '', 500),
  ('cp', 'Contravvenzioni', 'Art. 682 c.p.', 'Ingresso arbitrario in luoghi militari', 'Si introduce in luoghi in cui l''accesso è vietato nell''interesse militare dello Stato.', '', 4000::numeric, 3, null::int, '', 510),
  ('cp', 'Contravvenzioni', 'Art. 695 c.p.', 'Commercio non autorizzato di armi', 'Senza licenza dell''Autorità fabbrica o pone in vendita armi.', '', 30000::numeric, 20, null::int, '', 520),
  ('cp', 'Contravvenzioni', 'Art. 697 c.p.', 'Detenzione abusiva di armi', 'Detiene armi o munizioni senza averne fatto denuncia all''Autorità.', 'Si configura con armi illegali in immobili o anche con sole munizioni', 12000::numeric, 10, null::int, '', 530),
  ('cp', 'Contravvenzioni', 'Art. 699 c.p.', 'Porto abusivo di armi', 'Porta un''arma fuori dalla propria abitazione senza licenza.', 'Si configura portando un''arma fuori dall''immobile (anche coltello, lama, machete o munizioni)', 10000::numeric, 10, null::int, '', 540),
  ('cp', 'Contravvenzioni', 'Art. 703 c.p.', 'Accensioni ed esplosioni pericolose', 'Spara armi da fuoco o accende fuochi d''artificio in luogo abitato senza licenza.', '', 1000::numeric, null::int, null::int, '', 550),
  ('cp', 'Contravvenzioni', 'Art. 707 c.p.', 'Possesso ingiustificato di grimaldelli', 'Soggetti con precedenti penali trovati in possesso di chiavi alterate o grimaldelli.', '', 5000::numeric, 5, null::int, '', 560),
  ('cp', 'Leggi Speciali', 'Art. 73 TUS', 'Spaccio di sostanze stupefacenti', 'Coltiva, produce, vende o cede sostanze stupefacenti.', 'Si configura con più di due bustine', 30000::numeric, 25, null::int, '', 570),
  ('cp', 'Leggi Speciali', 'Art. 75 TUS', 'Detenzione di stupefacenti per uso personale', 'Detiene sostanze stupefacenti per uso personale.', 'Si configura con al massimo due bustine', 1500::numeric, null::int, null::int, '', 580),
  ('cp', 'Leggi Speciali', 'Art. 18 TULPS', 'Omesso preavviso di riunione in luogo pubblico', 'I promotori di una riunione non ne danno avviso al Questore almeno tre giorni prima.', '', 1000::numeric, 1, null::int, '', 590),
  ('cp', 'Leggi Speciali', 'Art. 28 TULPS', 'Commercio non autorizzato di armi da guerra / equipaggiamenti', 'Detenzione e vendita senza licenza del Ministro dell''Interno di armi da guerra o uniformi militari.', '', 35000::numeric, 10, null::int, '', 600),
  ('cp', 'Leggi Speciali', 'Art. 5 L. 152/1975', 'Uso di caschi o mezzi per occultare il volto', 'Vietato l''uso di caschi o mezzi atti a rendere difficoltoso il riconoscimento in luogo pubblico.', 'Si configura solo se commesso in luogo pubblico o aperto al pubblico', 5000::numeric, 15, null::int, '', 610),
  ('cds', 'Illeciti amministrativi', 'Art. 78 c.d.s.', 'Veicoli con modifiche non consentite', 'Chiunque circola con un veicolo al quale siano state apportate modifiche non consentite dalla normativa vigente in ambito di codice della strada è soggetto alla multa di €8000 ed al sequestro del veicolo.', '', 8000::numeric, null::int, null::int, 'Sequestro del Veicolo', 620),
  ('cds', 'Illeciti amministrativi', 'Art. 80 c.d.s.', 'Veicoli non conformi alla circolazione', 'Chiunque circola con un veicolo che non sia stato presentato alla prescritta revisione, ovvero che abbia ricevuto importanti modifiche strutturali senza essere revisionato in seguito, è soggetto alla multa di €500.', '', 500::numeric, null::int, null::int, '', 630),
  ('cds', 'Illeciti amministrativi', 'Art. 100 c.d.s.', 'Veicolo sprovvisto di targa o con targa irregolare', 'Il conducente di un autoveicolo che non è munito almeno di una targa, anteriormente o posteriormente, contenente i dati di immatricolazione è soggetto ad una multa di €3450 ed al sequestro del veicolo.', 'Sono esenti dalla sanzione i veicoli che vengono venduti dalla concessionaria sprovvisti di targa', 3450::numeric, null::int, null::int, 'Sequestro del Veicolo', 640),
  ('cds', 'Illeciti amministrativi', 'Art. 116 c.d.s.', 'Guida senza Patente', 'Chiunque conduce veicoli senza aver conseguito la corrispondente patente di guida è punito con la multa di €5000; la stessa sanzione si applica ai conducenti che guidano senza patente perché revocata o non rinnovata per mancanza dei requisiti fisici e psichici. Nell''ipotesi di recidiva nella stessa giornata si applica altresì la pena della reclusione di 2 mesi.', 'La recidiva si configura qualora si venga colti almeno due volte entro 24 ore.', 5000::numeric, null::int, null::int, 'Se recidiva, 2 mesi di carcere.', 650),
  ('cds', 'Illeciti amministrativi', 'Art. 116 c.d.s.', 'Guida senza Patente (recidiva entro 24 ore)', 'Chiunque conduce veicoli senza aver conseguito la corrispondente patente di guida è punito con la multa di €5000; la stessa sanzione si applica ai conducenti che guidano senza patente perché revocata o non rinnovata per mancanza dei requisiti fisici e psichici. Nell''ipotesi di recidiva nella stessa giornata si applica altresì la pena della reclusione di 2 mesi.', 'La recidiva si configura qualora si venga colti almeno due volte entro 24 ore.', 5000::numeric, 2, null::int, 'Reclusione 2 mesi', 660),
  ('cds', 'Illeciti amministrativi', 'Art. 141 c.d.s.', 'Gare di velocità', 'Chiunque alla guida di un veicolo gareggi in velocità è soggetto ad una multa di €12000', '', 12000::numeric, null::int, 10, '', 670),
  ('cds', 'Illeciti amministrativi', 'Art. 142 co. 1 c.d.s.', 'Limiti di velocità', 'I limiti massimi di velocità da rispettare sono 160 km/h per le autostrade, i 140 km/h per le extraurbane ed 80 km/h per le urbane, con una tolleranza di 10 km/h.', '', null::numeric, null::int, null::int, '', 680),
  ('cds', 'Illeciti amministrativi', 'Art. 142 co. 7 c.d.s.', 'Eccesso di velocità di non oltre i 10 km/h', 'Chiunque eccede il limite di velocità superandolo entro i 10 km/h è soggetto ad una multa di €500;', '', 500::numeric, null::int, null::int, '', 690),
  ('cds', 'Illeciti amministrativi', 'Art. 142 co. 8 c.d.s.', 'Eccesso di velocità tra i 10 e i 40 km/h', 'Chiunque eccede il limite di velocità superandolo di oltre 10 km/h pur non superandolo di 40 km/h è soggetto ad una multa di €1.000 e alla revoca di 5 punti dalla patente di guida;', '', 1000::numeric, null::int, 5, '', 700),
  ('cds', 'Illeciti amministrativi', 'Art. 142 co. 9 c.d.s.', 'Eccesso di velocità tra i 40 e i 60 km/h', 'Chiunque eccede il limite di velocità superandolo di oltre 40 km/h pur non superandolo di 60 km/h è soggetto ad una multa di €1.500 e alla revoca di 10 punti dalla patente di guida;', '', 1500::numeric, null::int, 10, '', 710),
  ('cds', 'Illeciti amministrativi', 'Art. 142 co. 9 bis c.d.s.', 'Eccesso di velocità di oltre i 60 km/h', 'Chiunque eccede il limite di velocità superandolo di oltre 60 km/h è soggetto ad una multa di €2.000 e alla revoca della patente di guida;', '', 2000::numeric, null::int, null::int, 'Revoca della patente', 720),
  ('cds', 'Illeciti amministrativi', 'Art. 143 c.d.s.', 'Guida contromano', 'Chiunque circola contromano è soggetto ad una multa di €2500.', '', 2500::numeric, null::int, 2, '', 730),
  ('cds', 'Illeciti amministrativi', 'Art. 146 c.d.s.', 'Oltrepassamento della striscia longitudinale continua', 'Il conducente che oltrepassa la striscia longitudinale continua è soggetto ad una multa di €380.', 'Vedi Art. 40 c.d.s.', 380::numeric, null::int, null::int, '', 740),
  ('cds', 'Illeciti amministrativi', 'Art. 145 c.d.s.', 'Inosservanza dello Stop', 'Il conducente che non rispetta l''obbligo di arrestarsi in corrispondenza del segnale "STOP" e di dare la precedenza ai veicoli che ne hanno diritto è soggetto ad una multa di €1.000 e alla revoca di 2 punti dalla patente di guida.', '', 1000::numeric, null::int, 2, '', 750),
  ('cds', 'Illeciti amministrativi', 'Art. 148 c.d.s.', 'Sorpasso irregolare', 'Il conducente che effettua un sorpasso irregolare senza preventivamente accertarsi che la manovra sia consentita è soggetto ad una multa di €1200', '', 1200::numeric, null::int, null::int, '', 760),
  ('cds', 'Illeciti amministrativi', 'Art. 154 c.d.s.', 'Inversione del senso di marcia irregolare', 'Chiunque effettua un''inversione del senso di marcia in prossimità o in corrispondenza delle intersezioni, delle curve e dei dossi è soggetto ad una multa di €780.', '', 780::numeric, null::int, null::int, '', 770),
  ('cds', 'Illeciti amministrativi', 'Art. 158 c.d.s.', 'Divieto di Sosta', 'Chiunque sosti il proprio veicolo ove la sosta è vietata è soggetto ad una multa ed al sequestro del veicolo. Qualora il possessore non sia pervenuto, l''agente si limiterà al sequestro.', '', 780::numeric, null::int, null::int, 'Sequestro del Veicolo', 780),
  ('cds', 'Illeciti amministrativi', 'Art. 169 c.d.s.', 'Trasporto di persone in sovrannumero', 'Chiunque guida veicoli destinati al trasporto di persone che hanno un numero di persone e carico complessivo superiore ai valori massimi indicati nella carta di circolazione è soggetto alla multa di €330.', 'Il valore massimo del carico complessivo corrisponde al numero massimo di persone che possano normalmente entrare nel veicolo', 330::numeric, null::int, null::int, '', 790),
  ('cds', 'Illeciti amministrativi', 'Art. 170 c.d.s.', 'Tentato decollo', 'Chiunque alla guida di un veicolo proceda sollevando le ruote anteriori è soggetto ad una multa di €2990.', 'La norma è estesa a qualsiasi tipo di veicolo.', 2990::numeric, null::int, null::int, '', 800),
  ('cds', 'Illeciti amministrativi', 'Art. 171 c.d.s.', 'Mancato uso del casco protettivo per gli utenti di veicoli a due ruote', 'I conducenti e gli eventuali passeggeri di motoveicoli che violano l''obbligo di indossare e tenere regolarmente allacciato un casco protettivo conforme ai tipi omologati sono soggetti a una multa di €10.000.', '', 10000::numeric, null::int, null::int, '', 810),
  ('cds', 'Illeciti amministrativi', 'Art. 189 co. 5 c.d.s.', 'Fuga in caso di incidente con danno alle sole cose', 'Chiunque non ottempera all''obbligo di fermarsi in caso di incidente, con danno alle sole cose, è soggetto alla multa di €4000.', '', 4000::numeric, null::int, null::int, '', 820),
  ('cds', 'Illeciti amministrativi', 'Art. 189 co. 6 c.d.s.', 'Fuga in caso di incidente con danno alle persone', 'Chiunque non ottempera all''obbligo di fermarsi in caso di incidente, con danno alle persone, è soggetto alla multa di €5.000 e alla Revoca della patente.', '', 5000::numeric, null::int, null::int, 'Revoca della Patente', 830),
  ('cds', 'Illeciti amministrativi', 'Art. 192 c.d.s.', 'Inosservanza all''Alt', 'Chiunque alla guida di un veicolo non si fermi, qualora venga intimato l''alt dalle autorità competenti, è soggetto ad una multa di €5.000.', '', 5000::numeric, null::int, null::int, '', 840),
  ('cds', 'Illeciti amministrativi', 'Art. 193 c.d.s.', 'Obbligo dell''assicurazione e della responsabilità civile', 'Chiunque circola senza la copertura dell''assicurazione è soggetto alla sanzione amministrativa del pagamento di una somma di € 3.464 e al sequestro amministrativo del veicolo.', '', 3464::numeric, null::int, null::int, 'Sequestro del Veicolo', 850),
  ('cds', 'Reati', 'Art. 9 bis c.d.s.', 'Gare clandestine', 'Chiunque organizza, promuove, dirige o comunque agevola una competizione sportiva in velocità con veicoli a motore senza essere autorizzato è punito con la reclusione di 2 mesi e la multa di €15.000 con la revoca di 5 punti dalla patente di guida.', '', 15000::numeric, 2, 5, 'Reclusione 2 Mesi.', 860),
  ('cds', 'Reati', 'Art. 186 bis c.d.s.', 'Guida in stato di ebbrezza', 'Chiunque si metta alla guida di un veicolo con un tasso alcolemico superiore a 0,5 è punito con la reclusione di 2 mesi, una multa da 5000€ ed il sequestro del veicolo.', '', 5000::numeric, 2, 10, 'Reclusione 2 Mesi, Sequestro del Veicolo', 870),
  ('cds', 'Reati', 'Art. 187 c.d.s.', 'Guida in stato di sostanze stupefacenti', 'Chiunque si metta alla guida di un veicolo sotto l''effetto di sostanze stupefacenti è punito con la reclusione di 2 mesi, una multa da 5000€ ed il sequestro del veicolo.', '', 5000::numeric, 2, 10, 'Reclusione 2 Mesi, Sequestro del Veicolo', 880),
  ('attestati', 'Attestati', '', 'Attestato HACCP', 'Attestato di formazione per l''igiene degli alimenti. Obbligatorio per chi prepara, manipola o somministra cibi e bevande (bar, ristoranti, food truck, attività alimentari).', 'Rilascio previo appuntamento al Comando. Portare un documento d''identità.', 8000::numeric, null::int, null::int, '', 890),
  ('attestati', 'Licenze', '', 'Porto d''armi uso caccia', 'Licenza per il porto di fucile ad uso caccia. Richiede fedina penale pulita, colloquio con un militare dell''Arma e verifica dei requisiti.', 'Rilascio previo appuntamento al Comando. Senza fedina pulita la richiesta viene respinta.', 15000::numeric, null::int, null::int, '', 900),
  ('attestati', 'Attestati', '', 'SCIA — Segnalazione Certificata di Inizio Attività', 'Pratica necessaria per avviare, modificare o trasferire un''attività commerciale (negozi, locali, officine, attività di servizi).', 'Rilascio previo appuntamento al Comando. Indicare nome e tipo dell''attività.', 9000::numeric, null::int, null::int, '', 910)
) as v(listino, categoria, articolo, rubrica, descrizione, note, importo, mesi, punti, accessoria, ordine)
where not exists (select 1 from public.listino_items);

-- Comunicati
insert into public.comunicati (titolo, testo, pubblico, in_evidenza, created_at)
select * from (values
  ('Online il nuovo portale dell''Arma', 'Benvenuti sul portale ufficiale della fazione Carabinieri di Roma Sovrana RP. Da qui potete prenotare un appuntamento in caserma, consultare i listini delle sanzioni e degli attestati, candidarvi al bando di arruolamento e studiare il materiale formativo.', true, true, '2026-11-27T10:00:00Z'::timestamptz),
  ('Bando di arruolamento aperto', 'È aperto il bando per Allievi Carabinieri. Compilate la candidatura nella sezione Bando: riceverete un codice pratica per seguirne lo stato. I candidati selezionati saranno contattati su Discord per il colloquio.', true, false, '2026-11-26T18:00:00Z'::timestamptz),
  ('Benvenuti nell''area riservata', 'Ricordate di prendere servizio dal pulsante in alto scegliendo la vostra PMZ e di chiuderlo a fine turno. Le ore settimanali si azzerano ogni lunedì. Per dubbi rivolgetevi al vostro superiore diretto.', false, true, '2026-11-27T09:00:00Z'::timestamptz)
) as v(titolo, testo, pubblico, in_evidenza, created_at)
where not exists (select 1 from public.comunicati);

