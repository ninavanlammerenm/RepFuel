-- Verwijdert het account van de ingelogde gebruiker, inclusief zijn eigen gegevens.
-- Al uitgevoerd in Supabase op 30-12-2026. Vereist ON DELETE CASCADE op workout_exercises en routine_exercises.
create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Niet ingelogd';
  end if;

  delete from public.workouts where user_id = uid;
  delete from public.routines where user_id = uid;
  delete from public.exercises where user_id = uid;
  delete from public.nutrition_logs where user_id = uid;
  delete from public.foods where added_by = uid::text;
  delete from public.profiles where user_id = uid;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;
