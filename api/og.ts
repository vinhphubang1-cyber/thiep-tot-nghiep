import { metric } from '@vercel/functions'
import { resolveOgGuestContext } from './_lib/guestLookup.js'
import { renderOgCoverPng } from './_lib/renderOgCover.js'

export async function GET(request: Request): Promise<Response> {
  const startedAt = performance.now()
  let personalizedTag = 'false'
  let sessionTag = 'all'

  try {
    const url = new URL(request.url)
    const rawTo = url.searchParams.get('to')
    const guest = await resolveOgGuestContext(rawTo)

    personalizedTag = guest.isPersonalized ? 'true' : 'false'
    sessionTag = guest.session

    const png = await renderOgCoverPng({
      guestName: guest.guestName,
      sessionTimeDisplay: guest.sessionTimeDisplay,
      meta: guest.meta,
    })

    metric('og_cover.rendered', 1, {
      outcome: 'success',
      personalized: personalizedTag,
      session: sessionTag,
    })

    return new Response(Buffer.from(png), {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control':
          'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
      },
    })
  } catch (err) {
    console.error('[api/og] Failed to render OG cover:', err)
    metric('og_cover.rendered', 1, {
      outcome: 'error',
      personalized: personalizedTag,
      session: sessionTag,
    })

    const fallbackUrl = new URL('/assets/pbv/og-cover.jpg', request.url)
    return Response.redirect(fallbackUrl.toString(), 302)
  } finally {
    metric('og_cover.duration_ms', performance.now() - startedAt, {
      personalized: personalizedTag,
    })
  }
}

export const HEAD = GET
