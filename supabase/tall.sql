-- Tallsiden hagefugler.no/tall/ (desember 2026). Kjøres i Supabase: SQL Editor → lim inn → Run. Trygg å kjøre på nytt.
--
-- Bare Jakob får tallene: funksjonen sjekker at den innloggede brukeren er post.fuglekort@gmail.com,
-- at e-posten er bekreftet, og at det ikke er en anonym app-bruker. Alle andre får «Ingen tilgang».
-- Brukeren lages én gang i Supabase: Authentication → Users → Add user → Create new user,
-- e-post post.fuglekort@gmail.com, et passord, og huk av «Auto Confirm User».
--
-- Desember 2026: per_dag (kortstokker bestilt per dag siste 31 dager) lagt til for grafen «Besøk og bestillinger per dag».
--
-- Gir bare tall (fra visningen oversikt i forhandsbestillinger.sql), aldri navn, e-post eller mobil.

create or replace function public.tall_oversikt()
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false)
     or not exists (select 1 from auth.users u
                     where u.id = auth.uid()
                       and lower(u.email) = 'post.fuglekort@gmail.com'
                       and u.email_confirmed_at is not null) then
    raise exception 'Ingen tilgang' using errcode = '42501';
  end if;

  return json_build_object(
    'oversikt', (select row_to_json(o) from public.oversikt o),
    'per_uke',  coalesce((select json_agg(w) from (select * from public.oversikt_per_uke limit 12) w), '[]'::json),
    'per_dag',  coalesce((select json_agg(x order by x.dag) from (
                  select (opprettet at time zone 'Europe/Oslo')::date as dag,
                         sum(antall_foto + antall_illustrasjoner) as antall
                    from public.forhandsbestillinger
                   where status <> 'trukket' and opprettet > now() - interval '31 days'
                   group by 1) x), '[]'::json),
    'siste',    (select max(opprettet) from public.forhandsbestillinger where status <> 'trukket'),
    'hentet',   now()
  );
end;
$$;

revoke all on function public.tall_oversikt() from public, anon;
grant execute on function public.tall_oversikt() to authenticated;
