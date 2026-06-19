import { AuthForm } from '@/app/components/AuthForm'
import { login } from '@/app/actions/auth'

// Homepage = login page. Unauthenticated users land here; `proxy.ts` redirects
// already-authenticated users to /chat.
export default function LoginPage() {
  return <AuthForm mode="login" action={login} />
}
