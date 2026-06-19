import { NextResponse } from 'next/server'
import { auth } from '@/auth'

// Optimistic, cookie-based route gating. The authoritative check still happens
// in `verifySession()` (the DAL) inside every page/action/route handler.
//
// `proxy.ts` is the Next.js 16 replacement for `middleware.ts`.
export default auth((req) => {
  const { nextUrl } = req
  const isLoggedIn = !!req.auth?.user
  const isAuthPage =
    nextUrl.pathname === '/' || nextUrl.pathname === '/sign-up'
  const isProtected = nextUrl.pathname.startsWith('/chat')

  if (isProtected && !isLoggedIn) {
    return NextResponse.redirect(new URL('/', nextUrl))
  }
  if (isAuthPage && isLoggedIn) {
    return NextResponse.redirect(new URL('/chat', nextUrl))
  }
  return NextResponse.next()
})

export const config = {
  // Run on everything except API routes, Next internals, and static assets.
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
}
