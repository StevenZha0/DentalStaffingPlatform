// This file is generated with cursor.

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const { requestPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [cooldownSeconds, setCooldownSeconds] = useState(0)
  const [showEmailSentMessage, setShowEmailSentMessage] = useState(false)
  const [issuedResetToken, setIssuedResetToken] = useState(null)

  const cooldownActive = cooldownSeconds > 0

  useEffect(() => {
    if (!cooldownActive) return undefined
    const id = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [cooldownActive])

  async function handleSubmit(e) {
    e.preventDefault()
    if (cooldownSeconds > 0) return
    setError('')
    setLoading(true)
    try {
      const res = await requestPasswordReset(email.trim())
      const wait =
        typeof res?.retry_after_seconds === 'number' && res.retry_after_seconds > 0
          ? Math.ceil(res.retry_after_seconds)
          : 60
      setShowEmailSentMessage(true)
      setCooldownSeconds(wait)
      const t = res?.resetToken
      setIssuedResetToken(
        typeof t === 'string' && t.trim() ? t.trim() : null
      )
    } catch (err) {
      if (err.status === 404) {
        setError('No account found with that email address.')
      } else if (err.status === 429) {
        const wait =
          typeof err.data?.retry_after_seconds === 'number' &&
          err.data.retry_after_seconds > 0
            ? Math.ceil(err.data.retry_after_seconds)
            : 60
        setCooldownSeconds(wait)
        setError('Too many requests. Please wait before trying again.')
      } else {
        setError(err.message || 'Request failed.')
      }
    } finally {
      setLoading(false)
    }
  }

  const onCooldown = cooldownSeconds > 0

  return (
    <main className="page-main page-main--form">
      <button
        type="button"
        className="back-link"
        onClick={() => navigate('/login')}
      >
        ← Back to login
      </button>
      <h1 className="page-title">Forgot Password</h1>

      {showEmailSentMessage && !error && (
        <div className="form-success-block">
          <p className="form-success" role="status">
            A link to reset your password has been sent to your email.
            Please check your email and click the link to set a new password.
          </p>
          {issuedResetToken && (
            <button
              type="button"
              className="btn btn-secondary btn-block"
              onClick={() =>
                navigate(`/auth/resets/${encodeURIComponent(issuedResetToken)}`, {
                  state: { email: email.trim() || undefined },
                })
              }
            >
              Continue to set new password
            </button>
          )}
        </div>
      )}

      {!showEmailSentMessage && (
        <p className="page-lead">
          Enter your account email and we&apos;ll send you a link to reset your
          password.
        </p>
      )}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {onCooldown && (
        <p className="form-success-hint" aria-live="polite">
          You can request another link in{' '}
          <strong>
            {cooldownSeconds} second{cooldownSeconds === 1 ? '' : 's'}
          </strong>
          .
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
            disabled={onCooldown}
          />
        </label>
        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={loading || onCooldown}
        >
          {loading
            ? 'Requesting…'
            : onCooldown
              ? `Wait ${cooldownSeconds}s`
              : 'Request Reset Link'}
        </button>
      </form>
    </main>
  )
}
