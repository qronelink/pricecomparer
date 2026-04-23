'use server'

import bcrypt from 'bcryptjs'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { createSession, deleteSession } from '@/lib/session'
import { SignupSchema, LoginSchema, FormState } from '@/lib/definitions'

export async function signup(state: FormState, formData: FormData): Promise<FormState> {
  const validated = SignupSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
  })

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors }
  }

  const { name, email, password } = validated.data
  const hashedPassword = await bcrypt.hash(password, 10)

  const existing = await db.user.findUnique({ where: { email } })
  if (existing) {
    return { errors: { email: ['Email already in use'] } }
  }

  const user = await db.user.create({
    data: { name, email, password: hashedPassword },
  })

  await createSession(user.id, user.role)
  redirect('/dashboard')
}

export async function login(state: FormState, formData: FormData): Promise<FormState> {
  const validated = LoginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors }
  }

  const { email, password } = validated.data
  const user = await db.user.findUnique({ where: { email } })

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return { errors: { email: ['Invalid email or password'] } }
  }

  await createSession(user.id, user.role)

  if (user.role === 'admin') {
    redirect('/admin')
  }
  redirect('/dashboard')
}

export async function logout() {
  await deleteSession()
  redirect('/login')
}
