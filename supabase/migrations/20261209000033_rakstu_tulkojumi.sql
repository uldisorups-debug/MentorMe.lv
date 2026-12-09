-- Rakstu tulkojumi angļu un krievu valodā.
--
-- Līdz šim /en/blog/x un /ru/blog/x rādīja latviešu tekstu ar angļu vai
-- krievu izvēlni, un Google tās neindeksēja (canonical uz latviešu).
-- Tulkojums ir atsevišķa rinda: oriģināls paliek posts tabulā, un raksts
-- pazūd no visām valodām reizē, ja to dzēš vai atgriež melnrakstā.
--
-- Tulkojumus pārvalda administrators. Speciālistu rakstus netulkojam bez
-- autora piekrišanas, tāpēc autoriem te rakstīšanas tiesību nav.

create table if not exists public.post_translations (
  post_id uuid not null references public.posts(id) on delete cascade,
  locale text not null check (locale in ('en', 'ru')),
  title text not null check (char_length(title) between 3 and 200),
  excerpt text not null default '' check (char_length(excerpt) <= 400),
  content text not null check (char_length(content) between 50 and 60000),
  updated_at timestamptz not null default now(),
  primary key (post_id, locale)
);

alter table public.post_translations enable row level security;

drop policy if exists "Publicēto rakstu tulkojumi ir publiski" on public.post_translations;
create policy "Publicēto rakstu tulkojumi ir publiski"
  on public.post_translations for select
  using (exists (
    select 1 from public.posts p
    where p.id = post_translations.post_id and p.status = 'published'
  ));

drop policy if exists "Administrators pārvalda tulkojumus" on public.post_translations;
create policy "Administrators pārvalda tulkojumus"
  on public.post_translations for all
  using (public.is_admin())
  with check (public.is_admin());

grant select on public.post_translations to anon, authenticated;
grant insert, update, delete on public.post_translations to authenticated;
