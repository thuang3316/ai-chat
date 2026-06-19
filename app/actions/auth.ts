'use server'

import { AuthError } from 'next-auth'
import bcrypt from 'bcryptjs'
import { signIn, signOut } from '@/auth'
import { createUser, getUserByEmail } from '@/app/lib/queries'
import {
  SignupFormSchema,
  LoginFormSchema,
  type FormState,
} from '@/app/lib/definitions'

export async function signup(
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  const parsed = SignupFormSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
  })
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' }
  }

  const { name, email, password } = parsed.data

  if (await getUserByEmail(email)) {
    return { error: 'An account with this email already exists.' }
  }

  const passwordHash = await bcrypt.hash(password, 10)
  await createUser(email, name, passwordHash)

  try {
    // Logs the new user in and redirects to /chat (throws NEXT_REDIRECT).
    await signIn('credentials', { email, password, redirectTo: '/chat' })
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: 'Account created, but sign-in failed. Try logging in.' }
    }
    throw error // re-throw the redirect
  }
  return undefined
}

export async function login(
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  const parsed = LoginFormSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' }
  }

  const { email, password } = parsed.data

  try {
    await signIn('credentials', { email, password, redirectTo: '/chat' })
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: 'Invalid email or password.' }
    }
    throw error // re-throw the redirect
  }
  return undefined
}

export async function logout() {
  await signOut({ redirectTo: '/' })
}
