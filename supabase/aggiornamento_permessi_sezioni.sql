-- =====================================================================
--  AGGIORNAMENTO: permessi e sezioni dell'area riservata
--  Da incollare UNA VOLTA nel SQL Editor di Supabase e premere "Run".
--  Si può rilanciare senza problemi.
--
--  - Amministrazione (gradi, canali, sezioni, impostazioni, registro) dal Colonnello in su
--    (il grado più alto degli Ufficiali). Restano ai soli Generali: sospensioni, espulsioni,
--    cancellazioni, nomina degli Editor e aggiunta/eliminazione dei gradi o cambio di livello e ordine.
--  - Ricercati gestibili dai Brigadieri in su (tutto il menu Comando dal Vice Brigadiere).
--  - Sezioni: "Regolamento interno" e "Direttive del Comando" mostrano i documenti caricati in
--    Documenti (categorie Regolamento e Direttive); radio, codici, dove trovare le cose, armeria e
--    autoparco svuotate ("Ancora nessuna informazione."). Manuale graduati e Protocollo Ufficiali invariati.
-- =====================================================================
begin;

-- Amministrazione: dal grado più alto degli Ufficiali (Colonnello) in su
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_level() >= 5
      or (public.my_level() = 4 and public.my_rank_order() >= (select coalesce(max(ordine), 2147483647) from ranks where livello = 4))
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- Sezioni: indirizzo e visibilità li cambia l'Amministrazione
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

-- Regole di accesso (RLS)
drop policy if exists rsrp_ranks_write on public.ranks;
create policy rsrp_ranks_write on public.ranks for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists rsrp_units_write on public.units;
create policy rsrp_units_write on public.units for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists rsrp_sections_insert on public.sections;
create policy rsrp_sections_insert on public.sections for insert with check (public.is_admin());
drop policy if exists rsrp_sections_delete on public.sections;
create policy rsrp_sections_delete on public.sections for delete using (public.is_admin());

drop policy if exists rsrp_ric_write on public.ricercati;
create policy rsrp_ric_write on public.ricercati for all using (public.my_level() >= 2) with check (public.my_level() >= 2);

drop policy if exists rsrp_set_write on public.settings;
create policy rsrp_set_write on public.settings for all
  using (public.is_admin() or (public.can_edit_content() and key in ('hero_titolo', 'hero_sottotitolo', 'hero_motto', 'hero_immagine', 'chi_siamo', 'reparti', 'galleria', 'bando_testo')))
  with check (public.is_admin() or (public.can_edit_content() and key in ('hero_titolo', 'hero_sottotitolo', 'hero_motto', 'hero_immagine', 'chi_siamo', 'reparti', 'galleria', 'bando_testo')));

drop policy if exists rsrp_secret_all on public.secret_settings;
create policy rsrp_secret_all on public.secret_settings for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists rsrp_log_select on public.audit_log;
create policy rsrp_log_select on public.audit_log for select using (public.is_admin());

-- Testi delle sezioni dell'area riservata
update public.sections set contenuto = '{{documenti:regolamento}}', livello_min = 1 where area = 'riservata' and slug = 'regolamento-interno';
update public.sections set contenuto = '{{documenti:direttive}}', livello_min = 1 where area = 'riservata' and slug = 'direttive';
update public.sections set contenuto = 'Ancora nessuna informazione.', livello_min = 1
  where area = 'riservata' and slug in ('radio', 'codici-radio', 'dove-trovare', 'armeria', 'autoparco');
update public.sections set livello_min = 2 where area = 'riservata' and slug = 'manuale-graduati';

commit;

-- Controllo: deve mostrare le sezioni con chi le vede e l'inizio del testo
select titolo, livello_min as "da livello", left(contenuto, 40) as testo
from public.sections where area = 'riservata' order by ordine;
