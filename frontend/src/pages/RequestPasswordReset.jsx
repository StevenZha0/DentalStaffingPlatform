// This file is generated with cursor.

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function RequestPasswordReset({ onNavigate }) {
  const navigate = useNavigate()
  const { requestPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setIsSubmitting(true)

    try {
      await requestPasswordReset({ email })
      setMessage('If an account with that email exists, a password reset link has been sent.')
    } catch (err) {
      setError(err.message || 'Failed to request password reset.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="page-main page-main--form">
      <button
        type="button"
        className="back-link"
        onClick={() => onNavigate('login')}
      >
        ← Back to login
      </button>
      <h1 className="page-title">Reset Password</h1>
      <p className="page-lead">
        Enter your email address and we'll send you a link to reset your password.
      </p>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="form-success" role="alert">
          {message}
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
        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Sending...' : 'Send Reset Link'}
        </button>
      </form>
    </main>
  )
}
