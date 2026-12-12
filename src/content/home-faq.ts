import type { PriceFacts } from '@/lib/price-stats'

/**
 * Sākumlapas ievads un biežāk uzdotie jautājumi.
 *
 * Ievads divos teikumos atbild uz diviem jautājumiem, ar kuriem cilvēks
 * (un AI meklētājs) atnāk: kas tas ir un cik maksā. Cenas ir no pašu
 * profiliem (priceFacts), nevis izdomātas; ja profilu ar cenu ir par
 * maz, teksts skaitļus nesauc.
 */
export type HomeFaq = {
  title: string
  intro: (p: PriceFacts) => string
  items: (p: PriceFacts) => [string, string][]
}

export const HOME_FAQ: Record<string, HomeFaq> = {
  lv: {
    title: 'Biežāk uzdotie jautājumi',
    intro: (p) =>
      `MentorMe.lv ir Latvijas katalogs, kurā vienuviet atrodi mentorus, koučus, privātskolotājus un meistarus, kā arī viņu kursus, meistarklases un retrītus. ${
        p
          ? `Sesija pie speciālista visbiežāk maksā ${p.range}, vidēji ${p.median} €, un par cenu vienojies tieši ar viņu, bez komisijas.`
          : 'Cena katram speciālistam redzama profilā, un par to vienojies tieši ar viņu, bez komisijas.'
      }`,
    items: (p) => [
      [
        'Kas ir MentorMe.lv?',
        'MentorMe.lv ir Latvijas zināšanu un prasmju katalogs: mentori, kouči, privātskolotāji, treneri un meistari, kā arī kursi, meistarklases un retrīti klātienē vai tiešsaistē. Tu atrodi cilvēku pēc tēmas, vietas un cenas un raksti viņam tieši.',
      ],
      [
        'Cik maksā mentors vai koučs?',
        p
          ? `MentorMe.lv profilos viena sesija visbiežāk maksā ${p.range}, vidēji ${p.median} €. Biznesa un vadītāju koučings parasti ir dārgāks, privātstundas un dzīves koučings lētāki. MentorMe.lv no cenas neņem komisiju.`
          : 'Cenu katrs speciālists norāda savā profilā, un par to vienojies tieši ar viņu. MentorMe.lv no cenas neņem komisiju.',
      ],
      [
        'Kā notiek pirmā sesija?',
        'Pirmā saruna parasti ilgst 30 līdz 60 minūtes. Tu izstāsti, kur esi tagad un ko gribi sasniegt, speciālists pastāsta, kā strādā, un jūs vienojaties par ritmu, piemēram, reizi nedēļā vai reizi mēnesī. Daudzi piedāvā īsu iepazīšanās sarunu pirms sadarbības.',
      ],
      [
        'Kā izvēlēties īsto cilvēku?',
        'Sāc ar mērķi: ja tev trūkst pieredzes, meklē mentoru; ja zini, kas jādara, bet tas nenotiek, meklē kouču; ja gribi apgūt priekšmetu vai prasmi, meklē privātskolotāju. Profilā salīdzini pieredzi, kvalifikāciju, atsauksmes un cenu.',
      ],
      [
        'Vai nodarbības notiek klātienē vai tiešsaistē?',
        'Katrs speciālists profilā norāda, vai strādā klātienē, tiešsaistē vai abos veidos, un kurā pilsētā vai reģionā, piemēram, Rīgā vai visā Latvijā. Tiešsaistē var mācīties pie cilvēka no jebkuras pilsētas.',
      ],
    ],
  },
  en: {
    title: 'Frequently asked questions',
    intro: (p) =>
      `MentorMe.lv is a directory in Latvia where you find mentors, coaches, private tutors and craftspeople in one place, along with their courses, masterclasses and retreats. ${
        p
          ? `A session with a specialist most often costs ${p.range}, ${p.median} € on average, and you agree on the price directly with them, with no commission.`
          : 'Every specialist shows their price in their profile, and you agree on it directly with them, with no commission.'
      }`,
    items: (p) => [
      [
        'What is MentorMe.lv?',
        'MentorMe.lv is a knowledge and skills directory in Latvia: mentors, coaches, private tutors, trainers and craftspeople, plus courses, masterclasses and retreats, in person or online. You find a person by topic, place and price and write to them directly.',
      ],
      [
        'How much does a mentor or coach cost?',
        p
          ? `In MentorMe.lv profiles one session most often costs ${p.range}, ${p.median} € on average. Business and executive coaching usually costs more, private lessons and life coaching less. MentorMe.lv takes no commission.`
          : 'Every specialist states their price in their profile, and you agree on it directly with them. MentorMe.lv takes no commission.',
      ],
      [
        'How does the first session work?',
        'The first conversation usually lasts 30 to 60 minutes. You explain where you are now and what you want to achieve, the specialist explains how they work, and you agree on a rhythm, for example once a week or once a month. Many offer a short introductory call first.',
      ],
      [
        'How do I choose the right person?',
        'Start with your goal: if you lack experience, look for a mentor; if you know what to do but it is not happening, look for a coach; if you want to learn a subject or skill, look for a private tutor. Compare experience, qualifications, reviews and price in the profile.',
      ],
      [
        'Are sessions in person or online?',
        'Each specialist states in their profile whether they work in person, online or both, and in which city or region, for example Riga or all of Latvia. Online you can learn from someone in any city.',
      ],
    ],
  },
  ru: {
    title: 'Часто задаваемые вопросы',
    intro: (p) =>
      `MentorMe.lv является каталогом в Латвии, где в одном месте можно найти менторов, коучей, репетиторов и мастеров, а также их курсы, мастер-классы и ретриты. ${
        p
          ? `Сессия у специалиста чаще всего стоит ${p.range}, в среднем ${p.median} €, а о цене вы договариваетесь с ним напрямую, без комиссии.`
          : 'Цена каждого специалиста указана в профиле, а договариваетесь вы с ним напрямую, без комиссии.'
      }`,
    items: (p) => [
      [
        'Что такое MentorMe.lv?',
        'MentorMe.lv является каталогом знаний и навыков в Латвии: менторы, коучи, репетиторы, тренеры и мастера, а также курсы, мастер-классы и ретриты очно или онлайн. Вы находите человека по теме, месту и цене и пишете ему напрямую.',
      ],
      [
        'Сколько стоит ментор или коуч?',
        p
          ? `В профилях MentorMe.lv одна сессия чаще всего стоит ${p.range}, в среднем ${p.median} €. Бизнес-коучинг и коучинг руководителей обычно дороже, частные уроки и лайф-коучинг дешевле. MentorMe.lv не берёт комиссию.`
          : 'Каждый специалист указывает цену в своём профиле, и вы договариваетесь с ним напрямую. MentorMe.lv не берёт комиссию.',
      ],
      [
        'Как проходит первая сессия?',
        'Первый разговор обычно длится 30-60 минут. Вы рассказываете, где находитесь сейчас и чего хотите достичь, специалист объясняет, как работает, и вы договариваетесь о ритме, например раз в неделю или раз в месяц. Многие предлагают короткий ознакомительный разговор.',
      ],
      [
        'Как выбрать подходящего специалиста?',
        'Начните с цели: если не хватает опыта, ищите ментора; если знаете, что делать, но не получается, ищите коуча; если хотите освоить предмет или навык, ищите репетитора. Сравните в профиле опыт, квалификацию, отзывы и цену.',
      ],
      [
        'Занятия проходят очно или онлайн?',
        'Каждый специалист указывает в профиле, работает ли он очно, онлайн или в обоих форматах, и в каком городе или регионе, например в Риге или по всей Латвии. Онлайн можно учиться у человека из любого города.',
      ],
    ],
  },
}
