'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import type { FormState } from '@/app/lib/definitions'

type AuthAction = (
  state: FormState,
  formData: FormData
) => Promise<FormState>

export function AuthForm({
  mode,
  action,
}: {
  mode: 'login' | 'signup'
  action: AuthAction
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    action,
    undefined
  )
  const isSignup = mode === 'signup'

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold">
            {isSignup ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {isSignup
              ? 'Sign up to start chatting.'
              : 'Log in to continue your conversations.'}
          </p>
        </div>

        <form action={formAction} className="flex flex-col gap-4">
          {isSignup && (
            <Field
              label="Name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Jane Doe"
            />
          )}
          <Field
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
          />
          <Field
            label="Password"
            name="password"
            type="password"
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            placeholder="••••••••"
          />

          {state?.error && (
            <p className="text-sm text-red-400">{state.error}</p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="mt-2 rounded-lg bg-accent px-4 py-2.5 font-medium text-accent-foreground transition hover:opacity-90 disabled:opacity-60"
          >
            {pending
              ? 'Please wait…'
              : isSignup
                ? 'Sign up'
                : 'Log in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          {isSignup ? 'Already have an account? ' : "Don't have an account? "}
          <Link
            href={isSignup ? '/' : '/sign-up'}
            className="text-foreground underline underline-offset-4 hover:text-accent"
          >
            {isSignup ? 'Log in' : 'Sign up'}
          </Link>
        </p>
      </div>
    </div>
  )
}

function Field({
  label,
  name,
  type,
  autoComplete,
  placeholder,
}: {
  label: string
  name: string
  type: string
  autoComplete: string
  placeholder: string
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm text-muted">{label}</span>
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required
        className="rounded-lg border border-border bg-panel px-3 py-2.5 text-foreground outline-none placeholder:text-muted/60 focus:border-accent"
      />
    </label>
  )
}
