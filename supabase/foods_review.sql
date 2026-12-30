-- Al toegepast op Supabase (migratie foods_review).
-- Eigen producten staan op 'pending' en zijn alleen voor de maker zichtbaar.
-- Goedkeuren: in de Table Editor review_status op 'approved' zetten.
-- Het product wordt dan voor iedereen zichtbaar en losgemaakt van de maker.
alter table public.foods add column review_status text not null default 'approved'
  check (review_status in ('pending', 'approved', 'rejected'));
alter table public.foods alter column review_status set default 'pending';

drop policy "Add own foods" on public.foods;
create policy "Add own foods" on public.foods for insert to authenticated
  with check (added_by = (select auth.uid())::text and review_status = 'pending');

create function public.share_approved_food() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.review_status = 'approved' then
    new.added_by := null;
  end if;
  return new;
end;
$$;
create trigger foods_share_when_approved before update on public.foods
  for each row execute function public.share_approved_food();
