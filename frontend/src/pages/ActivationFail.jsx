// This file is generated with cursor.

import { useLocation, useNavigate } from 'react-router-dom'

export default function ActivationFail() {
  const location = useLocation()
  const navigate = useNavigate()
  const reason = new URLSearchParams(location.search).get('reason')

  const isExpired = reason === 'expired'
  const isUsed = reason === 'used'

  const helpMessage = isExpired
    ? 'Your activation token has expired. You can register again to receive a new activation email.'
    : isUsed
      ? 'Your activation token has already been used. You can log in with your existing account.'
      : 'Your activation token has expired or has already been used.'

  const registerLabel = isExpired
    ? 'Register again'
    : 'Register again'
  const loginLabel = isUsed
    ? 'Log in'
    : 'Log in'

  return (
    <main className="page-main page-main--form">
      <h1 className="page-title">Activation failed</h1>
      <p className="page-lead">{helpMessage}</p>

      <div className="activation-fail-actions">
        <div className="activation-fail-action">
          <p className="activation-fail-action-copy">
            Need a fresh activation token?
          </p>
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => navigate('/register')}
          >
            {registerLabel}
          </button>
        </div>

        <div className="activation-fail-action">
          <p className="activation-fail-action-copy">
            Already activated your account?
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-block"
            onClick={() => navigate('/login')}
          >
            {loginLabel}
          </button>
        </div>
      </div>
    </main>
  )
}
