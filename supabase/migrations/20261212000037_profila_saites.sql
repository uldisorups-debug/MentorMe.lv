-- Publiskās saites profilā: Instagram, Facebook, LinkedIn, mājaslapa.
--
-- Daudziem meistariem Instagram ir galvenā vizītkarte. Atšķirībā no
-- coach_contacts tās redz visi profila apmeklētāji, arī neielogoti.
-- Ja speciālists saiti nepievieno, profilā nekas nerādās.
-- Glabājam pilnu https:// saiti, ko jau sakārtojis redaktors.

alter table public.coach_profiles
  add column instagram_url text
    check (instagram_url is null or (instagram_url ~ '^https://' and length(instagram_url) <= 300)),
  add column facebook_url text
    check (facebook_url is null or (facebook_url ~ '^https://' and length(facebook_url) <= 300)),
  add column linkedin_url text
    check (linkedin_url is null or (linkedin_url ~ '^https://' and length(linkedin_url) <= 300)),
  add column website_url text
    check (website_url is null or (website_url ~ '^https?://' and length(website_url) <= 300));
