import { z } from 'zod'

export const SignupFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.').trim(),
  email: z.email('Please enter a valid email.').trim().toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
})

export const LoginFormSchema = z.object({
  email: z.email('Please enter a valid email.').trim().toLowerCase(),
  password: z.string().min(1, 'Password is required.'),
})

// Shape returned by the auth Server Actions to <form> via useActionState.
export type FormState = { error?: string } | undefined
