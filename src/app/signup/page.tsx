'use client'

import { useActionState } from 'react'
import { signup } from '@/app/actions/auth'
import Link from 'next/link'

export default function SignupPage() {
  const [state, action, pending] = useActionState(signup, undefined)

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #F8FAFC 0%, #EEF2FF 100%)', padding: '2rem 1rem' }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Link href="/" className="nav-logo" style={{ fontSize: '1.75rem', display: 'inline-block', marginBottom: '0.5rem' }}>💰 PriceCompare</Link>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Create account</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Start comparing and saving today</p>
        </div>
        <div className="card card-body" style={{ boxShadow: 'var(--shadow-xl)' }}>
          <form action={action} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="input-group">
              <label htmlFor="name">Full Name</label>
              <input id="name" name="name" type="text" placeholder="John Doe" className={`input ${state?.errors?.name ? 'input-error' : ''}`} />
              {state?.errors?.name && <span className="error-text">{state.errors.name[0]}</span>}
            </div>
            <div className="input-group">
              <label htmlFor="email">Email Address</label>
              <input id="email" name="email" type="email" placeholder="you@example.com" className={`input ${state?.errors?.email ? 'input-error' : ''}`} />
              {state?.errors?.email && <span className="error-text">{state.errors.email[0]}</span>}
            </div>
            <div className="input-group">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" placeholder="••••••••" className={`input ${state?.errors?.password ? 'input-error' : ''}`} />
              {state?.errors?.password && <span className="error-text">{state.errors.password[0]}</span>}
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Min 8 chars, one letter, one number</span>
            </div>
            {state?.message && (
              <div style={{ background: '#FEE2E2', color: '#991B1B', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem' }}>{state.message}</div>
            )}
            <button type="submit" disabled={pending} className="btn btn-primary btn-lg" style={{ width: '100%' }}>
              {pending ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link href="/login" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
