import { AuthForm } from '@/app/components/AuthForm'
import { signup } from '@/app/actions/auth'

export default function SignUpPage() {
  return <AuthForm mode="signup" action={signup} />
}
