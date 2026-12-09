import type { TopicSeo } from './topic-seo.ts'

/**
 * Tēmu lapu virsraksti angliski. Atslēgas tās pašas kā latviskajā kartē.
 * title līdz ~46 rakstzīmēm; description turpinās pēc "N specialists: ".
 */
export const TOPIC_SEO_EN: Record<string, TopicSeo> = {
  // Coaching
  'nozare/koucings': {
    title: 'Coaching and mentoring in Latvia',
    h1: 'Coaching and mentoring in Latvia',
    description: 'life, business, executive and career coaches and mentors in Riga and online. See prices and certification, contact them directly, no commission.',
  },
  'tema/kouc-dzive': {
    title: 'Life coach in Riga and Latvia: prices',
    h1: 'Life coach in Riga and Latvia',
    description: 'life coaching for goals, change and personal growth. Sessions in person in Riga or online, with prices and certification shown. Contact directly.',
  },
  'tema/kouc-bizness': {
    title: 'Business coach and business coaching in Latvia',
    h1: 'Business coach and business coaching',
    description: 'business coaching for entrepreneurs and managers: strategy, growth, team and decisions. In person in Riga or online, prices shown.',
  },
  'tema/kouc-vadiba': {
    title: 'Executive coaching and leadership coach',
    h1: 'Executive coaching in Latvia',
    description: 'executive coaching for new and experienced managers: team, delegation, conversations and decisions. Prices shown, contact directly.',
  },
  'tema/attiecibas': {
    title: 'Relationship coach and couples counselling',
    h1: 'Relationship coach and couples counselling',
    description: 'relationship coaches and counsellors for couples and families: communication, crises and trust. In person or online, prices shown.',
  },
  'tema/mental': {
    title: 'Mental health: support for stress and burnout',
    h1: 'Support for stress, burnout and mental health',
    description: 'coaches and specialists for stress, burnout, self-esteem and habits. Education and prices shown, consultations in person or online.',
  },
  'tema/garigs': {
    title: 'Spiritual growth: teachers and coaches',
    h1: 'Spiritual growth and self-discovery',
    description: 'teachers and coaches for self-discovery, meditation and spiritual growth. One-to-one sessions, groups and retreats in Latvia and online.',
  },
  'tema/vecaki': {
    title: 'Parenting and family coach in Latvia',
    h1: 'Parenting and family coach',
    description: 'support for parents and families: parenting, relationships with children and family changes. Prices shown, contact directly.',
  },
  'tema/emocionala-inteligence': {
    title: 'Emotional intelligence: coaches and trainers',
    h1: 'Emotional intelligence coaches and trainers',
    description: 'emotional intelligence training and coaching: managing emotions, empathy and communication at work and in the family.',
  },

  // Business and money
  'nozare/nauda': {
    title: 'Business mentors, consultants and courses',
    h1: 'Business and finance: mentors and consultants',
    description: 'business mentors and finance, marketing and sales consultants for entrepreneurs. Prices and experience shown, contact directly.',
  },
  'tema/bizness': {
    title: 'Business mentor in Latvia for entrepreneurs',
    h1: 'Business mentor for entrepreneurs and managers',
    description: 'business mentors with experience in entrepreneurship, management and growth. Consultations in person in Riga or online, prices shown.',
  },
  'tema/uznemuma-sakums': {
    title: 'Starting a business: mentors for new founders',
    h1: 'Mentors for new entrepreneurs',
    description: 'mentors and consultants who help you start your own business: the idea, registering a company, prices, first clients and taxes.',
  },
  'tema/marketings': {
    title: 'Marketing consultant and marketing mentor',
    h1: 'Marketing consultants and mentors',
    description: 'marketing consultants and mentors for small businesses: strategy, advertising, social media and attracting clients.',
  },
  'tema/markeitngs-socialo-tiklu-marketings-maksas-reklamas': {
    title: 'Social media marketing: courses and consultants',
    h1: 'Social media marketing and paid ads',
    description: 'social media marketing courses and consultations: Facebook, Instagram and TikTok ads, content and attracting clients.',
  },
  'tema/pardosana': {
    title: 'Sales courses and training: trainers in Latvia',
    h1: 'Sales courses and sales training',
    description: 'sales trainers and consultants: sales conversations, winning clients and team training for companies.',
  },
  'tema/finanses': {
    title: 'Financial consultant and mentor in Latvia',
    h1: 'Financial consultants and mentors',
    description: 'financial consultants for entrepreneurs and individuals: cash flow, budgets, investment and financial planning.',
  },
  'tema/gramatvediba': {
    title: 'Accounting courses and accounting consultant',
    h1: 'Accounting courses and consultations',
    description: 'accounting courses and consultations for small businesses and the self-employed: taxes, bookkeeping and reporting.',
  },
  'tema/karjera': {
    title: 'Career adviser and career coach in Latvia',
    h1: 'Career adviser and career coach',
    description: 'career advisers and coaches: changing careers, job hunting, CVs and job interviews. Prices shown, contact directly.',
  },
  'tema/projektu-un-procesu-vadiba': {
    title: 'Project management: mentors and consultants',
    h1: 'Project and process management mentors',
    description: 'project and process management mentors and consultants: planning, teamwork and putting company processes in order.',
  },
  'tema/digitala-satura-veidosana-biznesam': {
    title: 'Content creation for business: courses',
    h1: 'Digital content creation for business',
    description: 'courses and mentors for content creation: video, photos and copy for social media and your website.',
  },

  // Technology
  'nozare/tehnologijas': {
    title: 'IT courses, AI training and tech mentors',
    h1: 'IT courses, AI training and technology mentors',
    description: 'tutors and consultants in programming, artificial intelligence, websites and digital tools. In person or online.',
  },
  'tema/mi': {
    title: 'AI training and AI consultants in Latvia',
    h1: 'Artificial intelligence (AI) training and consultants',
    description: 'AI training for employees and companies: ChatGPT, Copilot, automation and using AI in everyday work.',
  },
  'tema/programmesana': {
    title: 'Programming courses and private lessons',
    h1: 'Programming courses and private lessons',
    description: 'programming tutors and mentors for beginners and professionals. Private lessons online or in person, prices shown.',
  },
  'tema/web': {
    title: 'Web development: courses and consultants',
    h1: 'Web development: courses and consultants',
    description: 'web development tutors and consultants: WordPress, online shops, SEO and a website for your business.',
  },
  'tema/automatizacijas-risinajumi': {
    title: 'Business process automation: consultants',
    h1: 'Business process automation',
    description: 'automation consultants for companies: automating repetitive work, AI tools and putting processes in order.',
  },
  'tema/m365': {
    title: 'Excel and Microsoft 365 training',
    h1: 'Excel and Microsoft 365 training',
    description: 'Excel, Word, Teams and Microsoft 365 training for employees and individuals. In person or online.',
  },
  'tema/digitalie-riki': {
    title: 'Digital tools training for work',
    h1: 'Digital tools training for work',
    description: 'training in Excel, Microsoft 365, Google tools and project management software for employees and companies.',
  },

  // School and languages
  'nozare/skola': {
    title: 'Private tutors and private lessons in Latvia',
    h1: 'Private tutors and private lessons',
    description: 'private tutors for pupils and adults: exam preparation, study skills and private lessons in person or online.',
  },
  'tema/macisanas-prasmes': {
    title: 'Study skills: private tutors for students',
    h1: 'Study skills for pupils and students',
    description: 'tutors who help you learn how to learn: concentration, planning and exam preparation.',
  },
  'nozare/valodas': {
    title: 'Language tutors and conversation classes',
    h1: 'Private language tutors and conversation practice',
    description: 'language tutors: English, Italian, Korean and conversation practice. Private lessons in person or online.',
  },
  'tema/val-angļu': {
    title: 'English tutor and private English lessons',
    h1: 'Private English tutor',
    description: 'private English lessons for adults and pupils: conversation, English for work and exams. In person or online.',
  },
  'tema/val-sarunvaloda': {
    title: 'Conversation classes: speak a language freely',
    h1: 'Conversation classes',
    description: 'conversation practice with a tutor: overcome the fear of speaking and train the language in real conversations. Online or in person.',
  },

  // Spirituality and psychology
  'nozare/garigums': {
    title: 'Spiritual growth and meditation in Latvia',
    h1: 'Spiritual growth and self-discovery',
    description: 'teachers of meditation, breathing and self-discovery practices: one-to-one sessions, groups and retreats in Latvia and online.',
  },
  'tema/meditacija': {
    title: 'Meditation classes and teachers in Latvia',
    h1: 'Meditation classes and mindfulness',
    description: 'meditation and mindfulness teachers for beginners and the experienced. Classes in person in Riga or online.',
  },
  'tema/elposana': {
    title: 'Breathwork practices and breathing classes',
    h1: 'Breathwork practices and classes',
    description: 'breathwork teachers: breathing exercises for stress, recovery and wellbeing. One-to-one or in groups.',
  },
  'tema/numerologija': {
    title: 'Numerology and self-discovery consultations',
    h1: 'Numerology and self-discovery systems',
    description: 'consultants in numerology and symbolic self-discovery systems: one-to-one consultations and courses.',
  },
  'nozare/psihologija': {
    title: 'Psychologists and psychotherapists in Latvia',
    h1: 'Psychologists, psychotherapists and counsellors',
    description: 'psychologists, psychotherapists and counsellors: one-to-one consultations in person or online. Education and prices shown.',
  },
  'tema/psihologs': {
    title: 'Psychologist in Latvia: in person and online',
    h1: 'Consultations with a psychologist',
    description: 'consultations with a psychologist in person or online. Each profile shows education, approach and price.',
  },
  'tema/psihoterapija': {
    title: 'Psychotherapist in Latvia: psychotherapy',
    h1: 'Psychotherapy and psychotherapists',
    description: 'psychotherapists for individual and couples work. Each profile shows education, approach and price.',
  },

  // Experience, art, beauty
  'nozare/pieredze': {
    title: 'Mentors who share their life experience',
    h1: 'Life experience: mentors who share it',
    description: 'people who share their experience: change, survival, travel and turning points in life.',
  },
  'tema/parmainas': {
    title: 'Support through life changes: coaches',
    h1: 'Support through life changes',
    description: 'coaches and mentors for times of change: a new career, divorce, moving and a fresh start.',
  },
  'nozare/maksla': {
    title: 'Art classes and creative masterclasses',
    h1: 'Art classes and creative masterclasses',
    description: 'art, drawing, painting and video tutors: private lessons, courses and masterclasses.',
  },
  'tema/radosa': {
    title: 'Creative classes and masterclasses in Latvia',
    h1: 'Creative classes and masterclasses',
    description: 'creative tutors and masters: classes, courses and masterclasses for adults and children.',
  },
  'tema/zimesana': {
    title: 'Drawing classes and private lessons',
    h1: 'Drawing classes',
    description: 'drawing tutors for beginners and the experienced: private lessons, courses and masterclasses.',
  },
  'nozare/skaistums': {
    title: 'Beauty, hairdressing and make-up courses',
    h1: 'Beauty, hairdressing and make-up courses',
    description: 'beauty, cosmetology, hairdressing and make-up professionals who teach: courses, masterclasses and training.',
  },
  'tema/skaistumkopsana': {
    title: 'Beauty courses and masterclasses',
    h1: 'Beauty courses and masterclasses',
    description: 'beauty professionals who teach: courses for beginners, masterclasses and one-to-one training.',
  },
  'tema/kosmetologija': {
    title: 'Cosmetology courses and training in Latvia',
    h1: 'Cosmetology courses and training',
    description: 'cosmetology courses and training: treatments, hygiene and working with clients. In person in Latvia.',
  },

  'nozare/sports': {
    title: 'Personal trainers and sports coaches in Latvia',
    h1: 'Personal trainers and sports coaches',
    description: 'personal trainers, running and martial arts coaches: one-to-one and group training in person and online.',
  },
  'tema/sports': {
    title: 'Fitness trainers: one-to-one and groups',
    h1: 'Fitness and sports trainers',
    description: 'fitness and sports trainers: one-to-one sessions, small groups and training plans in person and online.',
  },

  // Places
  'vieta/riga': {
    title: 'Coaches, mentors and private tutors in Riga',
    h1: 'Coaches, mentors and private tutors in Riga',
    description: 'coaches, mentors, private tutors and masters in Riga. Consultations, private lessons and courses in person, prices shown.',
  },
  'vieta/visa-latvija': {
    title: 'Coaches and mentors online across Latvia',
    h1: 'Coaches, mentors and tutors across Latvia',
    description: 'coaches, mentors and tutors who work across Latvia and online. Consultations and private lessons online.',
  },
  'vieta/pieriga': {
    title: 'Coaches, mentors and tutors near Riga',
    h1: 'Coaches, mentors and tutors in the Riga region',
    description: 'coaches, mentors and tutors in the Riga region: consultations, private lessons and courses in person and online.',
  },
}
