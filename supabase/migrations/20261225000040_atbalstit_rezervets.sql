-- Jauna lapa saknē: /atbalstit. Neviens profils šo adresi neaizņem
-- (pārbaudīts 2026-12-25). Saraksts ir no dzīvās funkcijas, klāt tikai
-- 'atbalstit'.

create or replace function public.slug_is_reserved(candidate text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select lower(coalesce(candidate, '')) = any (array[
    'lv', 'en', 'ru',
    'profils', 'coach', 'blog', 'admin', 'auth', 'dashboard',
    'kontakti', 'privatums', 'sikdatnes', 'lietosanas-noteikumi',
    'ka-tas-darbojas', 'par-mums', 'api',
    'baneri', 'tema', 'nozare', 'vieta', 'atbalstit',
    'pasakumi', 'specialistiem', 'llms-txt',
    'robots', 'robots-txt', 'sitemap', 'sitemap-xml',
    'favicon', 'favicon-ico', 'icon', 'apple-icon',
    'opengraph-image', 'manifest', 'next', '_next',
    'cenas', 'meklet', 'kursi', 'mentori', 'kouci', 'meistari',
    'pieteikties', 'registreties', 'iestatijumi', 'par',
    'retriti', 'meistarklases', 'kalendars'
  ]);
$$;
