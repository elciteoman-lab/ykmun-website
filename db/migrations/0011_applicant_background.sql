-- Additive: old applications remain valid. Existing grants and RLS stay intact.
begin;
alter table public.applications
  add column if not exists school text,
  add column if not exists grade_level text,
  add column if not exists english_level text,
  add column if not exists mun_experience text;
comment on column public.applications.school is 'School or university, up to 160 characters.';
comment on column public.applications.grade_level is 'Grade or university year, up to 60 characters.';
comment on column public.applications.english_level is 'Self-reported A1, A2, B1, B2, C1, C2 or unsure.';
comment on column public.applications.mun_experience is 'Optional previous conferences, years, roles and committees; first-time applicants welcome.';
notify pgrst, 'reload schema';
commit;

-- Verify all four rows appear before deploying the updated application form.
select column_name, data_type from information_schema.columns
where table_schema = 'public' and table_name = 'applications'
and column_name in ('school', 'grade_level', 'english_level', 'mun_experience');
