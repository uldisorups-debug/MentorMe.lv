# SEO melnraksti, 2026. gada decembris

Datubāzē nekas nav ierakstīts. Katrs fails: augšā `slug`, `title`, `excerpt`
(meta apraksts, 120-160 zīmes), `keyword`, piezīmes; zemāk raksta teksts
markdown, tāds, kāds tas būtu `posts.content`.

Visās saitēs pārbaudīts, ka raksts, tēma (`/tema/...`) vai nozare
(`/nozare/...`) eksistē. BUJ sadaļa "## Biežāk uzdotie jautājumi" ar
`**Jautājums?**` un atbildi nākamajā rindā (to nolasa `src/lib/post-faq.ts`).

Cenas: no MentorMe.lv profiliem 2026. gada decembrī (bez fona profiliem,
sākumcena 1-300 €). Pārējās cenas un nosacījumi pārbaudīti publiskos avotos 2026. gada decembrī (NVD, NVA, VIAA, LV portāls, OpenAI, sporta klubu un speciālistu cenrāži).

## 5. Uzlabotie raksti (11 + izdegšana 6. punktā)

| Slug | Atslēgvārds | Galvenās izmaiņas |
|---|---|---|
| cik-maksa-koucs-mentors-latvija | koučs cena | Jauni skaitļi (decembris), tabula pa veidiem, kopējās izmaksas |
| chatgpt-latviski-ka-izmantot-darba | chatgpt latviski | Tieša atbilde, "kā sākt latviski", ChatGPT Plus cena |
| ka-uzrakstit-cv-paraugs | cv paraugs | Virsraksts sākas ar "CV paraugs", paraugs bez pieredzes |
| trauksme-ka-tikt-gala | trauksme | Tieša atbilde, cenas, līdz 10 valsts apmaksātas konsultācijas |
| ka-izveleties-psihologu | psihologs rīgā | Sadaļa "psihologs vai psihoterapeits", cenas, Rīga |
| gramatvedibas-kursi-ka-klut-par-gramatvedi | grāmatvedības kursi | Kursu apjoms un NVA atbalsts |
| meditacija-iesacejiem-nemierigs-prats | meditācija | Nodarbību cenas, saite uz retrītiem |
| emocionala-inteligence-darba | emocionālā inteliģence | Tieša atbilde, cenas |
| excel-kursi-ko-iemacities | excel kursi | Cenas no profiliem |
| maksliga-intelekta-apmacibas-uznemumam | mākslīgā intelekta kursi | Virsraksts sākas ar atslēgvārdu, jaunas cenas |
| personigais-treneris-ka-izveleties | fitnesa treneris | Sadaļa "personīgais vai fitnesa treneris", Rīgas cena ap 40 €/st |

## 6. Apvienotie raksti (pāradresācijas sagatavotas, izslēgtas)

| Paliek | Tiek apvienoti un pāradresēti (301) |
|---|---|
| ka-atrast-mentoru | mentoru-programmas-latvija-bezmaksas-mentorings, kur-atrast-mentoru-koucu-privatskolotaju-latvija |
| koucs-kas-tas-ir-un-ka-izveleties-koucu | koucings-latvija-veidi, biznesa-mentors-vai-biznesa-koucs |
| izdegsana-darba-kouc-vai-psihologs | stress-darba-ka-mazinat |

Annas Lieckalniņas raksts `kapec-nevaru-atslabt-pat-tad-kad-darba-diena-beigusies`
netiek apvienots (speciālista teksts).

## 7. Jauni raksti

- psihoterapeits-ka-izveleties-cenas (psihoterapeits)
- uztura-specialists-kad-iet-cik-maksa (uztura speciālists; MentorMe.lv nav uztura tēmas, saites uz sportu)
- karjeras-konsultants-ko-dara-cik-maksa (karjeras konsultants)

## Kas notiks pēc tava "jā"

1. Vietas ar "(jāpārbauda)" pārbaudītas un izlabotas.
2. Datubāzē: 11 + 3 rakstiem jauns `title`, `excerpt`, `content`; 3 jauni
   raksti ar MentorMe.lv parakstu; 5 apvienotie raksti `status = 'draft'`.
3. Kodā: `MERGED_POSTS_ACTIVE = true` (src/content/merged-posts.ts), lai
   ieslēgtu 301 un tēmu lapu saites.
4. Angļu un krievu tulkojumi mainītajiem rakstiem kļūs novecojuši:
   tos vai nu pārtulko no jaunā teksta, vai atstāj līdz nākamajai reizei.
