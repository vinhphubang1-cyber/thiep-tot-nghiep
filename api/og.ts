import { metric } from '@vercel/functions'
import { resolveOgGuestContext } from './_lib/guestLookup.js'
import { renderOgCoverJpeg } from './_lib/renderOgCover.js'

const SLUG_VERSION_SUFFIX_RE = /(?:-(?:all|morning|afternoon))?-v\d+$/i

function extractRawToParam(url: URL): string | null {
  const slug = url.searchParams.get('slug')
  if (slug) {
    return slug.replace(SLUG_VERSION_SUFFIX_RE, '')
  }
  return url.searchParams.get('to')
}

export async function GET(request: Request): Promise<Response> {
  const startedAt = performance.now()
  let personalizedTag = 'false'
  let sessionTag = 'all'

  try {
    const url = new URL(request.url)
    const rawTo = extractRawToParam(url)
    const guest = await resolveOgGuestContext(rawTo)

    personalizedTag = guest.isPersonalized ? 'true' : 'false'
    sessionTag = guest.session

    const jpeg = await renderOgCoverJpeg({
      guestName: guest.guestName,
      sessionTimeDisplay: guest.sessionTimeDisplay,
      meta: guest.meta,
    })
    const body = Buffer.from(jpeg)

    metric('og_cover.rendered', 1, {
      outcome: 'success',
      personalized: personalizedTag,
      session: sessionTag,
      format: 'jpeg',
    })

    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': 'image/jpeg',
        'Content-Length': String(body.byteLength),
        'Cache-Control':
          'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000',
        'CDN-Cache-Control':
          'public, s-maxage=604800, stale-while-revalidate=2592000',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (err) {
    console.error('[api/og] Failed to render OG cover:', err)
    metric('og_cover.rendered', 1, {
      outcome: 'error',
      personalized: personalizedTag,
      session: sessionTag,
      format: 'jpeg',
    })

    const fallbackUrl = new URL('/assets/pbv/og-cover.jpg', request.url)
    return Response.redirect(fallbackUrl.toString(), 302)
  } finally {
    metric('og_cover.duration_ms', performance.now() - startedAt, {
      personalized: personalizedTag,
    })
  }
}

export async function HEAD(): Promise<Response> {
  return new Response(null, {
    status: 200,
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
