import Link from 'next/link'

export default function ForgotPasswordPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #F8FAFC 0%, #EEF2FF 100%)', padding: '2rem 1rem' }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Link href="/" className="nav-logo" style={{ fontSize: '1.75rem', display: 'inline-block', marginBottom: '0.5rem' }}>💰 PriceCompare</Link>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Forgot Password</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Enter your email to receive a reset link</p>
        </div>
        <div className="card card-body" style={{ boxShadow: 'var(--shadow-xl)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="input-group">
              <label htmlFor="email">Email Address</label>
              <input id="email" name="email" type="email" placeholder="you@example.com" className="input" />
            </div>
            <button className="btn btn-primary btn-lg" style={{ width: '100%' }}>Send Reset Link</button>
          </div>
          <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Remember your password?{' '}
            <Link href="/login" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
