-- Al toegepast op Supabase (migratie import_openfoodfacts_foods), 4959 producten.
-- Data: supabase/seed/foods_openfoodfacts.json. Terugdraaien:
--   delete from public.foods where source = 'openfoodfacts';
alter table public.foods add column if not exists source text;
