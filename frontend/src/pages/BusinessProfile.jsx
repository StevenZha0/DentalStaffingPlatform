// This file is generated with cursor.
// All avatars are impoted from https://www.dicebear.com/.

import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../utils/api'
import './BusinessProfile.css'

export default function BusinessProfile() {
  const { businessId } = useParams()
  const navigate = useNavigate()
  const [business, setBusiness] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    fetch(`${api.API_BASE}/businesses/${encodeURIComponent(businessId)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`Business not found (${res.status})`)
        return res.json()
      })
      .then((data) => {
        if (!cancelled) setBusiness(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [businessId])

  if (loading) {
    return (
      <main className="page-main">
        <p>Loading business…</p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="page-main">
        <p className="bp-error">{error}</p>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => navigate('/')}
        >
          Back to Home
        </button>
      </main>
    )
  }

  if (!business) return null

  const avatarUrl = business.avatar
    ? `${api.API_BASE}${business.avatar}`
    : `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(business.business_name)}`

  const locationLabel =
    business.postal_address ||
    (business.location
      ? `${business.location.lat.toFixed(4)}, ${business.location.lon.toFixed(4)}`
      : null)

  return (
    <main className="page-main bp-page">
      <button
        type="button"
        className="back-link"
        onClick={() => navigate(-1)}
      >
        ← Back
      </button>

      <div className="bp-header">
        <img
          className="bp-avatar"
          src={avatarUrl}
          alt={business.business_name}
          width="80"
          height="80"
        />
        <div className="bp-header-info">
          <h1 className="bp-name">{business.business_name}</h1>
          {locationLabel && <p className="bp-location">{locationLabel}</p>}
        </div>
      </div>

      {business.biography && (
        <section className="bp-section">
          <h2 className="bp-section-title">About</h2>
          <p className="bp-bio">{business.biography}</p>
        </section>
      )}

      <section className="bp-section">
        <h2 className="bp-section-title">Contact Information</h2>
        <dl className="bp-info-grid">
          <div className="bp-info-item">
            <dt>Email</dt>
            <dd>{business.email}</dd>
          </div>
          <div className="bp-info-item">
            <dt>Phone</dt>
            <dd>{business.phone_number || '—'}</dd>
          </div>
          <div className="bp-info-item">
            <dt>Address</dt>
            <dd>{business.postal_address || '—'}</dd>
          </div>
          {business.location && (
            <div className="bp-info-item">
              <dt>Coordinates</dt>
              <dd>
                {business.location.lat.toFixed(4)},{' '}
                {business.location.lon.toFixed(4)}
              </dd>
            </div>
          )}
        </dl>
      </section>
    </main>
  )
}
