// This file is generated with cursor.

import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function ResetPassword() {
  const { resetToken } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { resetPassword } = useAuth()

  const [email, setEmail] = useState(
    typeof location.state?.email === 'string' ? location.state.email : ''
  )
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  if (!resetToken) {
    return (
      <main className="page-main page-main--form">
        <h1 className="page-title">Reset Password</h1>
        <p className="page-lead">Reset link is missing or invalid.</p>
      </main>
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    try {
      await resetPassword(resetToken, email.trim(), password)
      setSuccess(true)
    } catch (err) {
      if (err.status === 401) {
        setError('Email does not match this reset token.')
      } else if (err.status === 404) {
        setError('Reset token not found or already used.')
      } else if (err.status === 410) {
        setError('Reset token has expired. Please request a new one.')
      } else {
        setError(err.message || 'Reset failed.')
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
        onClick={() => navigate('/login')}
      >
        ← Back to login
      </button>
      <h1 className="page-title">Reset Password</h1>
      <p className="page-lead">Enter your email and choose a new password.</p>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {success ? (
        <div className="form-success-block">
          <p>Your password has been reset successfully.</p>
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => navigate('/login')}
          >
            Go to Login
          </button>
        </div>
      ) : (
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
            <span className="field-label">New Password</span>
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="8-20 chars, upper, lower, number, special"
            />
          </label>
          <label className="field">
            <span className="field-label">Confirm New Password</span>
            <input
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </label>
          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            {loading ? 'Resetting…' : 'Reset Password'}
          </button>
        </form>
      )}
    </main>
  )
}
