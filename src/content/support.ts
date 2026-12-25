/**
 * Lapa /atbalstit: rekvizīti tiem, kas paši grib atbalstīt vietni.
 *
 * Vārdu "ziedojums" nelietojam ar nolūku: to saista ar sabiedriskā labuma
 * organizācijām un nodokļu atlaidi, ko SIA dot nevar. Pretī neko
 * nesolām: tiklīdz par naudu kaut ko dodam, tas ir pakalpojums ar PVN.
 */
export const SUPPORT_PAYMENT = {
  recipient: 'SIA "Forge Core"',
  reg: '40203671821',
  bank: 'Swedbank AS',
  iban: 'LV59HABA0551062376357',
  bic: 'HABALV22',
  /** Visās valodās latviski, lai bankas izrakstā mērķis ir viens un tas pats */
  purpose: 'Brīvprātīgs atbalsts MentorMe.lv attīstībai',
}

type SupportPage = {
  title: string
  lead: string
  recipient: string
  reg: string
  bank: string
  purpose: string
  note: string
}

export const SUPPORT_PAGE: Record<string, SupportPage> = {
  lv: {
    title: 'Atbalstīt MentorMe.lv',
    lead: 'Ja MentorMe.lv tev ir noderējis un gribi palīdzēt to attīstīt, vari ieskaitīt jebkuru summu.',
    recipient: 'Saņēmējs',
    reg: 'Reģistrācijas numurs',
    bank: 'Banka',
    purpose: 'Maksājuma mērķis',
    note: 'Tas ir brīvprātīgs atbalsts bez pretpakalpojuma. Tas neietekmē profila vietu sarakstā un nedod nodokļu atlaidi.',
  },
  en: {
    title: 'Support MentorMe.lv',
    lead: 'If MentorMe.lv has been useful to you and you would like to help it grow, you can transfer any amount.',
    recipient: 'Recipient',
    reg: 'Registration number',
    bank: 'Bank',
    purpose: 'Payment reference',
    note: 'This is voluntary support with nothing given in return. It does not affect where a profile appears in the list and is not tax-deductible.',
  },
  ru: {
    title: 'Поддержать MentorMe.lv',
    lead: 'Если MentorMe.lv оказался вам полезен и вы хотите помочь его развитию, можно перечислить любую сумму.',
    recipient: 'Получатель',
    reg: 'Регистрационный номер',
    bank: 'Банк',
    purpose: 'Назначение платежа',
    note: 'Это добровольная поддержка без встречных услуг. Она не влияет на место профиля в списке и не даёт налоговых льгот.',
  },
}
