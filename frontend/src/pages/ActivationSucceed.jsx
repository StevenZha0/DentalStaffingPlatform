// This file is generated with cursor.

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function ActivationSucceed() {
  const navigate = useNavigate()
  const [secondsLeft, setSecondsLeft] = useState(5)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      navigate('/login', { replace: true })
    }, 5000)

    return () => window.clearTimeout(timer)
  }, [navigate])

  useEffect(() => {
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 1))
    }, 1000)

    return () => window.clearInterval(interval)
  }, [])

  return (
    <main className="page-main page-main--form">
      <h1 className="page-title">Activation successful</h1>
      <p className="page-lead">
        Your account has been activated successfully. You will be redirected to
        the login page in {secondsLeft} second{secondsLeft === 1 ? '' : 's'}.
      </p>
    </main>
  )
}
