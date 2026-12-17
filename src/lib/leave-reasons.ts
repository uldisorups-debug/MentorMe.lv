/**
 * Iemesli, kāpēc cilvēks dzēš kontu. Datubāzē glabājam atslēgu, nevis
 * tekstu, lai administrācijā tos var saskaitīt neatkarīgi no valodas.
 * Teksti: messages/*.json, Account.reason_<atslēga>.
 */
export const LEAVE_REASONS = [
  'not_needed',
  'not_for_me',
  'no_association',
  'no_clients',
  'hard_to_use',
  'privacy',
  'by_mistake',
] as const

export type LeaveReason = (typeof LEAVE_REASONS)[number]
