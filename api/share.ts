import { readFileSync } from 'node:fs'
import path from 'node:path'
import { metric, waitUntil } from '@vercel/functions'
import {
  resolveOgGroupContext,
  resolveOgGuestContext,
} from './_lib/guestLookup.js'

let cachedIndexHtml: string | null = null

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

async function loadBaseIndexHtml(origin: string): Promise<string> {
  if (cachedIndexHtml) return cachedIndexHtml

  try {
    const diskHtml = readFileSync(
      path.resolve(process.cwd(), 'dist/index.html'),
      'utf-8',
    )
    if (diskHtml.includes('<div id="root">')) {
      cachedIndexHtml = diskHtml
      return diskHtml
    }
  } catch {
    // Fall back to static CDN fetch of /index.html on Vercel
  }

  const res = await fetch(`${origin}/index.html`, {
    headers: { Accept: 'text/html' },
    signal: AbortSignal.timeout(3000),
  })
  if (!res.ok) {
    throw new Error(`INDEX_HTML_FETCH_${res.status}`)
  }
  const html = await res.text()
  cachedIndexHtml = html
  return html
}

function replaceMetaTag(
  html: string,
  attrName: 'name' | 'property',
  attrValue: string,
  newContent: string,
): string {
  const escapedContent = escapeHtmlAttr(newContent)
  const regex = new RegExp(
    `<meta\\s+[^>]*${attrName}=["']${attrValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*>`,
    'i',
  )
  const replacement = `<meta ${attrName}="${attrValue}" content="${escapedContent}" />`
  if (regex.test(html)) {
    return html.replace(regex, replacement)
  }
  return html.replace('</head>', `    ${replacement}\n  </head>`)
}

export async function GET(request: Request): Promise<Response> {
  const startedAt = performance.now()
  let personalizedTag = 'false'

  try {
    const url = new URL(request.url)
    const origin = url.origin
    const rawTo = url.searchParams.get('to')
    const rawGroup = url.searchParams.get('group')
    const rawSession = url.searchParams.get('session')
    const isThanksMode = url.searchParams.get('mode') === 'thanks'

    const [baseHtml, guest] = await Promise.all([
      loadBaseIndexHtml(origin),
      rawTo
        ? resolveOgGuestContext(rawTo)
        : !isThanksMode && rawGroup
          ? resolveOgGroupContext(rawGroup, rawSession)
          : resolveOgGuestContext(null),
    ])

    personalizedTag = guest.isPersonalized ? 'true' : 'false'

    const { meta, guestName, sessionTimeDisplay, canonicalTo, groupOgToken } =
      guest
    const title = isThanksMode
      ? guest.isPersonalized
        ? `Thiệp Cảm Ơn · Gửi ${guestName} — ${meta.graduateName}`
        : `Thiệp Cảm Ơn Lễ Tốt Nghiệp · ${meta.graduateName}`
      : guest.isPersonalized
        ? `Thư Mời ${meta.vietnameseTitle} · Kính mời ${guestName}`
        : `Thư Mời ${meta.vietnameseTitle} · ${meta.graduateName}`

    const description = isThanksMode
      ? guest.isPersonalized
        ? `Cảm ơn ${guestName} đã đến chung vui và mang theo thật nhiều ấm áp trong ngày tốt nghiệp của ${meta.graduateName}. Mở thiệp để tự tay cắm một bình hoa nhỏ gửi riêng bạn nhé!`
        : `Lời cảm ơn chân thành từ ${meta.graduateName} sau ngày Lễ Tốt Nghiệp. Dán link thiệp mời của bạn để mở bình hoa và lá thư dành riêng cho bạn nhé!`
      : guest.isPersonalized
        ? `Trân trọng kính mời ${guestName} đến chung vui ${meta.vietnameseTitle} của ${meta.graduateName} · ${meta.dateDisplay} (${sessionTimeDisplay}) tại ${meta.venueName}.`
        : `Trân trọng kính mời bạn đến chung vui ${meta.vietnameseTitle} của ${meta.graduateName} · ${meta.dateDisplay} (${sessionTimeDisplay}) tại ${meta.venueName}.`

    const groupPageUrl =
      guest.isGroup && guestName
        ? `${origin}/?group=${encodeURIComponent(guestName)}${
            guest.session !== 'all' ? `&session=${guest.session}` : ''
          }`
        : ''

    const pageUrl = isThanksMode
      ? canonicalTo
        ? `${origin}/cam-on?to=${encodeURIComponent(canonicalTo)}`
        : `${origin}/cam-on`
      : canonicalTo
        ? `${origin}/?to=${encodeURIComponent(canonicalTo)}`
        : groupPageUrl || `${origin}/`

    const ogSlug = canonicalTo || groupOgToken
    const ogImageUrl = isThanksMode
      ? `${origin}/assets/thankyou/meadow-sky.jpg`
      : ogSlug
        ? `${origin}/og/${encodeURIComponent(ogSlug)}-${guest.session}-v4.jpg`
        : `${origin}/assets/pbv/og-cover.jpg?v=4`

    const ogImageAlt = isThanksMode
      ? `Thiệp cảm ơn sau Lễ Tốt Nghiệp từ ${meta.graduateName}`
      : `Thư mời ${meta.vietnameseTitle} của ${meta.graduateName} trân trọng kính mời ${guestName}`

    if (ogSlug && !isThanksMode) {
      waitUntil(
        fetch(ogImageUrl, {
          headers: { 'X-OG-Prewarm': '1' },
          signal: AbortSignal.timeout(8000),
        })
          .then((res) => res.arrayBuffer())
          .catch(() => undefined),
      )
    }

    let html = baseHtml.replace(
      /<title>[\s\S]*?<\/title>/i,
      `<title>${escapeHtmlText(title)}</title>`,
    )

    html = replaceMetaTag(html, 'name', 'description', description)
    html = replaceMetaTag(html, 'property', 'og:url', pageUrl)
    html = replaceMetaTag(html, 'property', 'og:title', title)
    html = replaceMetaTag(html, 'property', 'og:description', description)
    html = replaceMetaTag(html, 'property', 'og:image', ogImageUrl)
    html = replaceMetaTag(html, 'property', 'og:image:secure_url', ogImageUrl)
    html = replaceMetaTag(html, 'property', 'og:image:type', 'image/jpeg')
    html = replaceMetaTag(
      html,
      'property',
      'og:image:width',
      isThanksMode ? '864' : '1200',
    )
    html = replaceMetaTag(
      html,
      'property',
      'og:image:height',
      isThanksMode ? '1152' : '630',
    )
    html = replaceMetaTag(html, 'property', 'og:image:alt', ogImageAlt)
    html = replaceMetaTag(html, 'name', 'twitter:title', title)
    html = replaceMetaTag(html, 'name', 'twitter:description', description)
    html = replaceMetaTag(html, 'name', 'twitter:image', ogImageUrl)

    metric('share_preview.served', 1, {
      outcome: 'success',
      personalized: personalizedTag,
    })

    return new Response(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control':
          'public, max-age=0, s-maxage=120, stale-while-revalidate=600',
      },
    })
  } catch (err) {
    console.error('[api/share] Failed to serve personalized HTML:', err)
    metric('share_preview.served', 1, {
      outcome: 'error',
      personalized: personalizedTag,
    })
    const fallbackUrl = new URL('/index.html', request.url)
    const fallbackRes = await fetch(fallbackUrl.toString())
    return new Response(fallbackRes.body, {
      status: fallbackRes.status,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    })
  } finally {
    metric('share_preview.duration_ms', performance.now() - startedAt, {
      personalized: personalizedTag,
    })
  }
}

export const HEAD = GET
