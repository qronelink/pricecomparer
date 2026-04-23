'use client'

import { useActionState } from 'react'
import { login } from '@/app/actions/auth'
import Link from 'next/link'

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, undefined)

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #F8FAFC 0%, #EEF2FF 100%)', padding: '2rem 1rem' }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Link href="/" className="nav-logo" style={{ fontSize: '1.75rem', display: 'inline-block', marginBottom: '0.5rem' }}>💰 PriceCompare</Link>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Welcome back</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Sign in to your account</p>
        </div>
        <div className="card card-body" style={{ boxShadow: 'var(--shadow-xl)' }}>
          <form action={action} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="input-group">
              <label htmlFor="email">Email Address</label>
              <input id="email" name="email" type="email" placeholder="you@example.com" className={`input ${state?.errors?.email ? 'input-error' : ''}`} />
              {state?.errors?.email && <span className="error-text">{state.errors.email[0]}</span>}
            </div>
            <div className="input-group">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" placeholder="••••••••" className={`input ${state?.errors?.password ? 'input-error' : ''}`} />
              {state?.errors?.password && <span className="error-text">{state.errors.password[0]}</span>}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Link href="/forgot-password" style={{ fontSize: '0.875rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: 500 }}>Forgot password?</Link>
            </div>
            {state?.message && (
              <div style={{ background: '#FEE2E2', color: '#991B1B', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem' }}>
                {state.message}
              </div>
            )}
            <button type="submit" disabled={pending} className="btn btn-primary btn-lg" style={{ width: '100%' }}>
              {pending ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Don't have an account?{' '}
            <Link href="/signup" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Sign Up</Link>
          </div>
          <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--bg)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <strong>Demo:</strong> admin@pricecompare.com / Admin@123 (admin)<br />
            Or create a new account to explore!
          </div>
        </div>
      </div>
    </div>
  )
}
