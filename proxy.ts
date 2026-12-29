import { next, rewrite } from '@vercel/functions'

export default function proxy(request: Request) {
  const url = new URL(request.url)
  if (url.pathname === '/' && url.searchParams.has('to')) {
    const target = new URL('/api/share', url.origin)
    target.search = url.search
    return rewrite(target)
  }
  return next()
}
