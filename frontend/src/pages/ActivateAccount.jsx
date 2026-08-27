// This file is generated with cursor.

import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { api } from '../utils/api'

export default function ActivateAccount() {
  const location = useLocation()
  const navigate = useNavigate()
  const [status, setStatus] = useState('idle')
  const [message, setMessage] = useState('')
  const email = location.state?.email
  const searchToken = new URLSearchParams(location.search).get('token')
  const resetToken = location.state?.resetToken || searchToken

  async function handleActivate() {
    if (!resetToken) {
      setStatus('error')
      setMessage(
        'Activation token is missing. Please use the link sent to your email or register again.'
      )
      return
    }

    setStatus('pending')
    setMessage('')
    try {
      await api.post(`/auth/activates/${encodeURIComponent(resetToken)}`)
      navigate('/activation-succeed', { replace: true })
    } catch (err) {
      const statusCode = err?.status
      if (statusCode === 410) {
        navigate('/activation-fail?reason=expired', { replace: true })
      } else if (statusCode === 401) {
        navigate('/activation-fail?reason=used', { replace: true })
      } else {
        setStatus('error')
        setMessage(err?.message || 'Activation failed. Please try again.')
      }
    }
  }

  return (
    <main className="page-main page-main--form">
      <h1 className="page-title">Activate your account</h1>
      <p className="page-lead">
        A link for activating your account has been sent to your email. Please check your email and click the link to activate your account.
      </p>

      {message && (
        <p className={`form-message form-message--${status}`} role="alert">
          {message}
        </p>
      )}

      <button
        type="button"
        className="btn btn-primary btn-block"
        onClick={handleActivate}
        disabled={status === 'pending'}
      >
        {status === 'pending' ? 'Activating…' : 'Activate account'}
      </button>

      {status === 'expired' && (
        <p className="form-footer">
          <button
            type="button"
            className="inline-link"
            onClick={() => navigate('/register')}
          >
            Register again
          </button>
        </p>
      )}

      {status === 'used' && (
        <p className="form-footer">
          <button
            type="button"
            className="inline-link"
            onClick={() => navigate('/login')}
          >
            Log in
          </button>
        </p>
      )}

      {status === 'idle' && !resetToken && (
        <p className="form-footer">
          No activation token was provided. Please use the link sent to your email or register again.
        </p>
      )}
    </main>
  )
}
