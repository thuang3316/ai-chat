import 'server-only'
import { cache } from 'react'
import { redirect } from 'next/navigation'
import { auth } from '@/auth'

/**
 * The real auth check used by pages, Server Actions, and Route Handlers.
 * Redirects to the login page if there's no valid session. `cache()` dedupes
 * the work across a single render pass.
 */
export const verifySession = cache(async () => {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/')
  }
  return {
    userId: session.user.id,
    name: session.user.name ?? '',
    email: session.user.email ?? '',
  }
})
