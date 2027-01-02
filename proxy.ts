import { next, rewrite } from '@vercel/functions'

export default function proxy(request: Request) {
  const url = new URL(request.url)
  if (
    url.pathname === '/' &&
    (url.searchParams.has('to') || url.searchParams.has('group'))
  ) {
    const target = new URL('/api/share', url.origin)
    target.search = url.search
    return rewrite(target)
  }
  if (url.pathname === '/cam-on' || url.pathname === '/cam-on/') {
    const target = new URL('/api/share', url.origin)
    target.search = url.search
    target.searchParams.set('mode', 'thanks')
    return rewrite(target)
  }
  return next()
}
