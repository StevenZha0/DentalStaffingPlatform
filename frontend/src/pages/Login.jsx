// This file is generated with cursor.

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Login({ onNavigate }) {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const role = await login(email, password)
      if (role === 'regular') navigate('/user/profile')
      else if (role === 'business') navigate('/business')
      else if (role === 'admin') navigate('/admin')
      else navigate('/')
    } catch (err) {
      if (err.status === 403) {
        setError(
          'Your account is not activated yet. Please check your email for the activation link.'
        )
      } else if (err.status === 401) {
        setError('Invalid email or password.')
      } else {
        setError(err.message || 'Login failed.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page-main page-main--form">
      <button
        type="button"
        className="back-link"
        onClick={() => onNavigate('home')}
      >
        ← Back to home
      </button>
      <h1 className="page-title">Log in</h1>
      <p className="page-lead">
        Sign in with the email and password for your candidate or business
        account.
      </p>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="field">
          <span className="field-label">Email</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="field">
          <span className="field-label">Password</span>
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={loading}
        >
          {loading ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p className="form-footer">
        <button
          type="button"
          className="inline-link"
          onClick={() => navigate('/forgot-password')}
        >
          Forgot password?
        </button>
      </p>
      <p className="form-footer">
        No account yet?{' '}
        <button
          type="button"
          className="inline-link"
          onClick={() => onNavigate('register')}
        >
          Sign up
        </button>
      </p>
    </main>
  )
}
