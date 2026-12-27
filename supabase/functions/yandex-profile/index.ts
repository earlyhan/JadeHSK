// Supabase Auth calls this endpoint with a Yandex access token, not a Supabase JWT.
Deno.serve(async (request: Request) => {
  const reject = (status: number) => new Response(null, {status})
  if (request.method !== 'GET') return reject(405)
  const client = Deno.env.get('YANDEX_CLIENT_ID') || '58c1d3a077ed48a28dde08f77dff7678'
  const token = /^Bearer ([^\s]+)$/i.exec(request.headers.get('authorization') || '')?.[1]
  if (!token) return reject(401)
  try {
    const response = await fetch('https://login.yandex.ru/info?format=json', {
      headers: {Authorization: 'OAuth ' + token},
      redirect: 'error',
      signal: AbortSignal.timeout(5000)
    })
    if (!response.ok) return reject(response.status >= 500 ? 502 : 401)
    const profile = await response.json()
    if (profile.client_id !== client || typeof profile.id !== 'string' || !profile.id ||
        typeof profile.default_email !== 'string' || !profile.default_email.includes('@')) return reject(403)
    // Never mark an email verified based solely on its presence.
    return Response.json({sub: profile.id, email: profile.default_email, email_verified: false},
      {headers: {'Cache-Control': 'no-store'}})
  } catch {
    return reject(502)
  }
})
