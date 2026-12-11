-- Pasākumi parādās uzreiz pēc publicēšanas, bez administratora apstiprinājuma.
--
-- Organizatoram jau ir apstiprināts profils, otra pārbaude nav vajadzīga.
-- Ja nāk sūdzības, administrators pasākumu noņem (hidden_by_admin) vai dzēš.
-- Paliek: nevar pārcelt pasākumu uz cita profilu, nevar pats noņemt
-- administratora aizliegumu, ne vairāk kā 30 pasākumi vienam organizatoram.

alter table public.events alter column is_approved set default true;

update public.events set is_approved = true where not is_approved;

create or replace function public.protect_event_moderation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.role() is null
     or auth.role() = 'service_role'
     or public.is_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    -- Pret surogātu: ne vairāk kā 30 pasākumi vienam organizatoram
    if (select count(*) from public.events where coach_id = new.coach_id) >= 30 then
      raise exception 'Var pievienot ne vairāk kā 30 pasākumus. Izdzēs vecos.'
        using errcode = 'P0004';
    end if;
    new.hidden_by_admin := false;
    new.is_approved := true;
    return new;
  end if;

  new.coach_id := old.coach_id;
  new.hidden_by_admin := old.hidden_by_admin;
  new.is_approved := true;

  if old.hidden_by_admin and new.status = 'published' then
    raise exception 'Šo pasākumu noņēmis administrators. Raksti mums, ja tas ir kļūda.'
      using errcode = 'P0003';
  end if;

  return new;
end;
$$;
