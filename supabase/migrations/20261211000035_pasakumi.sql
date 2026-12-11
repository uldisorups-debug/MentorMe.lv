-- =============================================================
-- Pasākumi: meistarklases, kursi, retrīti un pieredzes dienas ar datumu
--
-- Līdz šim "Kursi un pasākumi" bija tikai atzīme profilā (experience_kinds):
-- "es rīkoju retrītus". Bez datuma, vietas un bildes cilvēks nevarēja
-- atrast "retrītu septembrī Taizemē", un Google un AI rīkiem nebija ko
-- parādīt. Tagad katrs pasākums ir atsevišķs ieraksts ar savu lapu
-- /pasakumi/<slug> un schema.org Event datiem.
--
-- Moderācija: pirmo organizatora pasākumu apstiprina administrators.
-- Kad viens ir apstiprināts, nākamie parādās uzreiz (is_approved trigeris).
-- =============================================================

create table public.events (
  id         uuid primary key default gen_random_uuid(),
  coach_id   uuid not null references public.coach_profiles(id) on delete cascade,

  -- Tās pašas vērtības kā coach_profiles.experience_kinds
  kind       text not null default 'masterclass'
             check (kind in ('experience', 'masterclass', 'course', 'retreat')),

  title       text not null check (length(trim(title)) between 5 and 120),
  slug        text not null unique,
  summary     text not null default '' check (length(summary) <= 300),
  description text not null default '' check (length(description) <= 6000),

  starts_on   date not null,
  ends_on     date not null,
  start_time  time,
  -- Retrītiem pieteikšanās beidzas krietni pirms sākuma
  register_by date,

  attendance  text not null default 'in_person'
              check (attendance in ('in_person', 'online')),
  -- ISO 3166 divu burtu kods: LV, TH, ES
  country     text not null default 'LV' check (country ~ '^[A-Z]{2}$'),
  city        text check (length(city) <= 80),
  venue       text check (length(venue) <= 160),
  region_slug text references public.regions(slug) on delete set null,

  price_from  int check (price_from between 0 and 100000),
  price_to    int check (price_to between 0 and 100000),
  capacity    int check (capacity between 1 and 10000),
  languages   text[] not null default '{lv}',
  niches      text[] not null default '{}',
  image_url   text check (length(image_url) <= 500),

  is_cancelled boolean not null default false,
  is_sold_out  boolean not null default false,

  status          post_status not null default 'draft',
  is_approved     boolean not null default false,
  hidden_by_admin boolean not null default false,
  published_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  constraint events_dates check (ends_on >= starts_on),
  constraint events_register check (register_by is null or register_by <= ends_on),
  constraint events_price check (price_to is null or price_from is null or price_to >= price_from)
);

create index events_upcoming_idx on public.events (ends_on, starts_on)
  where status = 'published' and is_approved and not hidden_by_admin;
create index events_coach_idx on public.events (coach_id);


-- ---- Adrese ----
-- Melnrakstam adrese seko virsrakstam un datumam. Pēc publicēšanas tā
-- vairs nemainās: saite, kas jau izsūtīta vai Google indeksā, nesalūzt.
-- Mēnesis adresē ļauj to pašu darbnīcu rīkot katru mēnesi bez "-2", "-3".

create or replace function public.set_event_slug()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  base_slug  text;
  final_slug text;
  n int := 0;
begin
  if tg_op = 'UPDATE' and (
       old.published_at is not null
       or (new.title = old.title and new.starts_on = old.starts_on)
     ) then
    new.slug := old.slug;
    return new;
  end if;

  base_slug := coalesce(public.slugify(new.title), 'pasakums')
               || '-' || to_char(new.starts_on, 'YYYY-MM');
  final_slug := base_slug;

  -- Kartēšanas adreses /pasakumi/retriti utt. aizņemt nedrīkst
  while final_slug in ('retriti', 'meistarklases', 'kursi', 'pieredzes')
     or exists (select 1 from public.events
                 where slug = final_slug and id is distinct from new.id) loop
    n := n + 1;
    final_slug := base_slug || '-' || n;
  end loop;

  new.slug := final_slug;
  return new;
end;
$$;

create trigger events_set_slug before insert or update on public.events
  for each row execute function public.set_event_slug();

create trigger events_touch_updated_at before update on public.events
  for each row execute function public.touch_updated_at();

create trigger events_stamp_published before insert or update on public.events
  for each row execute function public.stamp_published_at();


-- ---- Moderācija ----
-- Organizators nevar pats sev uzlikt is_approved vai noņemt
-- hidden_by_admin, un nevar pārcelt pasākumu uz cita profilu.

create or replace function public.protect_event_moderation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  trusted boolean;
begin
  if auth.role() is null
     or auth.role() = 'service_role'
     or public.is_admin() then
    return new;
  end if;

  select exists (
    select 1 from public.events e
     where e.coach_id = new.coach_id
       and e.is_approved
       and not e.hidden_by_admin
       and e.id is distinct from new.id
  ) into trusted;

  if tg_op = 'INSERT' then
    -- Pret surogātu: ne vairāk kā 30 pasākumi vienam organizatoram
    if (select count(*) from public.events where coach_id = new.coach_id) >= 30 then
      raise exception 'Var pievienot ne vairāk kā 30 pasākumus. Izdzēs vecos.'
        using errcode = 'P0004';
    end if;
    new.hidden_by_admin := false;
    new.is_approved := trusted;
    return new;
  end if;

  new.coach_id := old.coach_id;
  new.hidden_by_admin := old.hidden_by_admin;
  new.is_approved := old.is_approved or trusted;

  if old.hidden_by_admin and new.status = 'published' then
    raise exception 'Šo pasākumu noņēmis administrators. Raksti mums, ja tas ir kļūda.'
      using errcode = 'P0003';
  end if;

  return new;
end;
$$;

create trigger events_protect_moderation before insert or update on public.events
  for each row execute function public.protect_event_moderation();


-- ---- Piekļuve ----

alter table public.events enable row level security;

create policy "Publicētie pasākumi ir publiski" on public.events
  for select using (
    status = 'published'
    and is_approved
    and not hidden_by_admin
    and exists (select 1 from public.coach_profiles c
                 where c.id = events.coach_id and c.is_published)
  );

create policy "Organizators pārvalda savus pasākumus" on public.events
  for all
  using (exists (select 1 from public.coach_profiles c
                  where c.id = events.coach_id and c.user_id = (select auth.uid())))
  with check (exists (select 1 from public.coach_profiles c
                       where c.id = events.coach_id and c.user_id = (select auth.uid())));

create policy "Administrators redz visus pasākumus" on public.events
  for select using (public.is_admin());

create policy "Administrators labo pasākumus" on public.events
  for update using (public.is_admin()) with check (public.is_admin());

create policy "Administrators dzēš pasākumus" on public.events
  for delete using (public.is_admin());

grant select on public.events to anon, authenticated;
grant insert, update, delete on public.events to authenticated;


-- ---- Bildes ----
-- Pārlūks bildi samazina līdz 1600 px pirms augšupielādes (ap 200 KB),
-- 3 MB ir tikai drošības robeža.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('event-images', 'event-images', true, 3 * 1024 * 1024,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Public read event images" on storage.objects
  for select using (bucket_id = 'event-images');

create policy "Users manage own event images" on storage.objects
  for all
  using      (bucket_id = 'event-images' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'event-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Administrators dzēš failus" on storage.objects;
create policy "Administrators dzēš failus" on storage.objects
  for delete using (
    bucket_id in ('avatars', 'gallery', 'certificates', 'event-images') and public.is_admin()
  );


-- ---- Rezervētās adreses ----
-- /pasakumi ir jauna sadaļa saknē, /specialistiem jau ir lapa.
-- Neviens profils šīs adreses neaizņem (pārbaudīts 2026-12-11).

create or replace function public.slug_is_reserved(candidate text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select lower(coalesce(candidate, '')) = any (array[
    -- Valodas
    'lv', 'en', 'ru',

    -- Lapas ceļi, arī vecie, kas vēl tiek pāradresēti
    'profils', 'coach', 'blog', 'admin', 'auth', 'dashboard',
    'kontakti', 'privatums', 'sikdatnes', 'lietosanas-noteikumi',
    'ka-tas-darbojas', 'par-mums', 'api',
    'baneri', 'tema', 'nozare', 'vieta',
    'pasakumi', 'specialistiem', 'llms-txt',

    -- Faili un metadati lapas saknē
    'robots', 'robots-txt', 'sitemap', 'sitemap-xml',
    'favicon', 'favicon-ico', 'icon', 'apple-icon',
    'opengraph-image', 'manifest', 'next', '_next',

    -- Šo vēl nav, bet kādreiz var būt. Lētāk tos vārdus aizņemt tagad.
    'cenas', 'meklet', 'kursi', 'mentori', 'kouci', 'meistari',
    'pieteikties', 'registreties', 'iestatijumi', 'par',
    'retriti', 'meistarklases', 'kalendars'
  ]);
$$;
