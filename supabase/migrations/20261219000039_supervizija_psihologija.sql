-- =============================================================
-- Supervīzija pie nozares "Psiholoģija un terapija".
--
-- Jauna meistare (LSA sertificēta supervizore) to meklēja pie
-- psiholoģijas un neatrada: tēma bija pie "Koučings un mentorings".
-- Supervīziju Latvijā lielākoties sniedz psihologi, psihoterapeiti un
-- sociālā darba speciālisti. Slug nemainām, tāpēc profilos, kur tā jau
-- izvēlēta, nekas nepazūd.
-- =============================================================

update public.categories
   set sphere_slug = 'psihologija',
       sort_order = 7
 where slug = 'supervizija';
