/**
 * Publiskā adrese, uz kuru sūtīt cilvēku atpakaļ.
 *
 * Vercel aiz proxy request.url var saturēt iekšējo hostu; īstais domēns
 * ir x-forwarded-host. Izstrādē paliek localhost.
 */
export function publicOrigin(request: Request): string {
  const { origin } = new URL(request.url)
  const forwardedHost = request.headers.get('x-forwarded-host')
  const isDev = process.env.NODE_ENV === 'development'
  return isDev || !forwardedHost ? origin : `https://${forwardedHost}`
}
