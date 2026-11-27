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

-- Amministrazione: dal grado più alto degli Ufficiali (Colonnello) in su
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_level() >= 5
      or (public.my_level() = 4 and public.my_rank_order() >= (select coalesce(max(ordine), 2147483647) from ranks where livello = 4))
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
  if auth.uid() is not null and not public.is_admin() and (new.slug <> old.slug or new.area <> old.area or new.livello_min <> old.livello_min) then
    raise exception 'Solo l''Amministrazione (dal Colonnello in su) può cambiare indirizzo o visibilità di una sezione';
  end if;
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $$;
drop trigger if exists sections_guard on public.sections;
create trigger sections_guard before update on public.sections for each row execute function public.sections_guard();

-- Gradi: l'Amministrazione cambia nomi e insegne; aggiungere/eliminare gradi o cambiarne livello e ordine spetta ai Generali
create or replace function public.ranks_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.my_level() >= 5 then
    return coalesce(new, old);
  end if;
  if tg_op <> 'UPDATE' then
    raise exception 'Solo i Generali possono aggiungere o eliminare gradi';
  end if;
  if new.id <> old.id or new.livello <> old.livello or new.ordine <> old.ordine then
    raise exception 'Solo i Generali possono cambiare livello o ordine di un grado';
  end if;
  return new;
end $$;
drop trigger if exists ranks_guard on public.ranks;
create trigger ranks_guard before insert or update or delete on public.ranks for each row execute function public.ranks_guard();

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

-- Gradi: tutti leggono (serve per la gerarchia pubblica), l'Amministrazione modifica (vedi ranks_guard)
create policy rsrp_ranks_select on public.ranks for select using (true);
create policy rsrp_ranks_write on public.ranks for all using (public.is_admin()) with check (public.is_admin());

-- Unità PMZ
create policy rsrp_units_select on public.units for select using (public.my_level() >= 1);
create policy rsrp_units_write on public.units for all using (public.is_admin()) with check (public.is_admin());

-- Profili: li vedono i militari attivi (e ognuno vede il proprio). Scrittura solo via funzioni.
create policy rsrp_profiles_select on public.profiles for select using (public.my_level() >= 1 or id = auth.uid());

-- Servizio: ognuno vede i suoi turni, dai Brigadieri in su si vedono tutti
create policy rsrp_service_select on public.service_sessions for select using (user_id = auth.uid() or public.my_level() >= 2);

-- Sezioni
create policy rsrp_sections_select on public.sections for select using (area <> 'riservata' or public.my_level() >= livello_min);
create policy rsrp_sections_insert on public.sections for insert with check (public.is_admin());
create policy rsrp_sections_update on public.sections for update using (public.can_edit_content()) with check (public.can_edit_content());
create policy rsrp_sections_delete on public.sections for delete using (public.is_admin());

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

-- Ricercati: lista pubblica, gestita dai Brigadieri in su (menu Comando)
create policy rsrp_ric_select on public.ricercati for select using (true);
create policy rsrp_ric_write on public.ricercati for all using (public.my_level() >= 2) with check (public.my_level() >= 2);

-- Impostazioni del sito
create policy rsrp_set_select on public.settings for select using (true);
create policy rsrp_set_write on public.settings for all
  using (public.is_admin() or (public.can_edit_content() and key in ('hero_titolo', 'hero_sottotitolo', 'hero_motto', 'hero_immagine', 'chi_siamo', 'reparti', 'galleria', 'bando_testo')))
  with check (public.is_admin() or (public.can_edit_content() and key in ('hero_titolo', 'hero_sottotitolo', 'hero_motto', 'hero_immagine', 'chi_siamo', 'reparti', 'galleria', 'bando_testo')));
create policy rsrp_secret_all on public.secret_settings for all using (public.is_admin()) with check (public.is_admin());

-- Registro attività: Amministrazione (dal Colonnello in su)
create policy rsrp_log_select on public.audit_log for select using (public.is_admin());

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
