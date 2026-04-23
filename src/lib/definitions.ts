import * as z from 'zod'

export const SignupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').trim(),
  email: z.string().email('Please enter a valid email').trim(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[a-zA-Z]/, 'Password must contain at least one letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
})

export const LoginSchema = z.object({
  email: z.string().email('Please enter a valid email').trim(),
  password: z.string().min(1, 'Password is required'),
})

export type FormState =
  | {
      errors?: Record<string, string[]>
      message?: string
    }
  | undefined
