-- Tēmā "Emocionālā inteliģence" ir tikai kouči un treneri (2026-12-10:
-- 4 profili, neviens psihologs). Nozarē "Psiholoģija un terapija" tā
-- visiem četriem profilā rādīja psiholoģiju, un psiholoģijas lapā parādījās
-- biznesa kouči. Pārceļam uz "Koučings un mentorings".
update public.categories set sphere_slug = 'koucings' where slug = 'emocionala-inteligence';
