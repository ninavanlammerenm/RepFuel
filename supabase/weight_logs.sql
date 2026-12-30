-- Gewicht per dag. Al uitgevoerd in Supabase op 30-12-2026.
-- Door ON DELETE CASCADE verdwijnen de regels vanzelf bij het verwijderen van een account.
create table public.weight_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null,
  weight numeric(5, 1) not null check (weight between 20 and 400),
  unique (user_id, date)
);

alter table public.weight_logs enable row level security;

create policy "Eigen gewicht" on public.weight_logs
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
