/**
 * Resolves 3-tier responsive image sources while preserving original full-resolution
 * master files untouched for Lightbox viewing and external/host-uploaded images.
 *
 * - On-page display slots -> Retina 3x WebP (~1280-1600px, visually identical to original, ~12x lower VRAM)
 * - Mini filmstrip thumbnails -> Lightweight 280px WebP (~8KB each, eliminates GPU texture thrashing)
 * - Lightbox zoom views -> Original master JPEG/PNG (100% native camera resolution)
 */
export function getDisplayImageSrc(src: string): string {
  if (!src) return src

  const pbvMatch = src.match(/^\/assets\/pbv\/([^/]+)\.jpg$/i)
  if (pbvMatch && pbvMatch[1].toLowerCase() !== 'og-cover') {
    const stem = pbvMatch[1]
    const v =
      stem === 'lookbook-1-hub' || stem === 'spread-right' ? '?v=2' : ''
    return `/assets/pbv/display/${stem}.webp${v}`
  }

  const storyMatch = src.match(/^\/assets\/story\/([^/]+)\.jpg$/i)
  if (storyMatch) {
    return `/assets/story/display/${storyMatch[1]}.webp`
  }

  if (src === '/assets/stickers/pbv-cutout.png') {
    return '/assets/stickers/pbv-cutout-display.webp'
  }

  return src
}

export function getThumbImageSrc(src: string): string {
  if (!src) return src

  const storyMatch = src.match(/^\/assets\/story\/([^/]+)\.jpg$/i)
  if (storyMatch) {
    return `/assets/story/thumb/${storyMatch[1]}.webp`
  }

  return getDisplayImageSrc(src)
}
