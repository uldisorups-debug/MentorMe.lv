-- =============================================================
-- Konta dzēšana, kas atkal strādā, un aiziešanas iemesli.
-- Pareizais vārds atsauksmēs.
--
-- 1. Supabase tagad aizliedz `delete from storage.objects` ar trigeri
--    storage.protect_delete ("Direct deletion from storage tables is not
--    allowed"). Abas dzēšanas funkcijas to darīja, tāpēc neizdevās neviena
--    konta dzēšana: 2026-12-17 klientei trīs reizes "Neizdevās izdzēst
--    kontu". Failus jau pirms tam noņem lietotne caur Storage API
--    (removeAllUserFiles), tāpēc SQL tos vairs neaiztiek.
--
-- 2. Pirms dzēšanas cilvēks var (nav obligāti) pateikt, kāpēc aiziet.
--    Glabājam bez lietotāja id, vārda vai e-pasta: pēc dzēšanas tas nav
--    sasaistāms ne ar vienu, tāpēc VDAR dzēšanu netraucē.
--
-- 3. Atsauksmēs autora vārds nāca no profiles.display_name, ko reģistrējoties
--    ņem no e-pasta ("blumbergaevija"). Speciālistiem īstais vārds ir
--    profilā (coach_profiles.full_name): to rādām atsauksmēs, un
--    display_name turpmāk seko profila vārdam.
-- =============================================================


-- 2. Aiziešanas iemesli -----------------------------------------

create table public.account_deletion_feedback (
  id bigint generated always as identity primary key,
  reasons text[] not null default '{}',
  comment text check (comment is null or char_length(comment) <= 2000),
  had_public_profile boolean not null default false,
  created_at timestamptz not null default now()
);

comment on table public.account_deletion_feedback is
  'Kāpēc cilvēki dzēš kontu. Anonīmi: nav saites uz lietotāju.';

alter table public.account_deletion_feedback enable row level security;

-- Raksta tikai delete_own_account (security definer); lasa administrators
create policy "Administrators lasa aiziešanas iemeslus"
  on public.account_deletion_feedback
  for select to authenticated
  using (public.is_admin());

revoke all on public.account_deletion_feedback from anon;
revoke insert, update, delete on public.account_deletion_feedback from authenticated;


-- 1. + 2. Pašam savs konts --------------------------------------

drop function if exists public.delete_own_account();

create function public.delete_own_account(
  p_reasons text[] default '{}',
  p_comment text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  clean_reasons text[];
  clean_comment text := left(nullif(btrim(coalesce(p_comment, '')), ''), 2000);
begin
  if uid is null then
    raise exception 'Dzēšanai nepieciešama aktīva sesija';
  end if;

  select coalesce(array_agg(left(btrim(r), 100)), '{}')
    into clean_reasons
    from unnest(coalesce(p_reasons, '{}')) with ordinality as t(r, n)
   where n <= 10 and btrim(r) <> '';

  if cardinality(clean_reasons) > 0 or clean_comment is not null then
    insert into public.account_deletion_feedback (reasons, comment, had_public_profile)
    values (
      clean_reasons,
      clean_comment,
      exists (select 1 from public.coach_profiles c where c.user_id = uid and c.is_published)
    );
  end if;

  -- Kaskāde aiznes profiles -> coach_profiles -> kontaktus, rakstus,
  -- pasākumus un atsauksmes. Faili jau noņemti caur Storage API.
  delete from auth.users where id = uid;
end;
$$;

revoke execute on function public.delete_own_account(text[], text) from public, anon;
grant execute on function public.delete_own_account(text[], text) to authenticated;


-- 1. Administrators dzēš citu -----------------------------------

create or replace function public.admin_delete_user(
  target_id uuid,
  target_label text default null,
  reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  my_name text;
begin
  if not public.is_admin() then
    raise exception 'Šo darbību drīkst veikt tikai administrators';
  end if;

  if target_id = me then
    raise exception 'Sevi caur šo dzēst nevar, lieto konta iestatījumus';
  end if;

  -- Citu administratoru dzēst nevar, kamēr viņam nav noņemtas tiesības
  if (select p.is_admin from public.profiles p where p.id = target_id) then
    raise exception 'Vispirms noņem administratora tiesības';
  end if;

  select p.display_name into my_name from public.profiles p where p.id = me;

  insert into public.admin_actions
    (admin_id, admin_name, action, target_table, target_id, target_label, reason)
  values
    (me, my_name, 'delete_user', 'auth.users', target_id::text, target_label, reason);

  -- Faili jau noņemti caur Storage API (removeAllUserFiles)
  delete from auth.users where id = target_id;
end;
$$;


-- 3. Vārds atsauksmēs -------------------------------------------

create or replace view public.reviews_public
with (security_invoker = off) as
  select
    r.id,
    r.coach_id,
    r.rating,
    r.body,
    r.created_at,
    case
      when r.is_anonymous then null
      else coalesce(nullif(btrim(c.full_name), ''), p.display_name)
    end as author_name
  from public.reviews r
  left join public.profiles p on p.id = r.client_id
  left join public.coach_profiles c on c.user_id = r.client_id
  where r.is_visible;

grant select on public.reviews_public to anon, authenticated;

-- display_name seko profila vārdam (izvēlnē augšā, administrācijā)
create function public.sync_display_name()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if nullif(btrim(new.full_name), '') is not null then
    update public.profiles
       set display_name = btrim(new.full_name)
     where id = new.user_id
       and display_name is distinct from btrim(new.full_name);
  end if;
  return new;
end;
$$;

revoke execute on function public.sync_display_name() from public, anon, authenticated;

create trigger coach_profiles_sync_display_name
  after insert or update of full_name on public.coach_profiles
  for each row execute function public.sync_display_name();

-- Esošie profili, kuros vārds atšķiras
update public.profiles p
   set display_name = btrim(c.full_name)
  from public.coach_profiles c
 where c.user_id = p.id
   and nullif(btrim(c.full_name), '') is not null
   and p.display_name is distinct from btrim(c.full_name);
