-- Al toegepast op Supabase (migratie security_limits).
-- Grenzen op invoer. NOT VALID: geldt voor nieuwe en gewijzigde regels.
alter table public.foods add constraint foods_limits check (
  char_length(name) <= 200 and char_length(coalesce(brand,'')) <= 200 and char_length(coalesce(barcode,'')) <= 20
  and (coalesce(image_url,'') = '' or (image_url like 'https://%' and char_length(image_url) <= 500))
  and calories between 0 and 10000 and protein between 0 and 1000 and carbs between 0 and 1000 and fat between 0 and 1000) not valid;
alter table public.nutrition_logs add constraint nutrition_logs_limits check (
  char_length(coalesce(food_name,'')) <= 200 and char_length(coalesce(meal_type,'')) <= 20
  and calories between 0 and 30000 and protein between 0 and 3000 and carbs between 0 and 3000 and fat between 0 and 3000) not valid;
alter table public.profiles add constraint profiles_limits check (
  char_length(coalesce(name,'')) <= 100 and char_length(coalesce(gender,'')) <= 20 and char_length(coalesce(birth_date,'')) <= 30
  and char_length(coalesce(activity_level,'')) <= 50 and char_length(coalesce(goal,'')) <= 50) not valid;
alter table public.exercises add constraint exercises_limits check (
  char_length(coalesce(name,'')) <= 200 and char_length(coalesce(muscle_group,'')) <= 50 and char_length(coalesce(category,'')) <= 50) not valid;
alter table public.routines add constraint routines_limits check (char_length(coalesce(name,'')) <= 200) not valid;
alter table public.routine_exercises add constraint routine_exercises_limits check (
  char_length(coalesce(name,'')) <= 200 and sets between 0 and 1000 and reps between 0 and 10000) not valid;
alter table public.workouts add constraint workouts_limits check (
  char_length(coalesce(name,'')) <= 200 and duration_seconds between 0 and 604800) not valid;
alter table public.workout_exercises add constraint workout_exercises_limits check (
  char_length(coalesce(name,'')) <= 200 and sets between 0 and 1000 and reps between 0 and 10000 and weight between 0 and 2000) not valid;

drop policy "Add own foods" on public.foods;
create policy "Add own foods" on public.foods for insert to authenticated
  with check (added_by = (select auth.uid())::text and review_status = 'pending' and source is null and name_en is null);

drop policy "Read shared and own foods" on public.foods;
create policy "Read shared and own foods" on public.foods for select to authenticated
  using (added_by is null or added_by = (select auth.uid())::text);
