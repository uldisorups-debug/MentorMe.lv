/**
 * Īsie <title> MentorMe.lv rakstiem, kuru virsraksts ir garāks par 60
 * zīmēm un kuru nevar saīsināt pie dabiskas robežas (kola, iekavas).
 *
 * Atslēga ir pilns virsraksts, kāds tas ir datubāzē. Ja virsrakstu
 * datubāzē maina, īsais vairs netiek lietots, un nostrādā parastā
 * saīsināšana (seo-title.ts). H1 un Open Graph paliek pilni.
 *
 * Speciālistu rakstiem īsos virsrakstus neveidojam: tas ir viņu teksts.
 */
export const POST_SEO_TITLES: Record<string, string> = {
  // lv
  'Stress darbā: 7 veidi, kā to mazināt, un kad meklēt palīdzību': 'Stress darbā: 7 veidi, kā to mazināt',
  'Disciplīna un veselība: kāpēc tev vajag atbalstu mentālajai, garīgajai un fiziskajai veselībai': 'Disciplīna un veselība: kāpēc vajag atbalstu',
  'ICF sertifikācija: ko nozīmē ACC, PCC un MCC un vai koučam tā vajadzīga': 'ICF sertifikācija: ACC, PCC un MCC skaidrojums',
  'Pieredzes prakse: kāpēc no cilvēka pieredzes iemācās ātrāk nekā no grāmatas': 'Pieredzes prakse: kāpēc no cilvēka mācās ātrāk',
  'Darba intervija: 10 biežākie jautājumi un kā uz tiem atbildēt': 'Darba intervija: 10 jautājumi un atbildes',
  'Jauns vadītājs: 7 izaicinājumi pirmajā gadā un kā vadītāju koučs palīdz': 'Jauns vadītājs: 7 izaicinājumi pirmajā gadā',
  'Pārdošanas apmācības: kā izvēlēties treneri, lai rezultāts paliktu arī pēc semināra': 'Pārdošanas apmācības: kā izvēlēties treneri',
  'Prokrastinācija: kāpēc atliec darbus uz vēlāk un kā beidzot sākt': 'Prokrastinācija: kā beigt atlikt darbus',
  'Kā sākt runāt angliski, ja gadiem mācies, bet sarunā sastingsti': 'Kā sākt runāt angliski, ja sarunā sastingsti',
  'Meditācija iesācējiem: 5 vienkāršas prakses nemierīgam prātam': 'Meditācija iesācējiem: 5 vienkāršas prakses',
  'Attiecību krīze: kā rīkoties un kad meklēt attiecību kouču vai pāru terapeitu': 'Attiecību krīze: kā rīkoties un kur meklēt palīdzību',
  'Komunikācija attiecībās: kā runāt ar partneri, lai saprastu viens otru': 'Komunikācija attiecībās: kā runāt ar partneri',
  'Kā izvēlēties psihologu: 7 jautājumi pirms pirmās konsultācijas': 'Kā izvēlēties psihologu: 7 jautājumi',
  'Trauksme: kā tikt galā ar nemieru ikdienā un kad meklēt palīdzību': 'Trauksme: kā tikt galā ar nemieru ikdienā',
  'Atgriešanās darbā pēc izdegšanas: 8 nedēļu plāns un kas palīdz': 'Atgriešanās darbā pēc izdegšanas: 8 nedēļu plāns',
  'Uzņēmēja un vadītāja izdegšana: pazīmes un 6 soļi, kad viss ir uz tevis': 'Uzņēmēja un vadītāja izdegšana: ko darīt',
  'Izdegšanas tests: 15 jautājumi, lai saprastu, cik tālu esi': 'Izdegšanas tests: 15 jautājumi pašpārbaudei',
  'Pašnodarbinātais 2027. gadā: nodokļi, reģistrācija un režīma izvēle': 'Pašnodarbinātais 2027: nodokļi un reģistrācija',

  // en
  'Learning from experience: why you learn faster from a person than from a book': 'Learning from experience: why people teach faster',
  'Discipline and health: why you need support for your mental, spiritual and physical health': 'Discipline and health: why support matters',
  'How to find a mentor: 7 steps so you do not have to grow alone': 'How to find a mentor: 7 steps',
  'Burnout at work: when a coach can help and when you need a psychologist': 'Burnout at work: coach or psychologist?',
  'Sales training: how to choose a trainer so the results last after the seminar': 'Sales training: how to choose a trainer',
  'New manager: 7 first-year challenges and how a leadership coach helps': 'New manager: 7 first-year challenges',
  'How to start speaking English when you have studied for years but freeze in conversation': 'How to start speaking English with confidence',
  'Job interview: the 10 most common questions and how to answer them': 'Job interview: 10 common questions and answers',
  'Coaching in Latvia: 5 types of coaching and which one is right for you': 'Coaching in Latvia: 5 types and how to choose',
  'ICF certification: what ACC, PCC and MCC mean and whether a coach needs it': 'ICF certification: ACC, PCC and MCC explained',
  'Life coach: when it helps and what happens in the first session': 'Life coach: when it helps and the first session',
  'Relationship crisis: what to do and when to see a relationship coach or couples therapist': 'Relationship crisis: what to do and where to get help',
  'Procrastination: why you put things off and how to finally get started': 'Procrastination: how to stop putting things off',
  'Meditation for beginners: 5 simple practices for a restless mind': 'Meditation for beginners: 5 simple practices',
  'Psychology courses: what to choose and how to become a psychologist in Latvia': 'Psychology courses in Latvia: what to choose',
  'Latvian sauna ritual: how it works and what to expect the first time': 'Latvian sauna ritual: what to expect',
  'Anxiety: how to cope with everyday worry and when to seek help': 'Anxiety: how to cope with everyday worry',
  'SEO for a small business: how to show up on Google without spending much': 'SEO for a small business: get found on Google',
  'Numerology: what it is and what to expect from a consultation': 'Numerology: what it is and what a consultation is',
  'Time management: how to get the important things done without overload': 'Time management: get the important things done',
  'Public speaking: how to overcome nerves and speak with confidence': 'Public speaking: how to overcome nerves',
  'How to find your calling when you do not know what you want in life': 'How to find your calling in life',
  'Creative block: how to get your inspiration back and start creating again': 'Creative block: how to get your inspiration back',

  // ru
  'Практика опыта: почему у человека учатся быстрее, чем по книге': 'Практика опыта: почему у человека учатся быстрее',
  'Дисциплина и здоровье: зачем вам поддержка ментального, духовного и физического здоровья': 'Дисциплина и здоровье: зачем нужна поддержка',
  'Выгорание на работе: когда поможет коуч, а когда нужен психолог': 'Выгорание на работе: коуч или психолог?',
  'Тренинги по продажам: как выбрать тренера, чтобы результат остался и после семинара': 'Тренинги по продажам: как выбрать тренера',
  'Новый руководитель: 7 вызовов первого года и как помогает коуч для руководителей': 'Новый руководитель: 7 вызовов первого года',
  'Собеседование: 10 самых частых вопросов и как на них отвечать': 'Собеседование: 10 частых вопросов и ответы',
  'Стресс на работе: 7 способов его снизить и когда искать помощь': 'Стресс на работе: 7 способов его снизить',
  'Сертификация ICF: что означают ACC, PCC и MCC и нужна ли она коучу': 'Сертификация ICF: что такое ACC, PCC и MCC',
  'Кризис в отношениях: что делать и когда искать коуча по отношениям или семейного терапевта': 'Кризис в отношениях: что делать и где искать помощь',
  'Прокрастинация: почему вы откладываете дела на потом и как наконец начать': 'Прокрастинация: как перестать откладывать дела',
  'Как заговорить по-английски, если учите язык годами, но в разговоре теряетесь': 'Как заговорить по-английски уверенно',
  'Медитация для начинающих: 5 простых практик для беспокойного ума': 'Медитация для начинающих: 5 простых практик',
  'Как делегировать работу, если кажется, что сам сделаешь быстрее': 'Как делегировать работу руководителю',
  'Что малый бизнес может автоматизировать с помощью ИИ уже в этом месяце': 'Автоматизация с ИИ для малого бизнеса',
  'Курсы психологии: что выбрать и как стать психологом в Латвии': 'Курсы психологии в Латвии: что выбрать',
  'ChatGPT на работе: как использовать его на русском и латышском (10 примеров)': 'ChatGPT на работе: 10 примеров на русском',
  'Тревога: как справляться с беспокойством в повседневной жизни и когда искать помощь': 'Тревога: как справляться с беспокойством',
  'SEO для малого бизнеса: как попасть в Google без больших денег': 'SEO для малого бизнеса: как попасть в Google',
  'Instagram для бизнеса: как получать клиентов без платной рекламы': 'Instagram для бизнеса: клиенты без рекламы',
  'Одиночество: как с ним справиться и снова почувствовать принадлежность': 'Одиночество: как с ним справиться',
  'Как написать профиль специалиста, который привлекает клиентов': 'Как написать профиль специалиста',
  'Постановка целей: как поставить цель, которую вы действительно достигнете': 'Постановка целей: как поставить достижимую цель',
  'Сплочение команды: как создать команду, которая работает вместе': 'Сплочение команды: как создать сильную команду',
  'Публичные выступления: как справиться с волнением и говорить уверенно': 'Публичные выступления: как справиться с волнением',
  'Общение в отношениях: как говорить с партнёром, чтобы понимать друг друга': 'Общение в отношениях: как говорить с партнёром',
  'Как найти своё призвание, если не знаешь, чего хочешь от жизни': 'Как найти своё призвание в жизни',
  'Творческий блок: как вернуть вдохновение и снова начать творить': 'Творческий блок: как вернуть вдохновение',
}

/** Īsais virsraksts, ja tāds ir, citādi pats virsraksts. */
export function postSeoTitle(title: string): string {
  return POST_SEO_TITLES[title.replace(/\s+/g, ' ').trim()] ?? title
}
