import type { TopicGuide } from './topic-guides.ts'

/**
 * Tēmu ievadi angliski. Atslēgas tās pašas kā TOPIC_GUIDES.
 * Saites uz speciālistu rakstiem, kas ir tikai latviski, atzīmētas ar "(in Latvian)".
 */

const KOUCS_RAKSTS: [string, string] = [
  'koucs-kas-tas-ir-un-ka-izveleties-koucu',
  'What is a coach and how to choose one in Latvia',
]
const CENAS_KOUCS: [string, string] = [
  'cik-maksa-koucs-mentors-latvija',
  'How much a coach or mentor costs in Latvia',
]
const CENAS_STUNDAS: [string, string] = [
  'cik-maksa-privatstundas-riga-latvija',
  'How much private lessons cost in Riga and Latvia',
]

export const TOPIC_GUIDES_EN: Record<string, TopicGuide> = {
  'nozare/koucings': {
    title: 'How to choose a coach or mentor',
    body: [
      'A coach uses questions to help you reach a decision yourself and stick to it. A mentor shares their own experience and tells you what they would do in your place. If you know where you want to go but not how to get there, look for a mentor. If you are not sure what you really want, start with a coach.',
      'This page lists business, executive and life coaches, as well as mentors with experience in their field. Each profile shows the price, city, certification and whether sessions take place in person or online. Most offer a short introductory call before you agree to work together.',
    ],
    faq: [
      ['How much does a coaching session cost in Latvia?', 'In MentorMe.lv profiles a coaching session costs from 15 to 180 euros, most often around 50 euros. The price depends on the coach’s certification, specialisation and session length.'],
      ['Does a coach need to be certified?', 'The law does not require it. ICF or similar certification shows that the coach has trained and completed a set number of hours. You can filter the list to show certified coaches.'],
      ['How many sessions do I need?', 'For a specific goal, six to twelve sessions, one every two weeks, are usually enough.'],
    ],
    posts: [['jauns-vaditajs-vaditaju-koucings', 'New managers and executive coaching'], KOUCS_RAKSTS, CENAS_KOUCS, ['ka-atrast-mentoru', 'How to find a mentor: 7 steps'], ['ka-klut-par-koucu-latvija', 'How to become a coach in Latvia'], ['merku-izvirzisana-smart-merki', 'Goal setting: SMART goals']],
  },
  'tema/kouc-bizness': {
    title: 'When a business owner needs a business coach',
    body: [
      'Business coaching means regular conversations with someone who helps a business owner or manager see where the company is losing time and money and decide what to change. The coach does not run the business for you. They ask the questions you do not ask yourself and, next time, ask what has been done.',
      'People most often come to a business coach in three situations: the company is growing faster than the owner can keep up, profit has stalled, or the manager does everything alone and never gets to strategy. If you need specific advice from someone who knows your industry, look for a business mentor.',
    ],
    faq: [
      ['How much does a business coach cost?', 'In MentorMe.lv profiles a business coaching session most often costs from 50 to 180 euros. Prices for company programmes are set individually.'],
      ['How is a business coach different from a consultant?', 'A consultant studies the situation and hands you a ready-made solution. A coach helps you find and implement it yourself, so the result lasts after the collaboration ends.'],
      ['Can business coaching take place online?', 'Yes, most coaches work both in person and online. The format is shown in each profile.'],
    ],
    posts: [CENAS_KOUCS, ['ka-sakt-biznesu-latvija-biznesa-mentors', '7 questions for a business mentor'], KOUCS_RAKSTS, ['ka-pacelt-cenas-nezaudejot-klientus', 'How to raise prices without losing clients']],
  },
  'tema/kouc-vadiba': {
    title: 'Executive coaching: who it is for',
    body: [
      'Executive coaching is for people who lead a team and whose decisions affect others: company directors, heads of department and those who have just become managers. Sessions cover delegation, difficult conversations with staff, priorities and the manager’s own workload.',
      'It is often paid for by the employer, and at the start three parties agree on the goals: the manager, their own manager and the coach. What is said in sessions stays confidential.',
    ],
    faq: [
      ['How long does executive coaching last?', 'Usually three to six months, with a session every two or three weeks.'],
      ['Does a new manager need a coach?', 'The first year as a manager is when a coach helps most: you have to learn to lead former colleagues and stop doing everything yourself.'],
      ['How do I choose an executive coach?', 'Check whether the coach has worked with managers at your level and book an introductory call. After 20 minutes it is usually clear whether you get on.'],
    ],
    posts: [['jauns-vaditajs-vaditaju-koucings', 'New manager: 7 challenges in the first year'], KOUCS_RAKSTS, CENAS_KOUCS, ['ka-deleget-darbu-vaditajam', 'How to delegate work'], ['emocionala-inteligence-darba', 'Emotional intelligence at work'], ['konflikti-darba-ka-risinat', 'Conflict at work: how to resolve it'], ['publiska-runa-ka-parvaret-uztraukumu', 'Public speaking: how to overcome nerves'], ['komandas-saliedesana-vaditajam', 'Team building for managers']],
  },
  'tema/kouc-dzive': {
    title: 'What a life coach does',
    body: [
      'A life coach helps you get clear about what you want to change and take the first steps: a career change, your relationship with yourself, habits, the balance between work and the rest of life. A coach works with the present and the future. They do not treat or analyse the past.',
      'If you have long-lasting anxiety, low mood or burnout, see a psychologist or doctor first. A coach is useful when you have the energy but lack direction or discipline.',
    ],
    faq: [
      ['How is a life coach different from a psychologist?', 'A psychologist works with emotional difficulties and their causes. A coach works with goals and how to reach them.'],
      ['How much does a life coach cost?', 'In MentorMe.lv profiles a session costs from 15 euros, most often around 50 euros. Some coaches who are still building up practice hours work free of charge.'],
      ['Can I work with a coach online?', 'Yes. Online life coaching works just as well as in person, and it lets you choose a coach from anywhere in Latvia.'],
    ],
    posts: [['stress-darba-ka-mazinat', 'Stress at work: 7 ways to reduce it'], ['ka-mainit-profesiju-karjeras-maina', 'How to change careers: four steps'], ['izdegsana-darba-kouc-vai-psihologs', 'When a coach helps and when you need a psychologist'], CENAS_KOUCS, ['prokrastinacija-ka-beigt-atlikt-darbus', 'Procrastination: how to finally start'], ['attiecibu-krize-attiecibu-koucs-vai-paru-terapeits', 'Relationship crisis: relationship coach or couples therapist'], ['ka-celt-pasapzinu-un-pasvertejumu', 'How to build self-confidence and self-esteem'], ['vientuliba-ka-tikt-gala', 'Loneliness: how to cope with it'], ['ka-atrast-savu-aicinajumu', 'How to find your calling'], ['merku-izvirzisana-smart-merki', 'Goal setting: SMART goals']],
  },
  'nozare/nauda': {
    title: 'Business mentors, consultants and courses',
    body: [
      'This page lists people who teach and advise on running a business, sales, marketing, finance, accounting and careers. Some work as mentors and share their experience as entrepreneurs. Others run courses and training for teams.',
      'If you are just starting out, look for a mentor who has built a business in your industry. If the business is already running and you need to sort out one area, such as sales or financial records, look for a specialist in that area.',
    ],
    faq: [
      ['How much does a business mentor cost?', 'In MentorMe.lv profiles a consultation costs from 29 euros, most often around 90 to 100 euros. Some mentors offer the first conversation free of charge.'],
      ['Where can I find a mentor to start a business?', 'Choose the topic "Starting a Business" and write directly to the person whose experience is closest to your idea.'],
      ['Is there training for a company team?', 'Yes. Several trainers run sales, management and marketing training in companies. Agree on the content and price directly with the trainer.'],
    ],
    posts: [['naudas-plusma-mazam-uznemumam', 'Cash flow for a small business'], ['marketings-mazam-uznemumam-maza-budzeta', 'Marketing for a small business on a small budget'], ['ka-sakt-biznesu-latvija-biznesa-mentors', 'How to start a business in Latvia: 7 questions for a mentor'], CENAS_KOUCS, ['ka-pacelt-cenas-nezaudejot-klientus', 'How to raise prices without losing clients'], ['gramatvediba-mazam-uznemumam-pasam-vai-gramatvedim', 'Accounting: do it yourself or hire an accountant'], ['biznesa-plans-ka-uzrakstit', 'Business plan: how to write one']],
  },
  'tema/bizness': {
    title: 'Business and leadership mentors and training',
    body: [
      'The business and leadership topic brings together entrepreneurs, managers and consultants who help put a company’s processes, team and strategy in order. Their clients include owners who want to grow and managers who need an outside view.',
      'Before you write, put into words one question you want to solve. "How do I increase turnover" is too broad. "Why don’t clients buy a second time" is a question a mentor can answer in one conversation.',
    ],
    faq: [
      ['How do I choose a business mentor?', 'Choose someone who has done what you want to do, and done it recently. In fast-changing industries, experience older than ten years may no longer apply.'],
      ['How often should I meet a mentor?', 'One conversation a month is usually enough. Between conversations you act, and next time you discuss what worked.'],
      ['Can a mentor help with a business plan?', 'Yes. A mentor will not write it for you, but will tell you which assumptions in your plan are unrealistic.'],
    ],
    posts: [['mentoru-programmas-latvija-bezmaksas-mentorings', 'Mentoring programmes in Latvia: free and paid'], ['pardosanas-apmacibas-ka-izveleties-treneri', 'Sales training: how to choose a trainer'], ['ka-sakt-biznesu-latvija-biznesa-mentors', '7 questions for a business mentor'], ['ka-atrast-mentoru', 'How to find a mentor: 7 steps'], ['ka-pacelt-cenas-nezaudejot-klientus', 'How to raise prices without losing clients'], ['ka-deleget-darbu-vaditajam', 'How to delegate work'], ['aukstie-zvani-pardosana-pa-telefonu', 'Cold calling and selling by phone'], ['biznesa-plans-ka-uzrakstit', 'Business plan: how to write one'], ['pirmais-darbinieks-mazam-uznemumam', 'Your first employee in a small business'], ['komandas-saliedesana-vaditajam', 'Team building for managers']],
  },
  'nozare/skola': {
    title: 'Private tutors for school subjects and exams',
    body: [
      'A private tutor helps when a topic slipped past in class or an exam is coming up. In a one-to-one lesson the tutor sees exactly where the student gets lost and explains that, rather than the whole topic from the beginning.',
      'It is best to start preparing for an exam several months ahead, with one or two lessons a week. Two to four lessons are often enough to fill a gap in one topic. Each profile shows the price and whether the tutor teaches in person or online.',
    ],
    faq: [
      ['How much does a private lesson cost?', 'In MentorMe.lv profiles a private lesson most often costs from 15 to 50 euros. The price depends on the subject, the grade and the tutor’s experience.'],
      ['Can a private tutor teach online?', 'Yes. Many teach maths, languages and other theoretical subjects online with a shared screen.'],
      ['How do I choose a private tutor?', 'Ask how the tutor checks what the student already knows, and book one trial lesson before paying for several.'],
    ],
    posts: [CENAS_STUNDAS, ['privatskolotajs-matematika-centralizetais-eksamens', 'Maths tutor before the exam'], ['ka-klut-par-privatskolotaju-pirmie-skoleni', 'How to become a private tutor'], ['ka-efektivi-macities-eksameniem', 'How to study effectively for exams'], ['ka-atrast-korepetitoru-privatskolotaju-bernam', 'How to find a tutor for your child'], ['ka-izveleties-profesiju-pec-vidusskolas', 'How to choose a career after secondary school']],
  },
  'nozare/tehnologijas': {
    title: 'Technology mentors and tutors',
    body: [
      'Here you will find programmers, web developers and people skilled in artificial intelligence and digital tools who teach one-to-one or run courses. Some help beginners understand the basics, others work with companies that want to introduce new tools.',
      'The fastest way to learn programming is to build your own project together with someone who does it every day. A mentor shows you where your code is needlessly complicated and tells you what to learn next.',
    ],
    faq: [
      ['How much does a private programming lesson cost?', 'In MentorMe.lv profiles a technology lesson costs from 25 euros, most often around 40 euros.'],
      ['Can I learn to code with no prior knowledge?', 'Yes. With one or two lessons a week and regular work on your own, you can build your first simple project within a few months.'],
      ['Where can I find someone to teach me to use AI at work?', 'Choose the topic "Artificial Intelligence". Several tutors run both one-to-one lessons and training for teams.'],
    ],
    posts: [['maksliga-intelekta-apmacibas-uznemumam', 'AI training for employees'], CENAS_STUNDAS, ['ka-iemacities-programmet-no-nulles', 'How to learn to code from scratch'], ['automatizacija-mazam-uznemumam-ar-mi', 'What a small business can automate with AI'], ['chatgpt-latviski-ka-izmantot-darba', 'ChatGPT in Latvian: 10 examples for work'], ['seo-mazam-uznemumam', 'SEO for a small business: how to show up on Google']],
  },
  'tema/mi': {
    title: 'Artificial intelligence training and mentors',
    body: [
      'AI tools save hours at work if you know how to ask them and where they cannot be trusted. This page lists people who teach this in practice: how to write prompts, how to automate repetitive work and how to introduce the tools in a team.',
      'In a one-to-one lesson you work with your own tasks and documents rather than generic examples. For companies, tutors run training for the whole team.',
    ],
    faq: [
      ['Do I need technical knowledge for AI training?', 'No. Most lessons are designed for people who work with text, numbers and clients, not for programmers.'],
      ['How long does it take to learn to use AI at work?', 'You can learn the basics in two to three lessons. After that the skill grows by using the tools every day.'],
      ['Is there training for companies?', 'Yes. Agree on the content, length and price directly with the tutor.'],
    ],
    posts: [['maksliga-intelekta-apmacibas-uznemumam', 'AI training: how to introduce AI in a company'], ['automatizacija-mazam-uznemumam-ar-mi', 'What a small business can automate with AI'], ['chatgpt-latviski-ka-izmantot-darba', 'ChatGPT in Latvian: 10 examples for work']],
  },
  'vieta/riga': {
    title: 'Mentors, coaches and private tutors in Riga',
    body: [
      'Riga has the widest choice: business and life coaches, mentors, private tutors, language teachers and craft masters. Many work both in person in Riga and online, so you can change the format from week to week.',
      'If meeting in person is not essential, also look at people from other parts of Latvia. Online lessons are often cheaper, and the choice becomes several times larger.',
    ],
    faq: [
      ['How much does a private lesson cost in Riga?', 'In MentorMe.lv profiles a private lesson most often costs from 15 to 50 euros. Prices in Riga are usually higher than in the regions.'],
      ['Where can I find a business coach in Riga?', 'On this page choose the topic "Business Coaching". Each profile shows the price and whether the coach meets in person.'],
      ['Can we meet in person?', 'Yes. The profile shows whether the person works in person, online or both. You agree on the place between yourselves.'],
    ],
    posts: [CENAS_STUNDAS, CENAS_KOUCS, ['ka-atrast-korepetitoru-privatskolotaju-bernam', 'How to find a tutor for your child'], ['ka-izveleties-psihologu', 'How to choose a psychologist']],
  },
  'tema/marketings': {
    title: 'Marketing mentors and training',
    body: [
      'The marketing topic brings together people who create ads, content and sales funnels every day and teach others to do it. Their clients include small business owners who do their own marketing and marketers who want to grow.',
      'The most useful lesson is one where you work on your own business: your website, your ads and your numbers. Before you write, find out how much you currently spend and how many clients it brings. The mentor can start straight away with that.',
    ],
    faq: [
      ['Where should a small business start with marketing?', 'With one channel where your clients already are and one clear offer. A mentor helps you choose the channel and avoid splitting the budget across five at once.'],
      ['Can I learn marketing on my own?', 'The basics, yes. A mentor shortens the path by showing which mistakes cost the most in your industry.'],
      ['Is there marketing training for a team?', 'Yes. Several trainers run training in companies. Agree on the content and price directly with the trainer.'],
    ],
    posts: [['marketings-mazam-uznemumam-maza-budzeta', 'Marketing for a small business: a 90-day plan'], CENAS_KOUCS, ['facebook-instagram-reklama-mazam-uznemumam', 'Facebook and Instagram ads for a small business'], ['majaslapa-mazam-uznemumam-cena', 'A website for a small business: cost and first steps'], ['seo-mazam-uznemumam', 'SEO for a small business: how to show up on Google'], ['instagram-uznemumam-bez-reklamas', 'Instagram for business without paid ads']],
  },
  'tema/pardosana': {
    title: 'Sales training and courses',
    body: [
      'You cannot learn sales from a book. You learn it in conversations with clients and with someone who tells you afterwards where the conversation went wrong. This page lists sales trainers and managers who teach one-to-one and run training for teams.',
      'For companies, training is usually built around real situations: cold calls, price negotiations, objections and closing the deal. One-to-one work focuses on one person and their clients.',
    ],
    faq: [
      ['How long does sales training last?', 'From a one-day seminar to a programme of several months with regular sessions. Lasting results come from a programme where you have to apply what you learned between sessions.'],
      ['Can sales training be adapted to our industry?', 'Yes. Before the training the trainer finds out what you sell and to whom, and takes examples from your daily work.'],
      ['How do I choose a sales trainer?', 'Ask what they have sold themselves and in which industry. A good trainer has done sales, not just taught it.'],
    ],
    posts: [['pardosanas-apmacibas-ka-izveleties-treneri', 'Sales training: how to choose a trainer'], ['ka-pacelt-cenas-nezaudejot-klientus', 'How to raise prices without losing clients'], ['aukstie-zvani-pardosana-pa-telefonu', 'Cold calling and selling by phone']],
  },
  'tema/finanses': {
    title: 'Financial consultants and mentors',
    body: [
      'The finance topic brings together people who help you understand a company’s cash flow, budget and pricing, and put personal finances in order. For a business owner this usually means answering the question of why turnover is growing but there is no money in the account.',
      'Bring your income and expenses for the last few months to the first conversation. Without numbers the conversation stays general. In Latvia only licensed advisers may give investment advice, so find out exactly what the person works with.',
    ],
    faq: [
      ['What does a finance mentor do for a business?', 'Helps you build a budget, understand profit by product and plan cash flow so that tax and pay days bring no surprises.'],
      ['Is a financial consultant the same as an accountant?', 'No. An accountant records what has already happened. A financial consultant helps you plan what will happen.'],
      ['How much does a financial consultation cost?', 'In MentorMe.lv profiles a business or finance consultation costs from 29 euros, most often around 90 to 100 euros.'],
    ],
    posts: [['naudas-plusma-mazam-uznemumam', 'Cash flow: why there is profit but no money'], CENAS_KOUCS, ['ka-pacelt-cenas-nezaudejot-klientus', 'How to raise prices without losing clients'], ['gramatvediba-mazam-uznemumam-pasam-vai-gramatvedim', 'Accounting: do it yourself or hire an accountant'], ['personigas-finanses-budzets-uzkrajumi', 'Personal finance: budget and savings'], ['gramatvedibas-kursi-ka-klut-par-gramatvedi', 'Accounting courses: how to become an accountant'], ['biznesa-plans-ka-uzrakstit', 'Business plan: how to write one']],
  },
  'tema/gramatvediba': {
    title: 'Accounting consultations and training',
    body: [
      'An accounting consultation is useful when you start working as self-employed or set up a company and want to understand which taxes you will pay and which documents you need to keep. One conversation at the start protects you from mistakes that are expensive to fix later.',
      'Here you will find accountants who not only keep the books but also explain them in plain language and teach you to use accounting software yourself.',
    ],
    faq: [
      ['Does a small business need an accountant?', 'The books have to be kept either way. In the simplest cases you can do it yourself if someone shows you how at the start.'],
      ['What should I ask an accountant before setting up a company?', 'Which legal form and tax regime suit your planned turnover and whether you will need to register for VAT.'],
      ['Can I learn accounting one-to-one?', 'Yes. In one-to-one lessons you can learn both the basics and a specific accounting program.'],
    ],
    posts: [['naudas-plusma-mazam-uznemumam', 'Cash flow for a small business'], ['ka-sakt-biznesu-latvija-biznesa-mentors', 'How to start a business in Latvia: 7 questions for a mentor'], ['gramatvediba-mazam-uznemumam-pasam-vai-gramatvedim', 'Accounting: do it yourself or hire an accountant'], ['gramatvedibas-kursi-ka-klut-par-gramatvedi', 'Accounting courses: how to become an accountant'], ['pirmais-darbinieks-mazam-uznemumam', 'Your first employee in a small business']],
  },
  'tema/karjera': {
    title: 'Career advisers and mentors',
    body: [
      'A career mentor helps at three moments: when you are looking for your first job, when you want to change industry and when you are stuck in one role. They look at your CV and experience through an employer’s eyes and tell you what is missing.',
      'A mentor from a specific industry is worth more than general advice: they know what that industry really asks for and where to apply. A career coach is useful if you do not yet know what you want to do.',
    ],
    faq: [
      ['How do I change careers?', 'Start with a conversation with someone who already works in the industry you want to move into. They will tell you which of your skills transfer and what you still need to learn.'],
      ['Does a career adviser help with my CV and job interviews?', 'Yes. Many offer a CV review and a mock interview with feedback.'],
      ['How many conversations do I need?', 'One or two are enough for a CV and an interview. For a career change, expect several conversations over a few months.'],
    ],
    posts: [['darba-intervija-jautajumi-un-atbildes', 'Job interviews: the 10 most common questions'], ['ka-mainit-profesiju-karjeras-maina', 'How to change careers at 30, 40 or 50'], ['ka-atrast-mentoru', 'How to find a mentor: 7 steps'], ['ka-sakt-runat-angliski-sarunvaloda', 'How to start speaking English'], ['ka-uzrakstit-cv-paraugs', 'How to write a CV: a template and 7 mistakes'], ['telefonintervija-video-intervija-ka-sagatavoties', 'Phone and video interviews: how to prepare'], ['ko-darit-ja-zaudeji-darbu', 'What to do if you lose your job: a 30-day plan'], ['ka-izveleties-profesiju-pec-vidusskolas', 'How to choose a career after secondary school'], ['ka-prasit-algas-paaugstinajumu', 'How to ask for a pay rise']],
  },
  'tema/uznemuma-sakums': {
    title: 'Mentors for starting your own business',
    body: [
      'When you start a business, the most expensive mistakes happen in the first months: the wrong price, a product nobody buys or a contract that does not protect you. A mentor who has started a business themselves spots these at once.',
      'Come to the conversation with your idea in one sentence and an answer to the question of who will pay for it and why. If you do not have an answer yet, that is exactly what the first conversation will be about.',
    ],
    faq: [
      ['Where do I start if I have a business idea?', 'With conversations with potential clients and one mentor who knows the industry. You can register the company later, once you have your first buyers.'],
      ['Does a mentor help with a business plan?', 'They will not write it for you, but will tell you which assumptions are unrealistic and what to test first.'],
      ['Are there free mentors for beginners?', 'Yes. Some mentors offer the first conversation or the whole collaboration free of charge. You can filter the list by budget.'],
    ],
    posts: [['mentoru-programmas-latvija-bezmaksas-mentorings', 'Mentoring programmes in Latvia: free and paid'], ['naudas-plusma-mazam-uznemumam', 'Cash flow for a small business'], ['ka-sakt-biznesu-latvija-biznesa-mentors', 'How to start a business in Latvia: 7 questions for a mentor'], CENAS_KOUCS, ['ka-pacelt-cenas-nezaudejot-klientus', 'How to raise prices without losing clients'], ['gramatvediba-mazam-uznemumam-pasam-vai-gramatvedim', 'Accounting: do it yourself or hire an accountant'], ['majaslapa-mazam-uznemumam-cena', 'A website for a small business: cost and first steps'], ['biznesa-plans-ka-uzrakstit', 'Business plan: how to write one'], ['pirmais-darbinieks-mazam-uznemumam', 'Your first employee in a small business']],
  },
  'tema/web': {
    title: 'Web development mentors and tutors',
    body: [
      'Here you will find developers who teach you to build a website yourself, from a simple business card page to an online shop. Some teach programming, others show you how to work with ready-made no-code tools.',
      'The fastest way is to build your real site during the lessons. After a few sessions the site is ready and you know how to maintain it.',
    ],
    faq: [
      ['Can I build a website without programming?', 'Yes. A ready-made platform is enough for a simple site or a small shop. A tutor helps you choose the tool and set it up properly.'],
      ['How long does it take to learn to build my own site?', 'With a tutor’s help you can build a simple site in a few lessons.'],
      ['How much does a lesson cost?', 'In MentorMe.lv profiles a technology lesson costs from 25 euros, most often around 40 euros.'],
    ],
    posts: [['marketings-mazam-uznemumam-maza-budzeta', 'Marketing for a small business on a small budget'], CENAS_STUNDAS, ['majaslapa-mazam-uznemumam-cena', 'A website for a small business: cost and first steps'], ['seo-mazam-uznemumam', 'SEO for a small business: how to show up on Google']],
  },
  'tema/programmesana': {
    title: 'Private programming lessons and mentors',
    body: [
      'A programming mentor is someone who writes code every day and helps you get past the places where you get stuck. For a beginner they set out what to learn and in what order. For someone more experienced they review code and show how it is written in a team.',
      'For school students, private lessons help with computer science and prepare them for olympiads. Adults most often come wanting to change careers or automate their own work.',
    ],
    faq: [
      ['Which programming language should I start with?', 'It depends on your goal. For websites you start with HTML, CSS and JavaScript; for data processing and automation, with Python. A mentor helps you choose based on what you want to build.'],
      ['Can I learn to code online?', 'Yes. With a shared screen it works just as well as in person.'],
      ['How much does a private programming lesson cost?', 'In MentorMe.lv profiles from 25 euros, most often around 40 euros per lesson.'],
    ],
    posts: [CENAS_STUNDAS, ['ka-iemacities-programmet-no-nulles', 'How to learn to code from scratch']],
  },
  'tema/digitalie-riki': {
    title: 'Digital tools training for work',
    body: [
      'Excel, Microsoft 365, Google tools, project management and automation software: most people use only a small part of what these tools can do. A tutor shows you exactly the part that saves time in your work.',
      'For companies, training is built around the team’s daily tasks. One-to-one, you can bring your own spreadsheet or process and sort it out during the lesson.',
    ],
    faq: [
      ['Can I learn Excel one-to-one?', 'Yes. In a one-to-one lesson you work with your own spreadsheets at your own level, so it is faster than in a group.'],
      ['Is there training for company staff?', 'Yes. Agree on the content, length and price directly with the tutor.'],
      ['Where do I start if the team works inefficiently?', 'With one process that takes the most time. The tutor helps you choose a tool and teaches you to use it.'],
    ],
    posts: [['maksliga-intelekta-apmacibas-uznemumam', 'AI training for employees'], ['microsoft-lists-vai-excel', 'Excel or MS Lists for a shared list (in Latvian)'], ['automatizacija-mazam-uznemumam-ar-mi', 'What a small business can automate with AI'], ['excel-kursi-ko-iemacities', 'Excel courses: 10 skills for work'], ['chatgpt-latviski-ka-izmantot-darba', 'ChatGPT in Latvian: 10 examples for work'], ['laika-planosana-ka-paspet-vairak', 'Time management: how to get the important things done']],
  },
  'tema/mental': {
    title: 'Support for mental health',
    body: [
      'This topic brings together coaches, psychologists and other specialists who help with stress, burnout, self-esteem and habits. Each profile shows education and certification, which tells you what the person is qualified to work with.',
      'A coach works with goals and everyday habits. For long-lasting anxiety, low mood or sleep problems, see a psychologist, psychotherapist or doctor. In an emergency, call 113 or the crisis line 116123.',
    ],
    faq: [
      ['When should I see a coach and when a psychologist?', 'A coach if you have enough energy but lack direction. A psychologist if your difficulties get in the way of daily life: sleep, work, relationships.'],
      ['Are consultations available online?', 'Yes, most specialists also work online. The format is shown in the profile.'],
      ['How do I choose a specialist?', 'Check the education and certification in the profile and book an introductory call. It is important that you feel safe with this person.'],
    ],
    posts: [['stress-darba-ka-mazinat', 'Stress at work: 7 ways to reduce it'], ['izdegsana-darba-kouc-vai-psihologs', 'When a coach helps and when you need a psychologist'], ['disciplina-mentala-gariga-fiziska-veseliba', 'Discipline and health'], ['meditacija-iesacejiem-nemierigs-prats', 'Meditation for beginners: 5 practices'], ['prokrastinacija-ka-beigt-atlikt-darbus', 'Procrastination: how to finally start'], ['ka-celt-pasapzinu-un-pasvertejumu', 'How to build self-confidence and self-esteem'], ['trauksme-ka-tikt-gala', 'Anxiety: how to cope with restlessness'], ['ka-izveleties-psihologu', 'How to choose a psychologist'], ['vientuliba-ka-tikt-gala', 'Loneliness: how to cope with it']],
  },
  'tema/garigs': {
    title: 'Guides for spiritual growth',
    body: [
      'Spiritual growth means something different to everyone: meditation, self-discovery, clarifying your values or a silent retreat. Here you will find people who have walked this path themselves and guide others one-to-one, in groups and on retreats.',
      'Before you choose, read how the person describes their own approach and arrange a short introduction. In this field, whether their language and values feel close to you matters more than a certificate.',
    ],
    faq: [
      ['How do I start a spiritual practice?', 'With one simple habit, such as ten minutes of silence a day, and someone who helps you keep it up.'],
      ['What happens on a retreat?', 'Several days away from everyday life with guided practices, silence and conversations. Each retreat has its own programme and rules.'],
      ['Can I work online?', 'Yes, one-to-one conversations often take place online. Retreats and group practices are usually in person.'],
    ],
    posts: [['retriti-un-mastermind-grupas', 'Retreats and mastermind groups'], ['meditacija-iesacejiem-nemierigs-prats', 'Meditation for beginners: 5 practices'], ['jogas-meditacijas-retrits-ka-izveleties', 'Yoga and meditation retreats: how to choose'], ['gariga-izaugsme-ka-sakt', 'Spiritual growth: how to start'], ['ka-atrast-savu-aicinajumu', 'How to find your calling']],
  },
  'tema/parmainas': {
    title: 'Support through life changes',
    body: [
      'Losing a job, divorce, moving, a new baby in the family or retirement: in times of change, the most helpful person is someone who has been through something similar or who guides others professionally. Here you will find both coaches and people with their own life experience.',
      'A conversation will not make the decision for you. It helps you see options you cannot see alone, and not be left alone with them.',
    ],
    faq: [
      ['How do I know whether I need a coach?', 'If you have been turning the same question over in your head for months without moving forward, a conversation with a coach usually gets things going.'],
      ['Can I talk to someone who has been through it themselves?', 'Yes. This topic also includes people who share their own experience rather than a method.'],
      ['How many conversations do I need?', 'For some, one is enough to see the next step. For bigger changes people usually meet over several months.'],
    ],
    posts: [['ka-mainit-profesiju-karjeras-maina', 'How to change careers: four steps'], ['pieredzes-prakse-macities-no-pieredzes', 'Why you learn faster from experience'], ['ko-darit-ja-zaudeji-darbu', 'What to do if you lose your job: a 30-day plan'], ['vientuliba-ka-tikt-gala', 'Loneliness: how to cope with it'], ['ka-atrast-savu-aicinajumu', 'How to find your calling']],
  },
  'tema/dzive': {
    title: 'Learning from another person’s life experience',
    body: [
      'Not all knowledge comes with a diploma. Someone who has built a house, raised five children, emigrated and come back or run a farm for thirty years knows things you will not learn anywhere else.',
      'Here such people offer a conversation, advice or a day of hands-on experience. Write a specific question and you will get an answer from someone who has done it themselves.',
    ],
    faq: [
      ['What is an experience day?', 'You spend a day with someone at their work or on their farm and see how it really works.'],
      ['Do I have to pay?', 'Everyone sets their own price. Some people share their experience free of charge.'],
      ['Can I share my own experience too?', 'Yes. A profile is free, and no education or certificate is needed.'],
    ],
    posts: [['pieredzes-prakse-macities-no-pieredzes', 'Learning from experience: why it is faster'], ['attiecibu-krize-attiecibu-koucs-vai-paru-terapeits', 'Relationship crisis: relationship coach or couples therapist']],
  },
  'tema/radosa': {
    title: 'Creative classes and mentors',
    body: [
      'Creativity can be trained like a muscle. This topic brings together artists, designers and people in creative professions who run classes, masterclasses and one-to-one sessions for both beginners and professionals.',
      'For a beginner, a class gives the courage to start and the first skills. For a professional, a mentor gives an outside view of their portfolio and advice on how to earn a living from their work.',
    ],
    faq: [
      ['Do I need talent to start?', 'No. Drawing, writing and other creative skills can be learned with regular practice and a good teacher.'],
      ['What is a masterclass?', 'A single session in which you create a specific piece of work from start to finish under a master’s guidance.'],
      ['Are there classes for adults?', 'Yes, most classes in this topic are designed for adults.'],
    ],
    posts: [['kursi-un-meistarklases-latvija', 'Courses and masterclasses in Latvia: how to choose'], ['zimesanas-gleznosanas-nodarbibas-pieaugusajiem', 'Drawing and painting classes for adults'], ['ka-novadit-meistarklasi', 'How to run a masterclass'], ['radosuma-bloks-ka-atgut-iedvesmu', 'Creative block: how to get your inspiration back']],
  },
  'tema/attiecibas': {
    title: 'When a relationship coach helps and when a couples therapist does',
    body: [
      'A relationship coach helps couples and individuals who respect each other but feel stuck: arguments keep repeating, conversations end in silence, time together has disappeared. The coach works with communication, needs and everyday agreements.',
      'If there has been betrayal, a mountain of old resentment, trauma or addiction, you need a couples therapist or psychotherapist. If there is violence in the relationship or you feel unsafe, look after your safety first and call 112 or the victim support line 116006.',
    ],
    faq: [
      ['Can I see a relationship coach on my own?', 'Yes. Individual sessions help you understand your role in the situation and change your reactions, and that also changes the dynamic between you as a couple.'],
      ['How many sessions are usually needed?', 'For communication difficulties, 4 to 8 meetings are often enough. After a long crisis the work can take several months.'],
      ['Are consultations available online?', 'Yes, many specialists also work online. The format is shown in each profile.'],
    ],
    posts: [['attiecibu-krize-attiecibu-koucs-vai-paru-terapeits', 'Relationship crisis: relationship coach or couples therapist'], ['dzives-koucs-ka-notiek-pirma-sesija', 'Life coach: what happens in the first session'], CENAS_KOUCS, ['vientuliba-ka-tikt-gala', 'Loneliness: how to cope with it'], ['komunikacija-attiecibas-ar-partneri', 'Communication in a relationship']],
  },
  'tema/meditacija': {
    title: 'Meditation and mindfulness: how to choose a teacher',
    body: [
      'Meditation is attention training: you notice when your mind wanders and calmly return to the breath, the body or sounds. For beginners 5 to 10 minutes a day is enough, but a teacher helps you avoid typical mistakes and keep up the habit.',
      'Here you will find meditation and mindfulness teachers who run one-to-one sessions, groups and retreats in Riga, elsewhere in Latvia and online. If you have severe anxiety, panic attacks or trauma, talk to a doctor or psychologist first.',
    ],
    faq: [
      ['Can a beginner learn to meditate?', 'Yes. Meditation is not emptying the mind; it is the skill of bringing your attention back. It can be learned at any age.'],
      ['How do I choose a meditation teacher?', 'Look at how long they have practised themselves, which approach they use and whether you feel calmer and safer after the first session.'],
      ['Are classes available online?', 'Many teachers also run classes online. The format is shown in each profile.'],
    ],
    posts: [['meditacija-iesacejiem-nemierigs-prats', 'Meditation for beginners: 5 practices for a restless mind'], ['kapec-nevaru-atslabt-pat-tad-kad-darba-diena-beigusies', 'Why I cannot relax after the working day (in Latvian)'], ['retriti-un-mastermind-grupas', 'Retreats and mastermind groups'], ['jogas-meditacijas-retrits-ka-izveleties', 'Yoga and meditation retreats: how to choose'], ['gariga-izaugsme-ka-sakt', 'Spiritual growth: how to start']],
  },
  'nozare/garigums': {
    title: 'Spiritual growth and self-discovery',
    body: [
      'This area includes teachers of meditation, breathing and self-discovery practices, as well as people who work with symbolic systems. Everyone’s path is different, so read in the profile how the person describes their own approach.',
      'In this field, trust and whether the person’s language and values feel close to you matter more than a certificate. Start with a short introductory call. Spiritual practices do not replace medical treatment: with health problems, see a doctor first.',
    ],
    faq: [
      ['Where do I start if I want to try meditation?', 'With short daily practices and one introductory session with a teacher. It is easier to keep going in a group.'],
      ['Are there online classes?', 'Yes, many run classes and sessions online too. The format is shown in the profile.'],
      ['What is a retreat?', 'Several days of practice and calm, with overnight stays away from everyday life. You can filter retreats by format on the home page.'],
    ],
    posts: [['meditacija-iesacejiem-nemierigs-prats', 'Meditation for beginners'], ['retriti-un-mastermind-grupas', 'Retreats and mastermind groups'], ['gada-nosleguma-pardomas-par-mentalo-lidzsvaru', 'End-of-year reflections on mental balance (in Latvian)'], ['jogas-meditacijas-retrits-ka-izveleties', 'Yoga and meditation retreats: how to choose'], ['gariga-izaugsme-ka-sakt', 'Spiritual growth: how to start'], ['numerologija-kas-ta-ir-konsultacija', 'Numerology: what to expect from a consultation']],
  },
  'nozare/valodas': {
    title: 'How to choose a private language tutor',
    body: [
      'If you know the grammar but freeze in conversation, what you need is not another course but speaking practice. A private tutor adapts the topics to your work and interests, corrects mistakes gently and creates an environment where it is safe to get things wrong.',
      'Here you will find tutors of English, Italian, Korean and other languages, as well as conversation practice leaders. Lessons take place in person or online, and online lessons are easy to fit into a working day.',
    ],
    faq: [
      ['How much does a private language lesson cost?', 'The price depends on the tutor’s experience and the format, and it is shown in each profile. You will find typical prices in our article on private lesson prices.'],
      ['How often should I study to start speaking more freely?', 'With 2 lessons a week and daily speaking practice, most people notice progress after 1 to 2 months.'],
      ['Can I learn a language online?', 'Yes. Online conversation lessons are just as effective as in person.'],
    ],
    posts: [['ka-sakt-runat-angliski-sarunvaloda', 'How to start speaking English if you freeze in conversation'], CENAS_STUNDAS, ['kursi-un-meistarklases-latvija', 'Courses and masterclasses in Latvia: how to choose'], ['valodu-kursi-pieaugusajiem', 'Language courses for adults']],
  },
  'tema/skaistumkopsana': {
    title: 'Beauty courses and masterclasses',
    body: [
      'Here you will find beauty professionals who teach: courses for beginners, masterclasses for the experienced and one-to-one training. Learning from a working professional gives you what no book can: hand movements, working with clients and the mistakes to avoid.',
      'Before you sign up, find out how much time will be spent on practice, whether materials are included in the price and whether you will receive a certificate after the course.',
    ],
    faq: [
      ['Can I learn one-to-one?', 'Yes, many professionals offer one-to-one training. It costs more but is faster than in a group.'],
      ['Is a certificate issued after the course?', 'It depends on the professional and the course. Ask before signing up.'],
      ['How do I choose a course?', 'Look at how much of the course is practice, how many people are in the group and how experienced the teacher is.'],
    ],
    posts: [['kursi-un-meistarklases-latvija', 'Courses and masterclasses in Latvia: how to choose'], ['ka-pacelt-cenas-nezaudejot-klientus', 'How to raise prices without losing clients']],
  },
  'tema/automatizacijas-risinajumi': {
    title: 'How to start automating work in a company',
    body: [
      'In many companies staff spend hours copying data between spreadsheets, emails and systems. An automation consultant helps you find processes that can be handed over to software and AI tools, and introduce them so that the team actually uses them.',
      'The best place to start is one process that takes the most time and repeats every week. Once that works, the next ones are easier to introduce.',
    ],
    faq: [
      ['What can a small business automate?', 'Invoices, reports, handling enquiries, sorting emails, moving data between systems and reminders to clients.'],
      ['Do I need a programmer to automate?', 'Often not. Many processes can be automated with ready-made tools and AI, without programming.'],
      ['How long does implementation take?', 'One simple process can often be automated in a few days. For bigger projects, agree on the timeline with the consultant.'],
    ],
    posts: [['maksliga-intelekta-apmacibas-uznemumam', 'AI training for employees'], ['microsoft-lists-vai-excel', 'Excel or MS Lists for a shared list (in Latvian)'], ['automatizacija-mazam-uznemumam-ar-mi', 'What a small business can automate with AI'], ['excel-kursi-ko-iemacities', 'Excel courses: 10 skills for work']],
  },
  'tema/emocionala-inteligence': {
    title: 'Emotional intelligence at work and in the family',
    body: [
      'Emotional intelligence is the ability to notice and manage your own emotions and understand other people’s. It affects how you cope with stress, conflict and feedback, and unlike IQ it can be developed at any age.',
      'Here you will find coaches and trainers who work with individuals and teams: managing emotions, empathy, difficult conversations and communication. If strong emotions get in the way of daily life, you can also seek support from a psychologist.',
    ],
    faq: [
      ['Can emotional intelligence be developed?', 'Yes. With regular practice and feedback it changes at any age.'],
      ['Is there training for teams?', 'Yes, some trainers work with company teams. Agree on the content and price directly.'],
      ['Where do I start?', 'By noticing and naming your emotions. A coach helps you do this in specific work situations.'],
    ],
    posts: [['emocionala-inteligence-darba', 'Emotional intelligence at work'], ['ka-celt-pasapzinu-un-pasvertejumu', 'How to build self-confidence and self-esteem'], ['stress-darba-ka-mazinat', 'Stress at work: 7 ways to reduce it'], ['psihologijas-kursi-ko-izveleties', 'Psychology courses: what to choose'], ['konflikti-darba-ka-risinat', 'Conflict at work: how to resolve it'], ['publiska-runa-ka-parvaret-uztraukumu', 'Public speaking: how to overcome nerves']],
  },
  'tema/macisanas-prasmes': {
    title: 'How to learn how to learn',
    body: [
      'Many pupils and students study a lot but inefficiently: they reread and underline, yet cannot remember in the exam. A tutor helps them master methods that really work: self-testing, spaced repetition and planning their study.',
      'Here you will find tutors who teach not only a subject but also how to study, plan time and stay focused. Lessons take place in person or online.',
    ],
    faq: [
      ['When is it worth looking for help with studying?', 'If you study a lot but your results do not improve, or if it is hard to start and keep a rhythm.'],
      ['Are lessons available for adults too?', 'Yes. Study skills are also useful for students and adults retraining for a new profession.'],
      ['How much does a private lesson cost?', 'The price is shown in each profile. You will find typical prices in our article on private lesson prices.'],
    ],
    posts: [['ka-efektivi-macities-eksameniem', 'How to study effectively for exams'], CENAS_STUNDAS, ['privatskolotajs-matematika-centralizetais-eksamens', 'Maths tutor before the exam'], ['ka-atrast-korepetitoru-privatskolotaju-bernam', 'How to find a tutor for your child'], ['ka-izveleties-profesiju-pec-vidusskolas', 'How to choose a career after secondary school']],
  },
  'tema/markeitngs-socialo-tiklu-marketings-maksas-reklamas': {
    title: 'Social media marketing for a small business',
    body: [
      'Facebook, Instagram and TikTok ads can bring in clients on a small budget, but only with a clear goal, a precise audience and an offer worth clicking on. Without that, the money goes on likes, not enquiries.',
      'Here you will find specialists who create ads and content, as well as tutors who teach you to do it yourself. You can book a one-off consultation or training and then run the ads yourself.',
    ],
    faq: [
      ['What budget can I start with?', 'A few euros a day. The right campaign objective and audience matter more than the budget.'],
      ['Can I learn to do it myself?', 'Yes. Many specialists offer one-to-one training after which you can run the ads yourself.'],
      ['How do I know whether an ad pays off?', 'Compare the cost per enquiry or purchase with how much one client earns you.'],
    ],
    posts: [['facebook-instagram-reklama-mazam-uznemumam', 'Facebook and Instagram ads for a small business'], ['marketings-mazam-uznemumam-maza-budzeta', 'Marketing for a small business: a 90-day plan'], ['majaslapa-mazam-uznemumam-cena', 'A website for a small business: cost and first steps'], ['instagram-uznemumam-bez-reklamas', 'Instagram for business without paid ads']],
  },
  'nozare/psihologija': {
    title: 'Psychologists and therapists',
    body: [
      'This page lists psychologists, therapists and counsellors who work with emotional difficulties, relationships, stress and burnout. Each profile shows their education and certification.',
      'In the first consultation you usually talk about what brought you there and what you want to change. Afterwards you both know whether and how to continue. In an emergency, call 113 or the crisis line 116123.',
    ],
    faq: [
      ['How much does a consultation with a psychologist cost?', 'In MentorMe.lv profiles a consultation costs from 40 to 120 euros.'],
      ['Can a consultation with a psychologist take place online?', 'Yes, many specialists also work online. The format is shown in the profile.'],
      ['How is a psychologist different from a coach?', 'A psychologist works with emotional difficulties and their causes. A coach works with goals and how to reach them.'],
    ],
    posts: [['stress-darba-ka-mazinat', 'Stress at work: when to seek help'], ['izdegsana-darba-kouc-vai-psihologs', 'When a coach helps and when you need a psychologist'], ['attiecibu-krize-attiecibu-koucs-vai-paru-terapeits', 'Relationship crisis: relationship coach or couples therapist'], ['meditacija-iesacejiem-nemierigs-prats', 'Meditation for beginners: 5 practices'], ['emocionala-inteligence-darba', 'Emotional intelligence at work'], ['ka-celt-pasapzinu-un-pasvertejumu', 'How to build self-confidence and self-esteem'], ['ka-izveleties-psihologu', 'How to choose a psychologist'], ['trauksme-ka-tikt-gala', 'Anxiety: how to cope with restlessness'], ['psihologijas-kursi-ko-izveleties', 'Psychology courses: what to choose'], ['vientuliba-ka-tikt-gala', 'Loneliness: how to cope with it'], ['komunikacija-attiecibas-ar-partneri', 'Communication in a relationship']],
  },
  'nozare/pieredze': {
    title: 'Knowledge from life and experience',
    body: [
      'This area is for people whose knowledge comes from life rather than school: change, family, moving, farming, travel. They offer conversations, advice and experience days.',
      'If you are looking for an answer you cannot find in a book, write to someone who has lived through it. You agree on the price and format between yourselves.',
    ],
    faq: [
      ['Who can share their experience?', 'Anyone. A profile does not require education or a certificate, just experience you can describe honestly.'],
      ['How does an experience conversation work?', 'You write to the person directly and agree on a time. The conversation can take place in person or online.'],
      ['Is it free?', 'Everyone sets their own price. Some offer a conversation free of charge.'],
    ],
    posts: [['pieredzes-prakse-macities-no-pieredzes', 'Learning from experience: why it is faster']],
  },
  'nozare/maksla': {
    title: 'Art and creative classes',
    body: [
      'Here you will find artists, designers, photographers and other creative professionals who teach one-to-one and run courses and masterclasses. Classes are for children and adults, for beginners and for those preparing for entrance exams.',
      'Practical skills such as painting or ceramics are best learned in person. Many also teach design, photo editing and portfolio building online.',
    ],
    faq: [
      ['How much does an art class cost?', 'In MentorMe.lv profiles a class costs from 20 euros, most often around 50 euros. For masterclasses and courses the price covers the whole programme.'],
      ['Can I learn with no prior knowledge?', 'Yes. Most tutors also work with complete beginners.'],
      ['Is there preparation for art school entrance exams?', 'Ask the tutor directly. Several help prepare a portfolio and entrance work.'],
    ],
    posts: [['kursi-un-meistarklases-latvija', 'Courses and masterclasses in Latvia: how to choose'], CENAS_STUNDAS, ['zimesanas-gleznosanas-nodarbibas-pieaugusajiem', 'Drawing and painting classes for adults'], ['ka-novadit-meistarklasi', 'How to run a masterclass'], ['radosuma-bloks-ka-atgut-iedvesmu', 'Creative block: how to get your inspiration back']],
  },
  'tema/m365': {
    title: 'Excel, Word and Microsoft 365: when a tutor helps',
    body: [
      'Most office work calls for ten Excel skills: tables, filters, IF, XLOOKUP, SUMIFS, pivot tables and charts. A tutor who works with your own spreadsheets teaches them in a few lessons rather than months of videos.',
      'Here you will find tutors of Excel, Word, Outlook, Teams and other Microsoft 365 tools who teach individuals and companies, in person and online with screen sharing.',
    ],
    faq: [
      ['How long does it take to learn Excel for work?', 'You can master the basics in a few weeks by practising regularly with your own data. With a tutor, 2 to 4 lessons are often enough for a specific task.'],
      ['Can I learn Excel online?', 'Yes. With screen sharing the tutor sees your spreadsheet and shows the solution straight away.'],
      ['Do tutors also teach in companies?', 'Many run training for teams. The format and price are shown in each profile.'],
    ],
    posts: [['excel-kursi-ko-iemacities', 'Excel courses: 10 skills for work'], ['microsoft-lists-vai-excel', 'Excel or MS Lists for a shared list (in Latvian)'], ['chatgpt-latviski-ka-izmantot-darba', 'ChatGPT in Latvian: 10 examples for work']],
  },
  'tema/elposana': {
    title: 'Breathing practices: how to choose classes',
    body: [
      'Breathing practices help calm the nervous system, reduce stress and restore energy. The simplest techniques, such as breathing out for longer than you breathe in, can be used anywhere, but a teacher helps you choose what suits you best and protects you from overdoing it.',
      'Here you will find breathwork teachers who work one-to-one, in groups and on retreats. Intensive breathing techniques are not suitable for everyone: if you have heart disease, high blood pressure, epilepsy or are pregnant, tell the teacher in advance and consult a doctor.',
    ],
    faq: [
      ['Do breathing practices help with stress?', 'Slow breathing with a longer out-breath helps many people calm down within a few minutes. Regular practice makes it easier to recover after stressful days.'],
      ['Are breathing classes suitable for beginners?', 'Yes, if the teacher starts with gentle techniques and asks about your health.'],
      ['Can breathwork be combined with meditation or the sauna?', 'Yes, retreats and classes often combine them.'],
    ],
    posts: [['trauksme-ka-tikt-gala', 'Anxiety: how to cope with restlessness'], ['meditacija-iesacejiem-nemierigs-prats', 'Meditation for beginners'], ['jogas-meditacijas-retrits-ka-izveleties', 'Yoga and meditation retreats: how to choose']],
  },
  'tema/psihologs': {
    title: 'How to choose a psychologist',
    body: [
      'A psychologist helps with emotional, behavioural and relationship difficulties: anxiety, low mood, loss, stress and change. In Latvia a psychologist needs a degree in psychology and an entry in the public register of psychologists, where you can check the specialist.',
      'Here you will find psychologists who consult in person and online. Choose based on their experience with your situation and whether you feel safe talking to them. In a crisis, call 116123 or 113.',
    ],
    faq: [
      ['Do I need a referral to see a psychologist?', 'You can book privately without a referral. Ask your family doctor about state-funded services.'],
      ['Is an online consultation effective?', 'For many people it is just as effective as in person, as long as there is a private place at home for the conversation.'],
      ['How do I know a psychologist is right for me?', 'After 2 to 3 meetings you feel heard and understand how you will work together. If not, changing specialist is normal.'],
    ],
    posts: [['ka-izveleties-psihologu', 'How to choose a psychologist: 7 questions'], ['trauksme-ka-tikt-gala', 'Anxiety: how to cope with restlessness'], ['izdegsana-darba-kouc-vai-psihologs', 'When a coach helps and when you need a psychologist']],
  },
  'tema/zimesana': {
    title: 'Drawing classes for children and adults',
    body: [
      'You can learn to draw at any age. Talent matters less than regular practice and a teacher who shows you how to see form, light and proportion. A beginner needs only a pencil, a sketchbook and one class a week.',
      'Here you will find drawing teachers who teach one-to-one, in groups and in masterclasses, in person and online. Before signing up for a course, try one class and look at the work of the teacher and their students.',
    ],
    faq: [
      ['Can I learn to draw as an adult?', 'Yes. With regular classes, progress is visible within a few months.'],
      ['Where should a beginner start?', 'With the basics of drawing: line, form, light and shadow. They are also useful for painting.'],
      ['Are classes available online?', 'Some teachers also teach online. The format is shown in each profile.'],
    ],
    posts: [['zimesanas-gleznosanas-nodarbibas-pieaugusajiem', 'Drawing and painting classes for adults'], ['kursi-un-meistarklases-latvija', 'Courses and masterclasses in Latvia: how to choose'], ['radosuma-bloks-ka-atgut-iedvesmu', 'Creative block: how to get your inspiration back']],
  },
  'tema/pirts-ritu-li': {
    title: 'Sauna ritual: how to choose a sauna master',
    body: [
      'A sauna ritual is an experience led by a sauna master, with heating, whisking with birch or oak brooms, scrubs, cooling off and rest. It usually lasts 2 to 4 hours, and a good sauna master adjusts the heat to how you feel.',
      'Here you will find sauna masters who lead individual, couples and group rituals, as well as sauna retreats. If you have heart or circulatory disease, are pregnant or have a fever, consult a doctor before the sauna.',
    ],
    faq: [
      ['How long does a sauna ritual last?', 'Usually 2 to 4 hours, with several heating rounds and rest in between.'],
      ['What should I bring to the sauna?', 'Water, a sauna hat, a towel or sheet and slippers. The sauna master usually provides the rest.'],
      ['Is a sauna ritual suitable for a first-timer?', 'Yes. Tell the sauna master it is your first time and they will choose a gentler heat.'],
    ],
    posts: [['pirts-rituals-ko-sagaidit', 'Sauna ritual: what to expect the first time'], ['jogas-meditacijas-retrits-ka-izveleties', 'Retreats: how to choose and what to expect']],
  },
  'nozare/sports': {
    title: 'How to choose a personal trainer',
    body: [
      'A personal trainer helps you start training safely, adjusts the load and, most importantly, helps you not to give up. In Latvia a sports specialist who works with people needs a sports specialist certificate, and you can ask to see it.',
      'Here you will find trainers and movement specialists who work one-to-one, in small groups and online. If you have an injury or chronic pain, start with a doctor or physiotherapist.',
    ],
    faq: [
      ['How often should I train with a trainer?', 'For a beginner 2 to 3 workouts a week are enough, and not all of them need to be with a trainer.'],
      ['When will I see results?', 'In strength and how you feel, usually after 4 to 8 weeks of regular training.'],
      ['Can I train online?', 'Yes, if you already know the basics. The trainer draws up a plan and reviews your videos.'],
    ],
    posts: [['personigais-treneris-ka-izveleties', 'Personal trainer: how to choose'], ['disciplina-mentala-gariga-fiziska-veseliba', 'Discipline and health']],
  },
  'tema/numerologija': {
    title: 'Numerology: how to choose a numerologist',
    body: [
      'Numerology is a symbolic system that gives meaning to numbers from your date of birth and name and uses them for self-discovery. The best known is the life path number: you add up the digits of your date of birth until one digit remains. Numerology is not scientifically proven, so it is best treated as a tool for reflection, not a prediction.',
      'Here you will find numerologists who consult in person and online. A good numerologist tells you which system they use, talks about tendencies rather than frightening you, and states the price in advance.',
    ],
    faq: [
      ['How does a numerology consultation work?', 'The numerologist calculates your numbers from your name and date of birth, explains what they mean and talks about what is relevant to you right now. It usually lasts 45 to 90 minutes.'],
      ['What do I need for a consultation?', 'Your full name at birth and your exact date of birth.'],
      ['Does numerology predict the future?', 'No. It offers questions for reflection, but big decisions should be based on facts.'],
    ],
    posts: [['numerologija-kas-ta-ir-konsultacija', 'Numerology: what it is and what to expect from a consultation'], ['gariga-izaugsme-ka-sakt', 'Spiritual growth: how to start']],
  },
  'nozare/skaistums': {
    title: 'How to choose a beauty, hairdressing or make-up course',
    body: [
      'In beauty work the skill is learned with your hands, not from a book: how to hold the tools, how to work with a client and how to fix a mistake. That is why the best teacher is a working professional who serves clients themselves and can show you their work.',
      'Here you will find cosmetology, make-up, hairdressing and barbering professionals who teach one-to-one, in small groups and in masterclasses. Before signing up, find out how much practice on models the course includes, whether materials are included in the price and whether there is a hygiene and safety part, because it is essential when working with clients.',
    ],
    faq: [
      ['Where do I start if I want to work in beauty?', 'With one direction, such as make-up, hairdressing or cosmetology, and a course with plenty of practice. After that, working alongside an experienced professional or one-to-one lessons help.'],
      ['Course or one-to-one lessons?', 'A course gives structure and a lower price; one-to-one, the professional works only with you and your mistakes. Many start with a course and then take a few one-to-one lessons.'],
      ['What should I ask the professional before the course?', 'How many hours of practice there will be, how many people are in the group, whether materials are included in the price and what you will receive at the end of the course.'],
    ],
    posts: [['kursi-un-meistarklases-latvija', 'Courses and masterclasses in Latvia: how to choose'], ['ka-novadit-meistarklasi', 'How to run a masterclass'], ['ka-pacelt-cenas-nezaudejot-klientus', 'How to raise prices without losing clients']],
  },
  'tema/sports': {
    title: 'Fitness and sports trainers: what to expect from training',
    body: [
      'A sports trainer helps you reach a specific goal: get stronger, lose weight, prepare for a run or get back in shape after a break. A good trainer starts with a conversation about your health, daily routine and goal, and only then draws up a plan.',
      'Here you will find fitness and sports trainers who run one-to-one sessions and small groups and draw up training plans online. Before you start, ask about their experience with your particular goal and about their sports specialist certificate.',
    ],
    faq: [
      ['What kind of trainer does a beginner need?', 'One who works with beginners, starts with technique and adjusts the load. In the first session they should ask about your health and injuries.'],
      ['One-to-one or in a group?', 'One-to-one sessions give more attention to technique; small groups are cheaper and motivating. Beginners often do well to start one-to-one and join a group later.'],
      ['Does a trainer also help with nutrition?', 'A trainer can give general advice. For a detailed nutrition plan you need a nutritionist.'],
    ],
    posts: [['personigais-treneris-ka-izveleties', 'Personal trainer: how to choose'], ['disciplina-mentala-gariga-fiziska-veseliba', 'Discipline and health']],
  },
  'vieta/pieriga': {
    title: 'Coaches, mentors and tutors in the Riga region',
    body: [
      'In the Riga region, for example in Mārupe, Ķekava, Salaspils, Ādaži and Olaine, there are specialists you can meet in person closer to home without travelling to central Riga. This is convenient for children’s private lessons, regular training and classes where being there in person matters.',
      'If the specialist you need is not nearby, look at the Riga page or choose online lessons. Most coaches, mentors and language tutors also work online, and then you can choose from all of Latvia.',
    ],
    faq: [
      ['Can I find a specialist in person in the Riga region?', 'Yes. This page lists specialists who have chosen the Riga region. Each profile shows whether the person works in person, online or both.'],
      ['What if the specialist I need is not in the Riga region?', 'Look at specialists in Riga or those who work online across Latvia. For many lessons, online works just as well.'],
      ['How much does a consultation or private lesson cost?', 'The price is shown in each profile. Overall statistics by field are on the MentorMe.lv prices page.'],
    ],
    posts: [CENAS_STUNDAS, CENAS_KOUCS, ['ka-atrast-korepetitoru-privatskolotaju-bernam', 'How to find a tutor for your child']],
  },
  'vieta/visa-latvija': {
    title: 'Mentors and teachers across Latvia',
    body: [
      'This page lists people who work online or travel to clients all over Latvia. You do not have to live in Riga to learn from a good coach, mentor or private tutor.',
      'Conversations, languages, maths, programming and consultations work well online. Crafts, music and anything that needs your hands are better learned in person, so then search by your region.',
    ],
    faq: [
      ['Is an online lesson as good as in person?', 'For conversations and theoretical subjects, yes, as long as both of you have a camera and a shared screen.'],
      ['Is online cheaper?', 'Often yes, because nobody spends time travelling.'],
      ['How do I find someone in my town?', 'Use the location filter on the home page or open your region’s page.'],
    ],
    posts: [CENAS_STUNDAS, CENAS_KOUCS],
  },
}
