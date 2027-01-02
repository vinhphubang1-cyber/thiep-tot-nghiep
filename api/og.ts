import { metric } from '@vercel/functions'
import {
  decodeGroupOgToken,
  normalizeSession,
  resolveOgGroupContext,
  resolveOgGuestContext,
  type GuestInviteSession,
} from './_lib/guestLookup.js'
import { renderOgCoverJpeg } from './_lib/renderOgCover.js'

const SLUG_SESSION_VERSION_RE = /(?:-(all|morning|afternoon))?-v\d+$/i

function parseOgSlugParams(url: URL): {
  rawTo: string | null
  groupName: string | null
  session: GuestInviteSession
} {
  const slug = url.searchParams.get('slug')
  if (slug) {
    const suffixMatch = slug.match(SLUG_SESSION_VERSION_RE)
    const session = normalizeSession(suffixMatch?.[1])
    const baseSlug = slug.replace(SLUG_SESSION_VERSION_RE, '')
    if (baseSlug.startsWith('grp-')) {
      const decodedGroup = decodeGroupOgToken(baseSlug)
      return { rawTo: null, groupName: decodedGroup || null, session }
    }
    return { rawTo: baseSlug, groupName: null, session }
  }

  const rawTo = url.searchParams.get('to')
  if (rawTo) {
    return { rawTo, groupName: null, session: 'all' }
  }

  const rawGroup = url.searchParams.get('group')
  const rawSession = url.searchParams.get('session')
  return {
    rawTo: null,
    groupName: rawGroup,
    session: normalizeSession(rawSession),
  }
}

export async function GET(request: Request): Promise<Response> {
  const startedAt = performance.now()
  let personalizedTag = 'false'
  let sessionTag = 'all'

  try {
    const url = new URL(request.url)
    const parsed = parseOgSlugParams(url)
    const guest = parsed.groupName
      ? await resolveOgGroupContext(parsed.groupName, parsed.session)
      : await resolveOgGuestContext(parsed.rawTo)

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
