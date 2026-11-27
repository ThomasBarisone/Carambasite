-- =====================================================================
--  CORREZIONE ACCESSO — da lanciare nel SQL Editor solo se il login dà
--  errori del database. Si può lanciare più volte senza problemi.
-- =====================================================================

-- 1) Permessi di base delle API (le regole RLS restano attive)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
grant execute on all functions in schema public to anon, authenticated;
revoke execute on function public.log_action(text, text) from public, anon, authenticated;
revoke execute on function public.notify_discord(text) from public, anon, authenticated;
revoke execute on function public.setup_comandante(text, text, text, text) from public, anon, authenticated;

-- 2) Campi del sistema di login che non devono essere vuoti (NULL)
update auth.users set
  confirmation_token = coalesce(confirmation_token, ''),
  recovery_token = coalesce(recovery_token, ''),
  email_change_token_new = coalesce(email_change_token_new, ''),
  email_change = coalesce(email_change, ''),
  email_confirmed_at = coalesce(email_confirmed_at, now())
where id in (select id from public.profiles);

-- 3) Controllo: deve mostrare gli account con il loro grado
select p.email, p.rank_id, p.stato from public.profiles p order by p.created_at;
