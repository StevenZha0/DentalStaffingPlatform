// This file is generated with cursor.
// All avatars are imported from https://www.dicebear.com/.

import { useNavigate } from 'react-router-dom'

export default function BusinessCard({ business }) {
  const navigate = useNavigate()

  const locationText =
    business.postal_address ??
    (business.location
      ? `(${business.location.lat?.toFixed(3)}, ${business.location.lon?.toFixed(3)})`
      : 'Location not available')

  return (
    <article className="business-card">
      <div className="business-card-header">
        <img
          className="business-avatar"
          src={business.avatar || 'https://api.dicebear.com/9.x/shapes/svg?seed=business'}
          alt={`${business.business_name} avatar`}
          width="64"
          height="64"
        />
        <div className="business-card-title">
          <h3>{business.business_name}</h3>
          <p>{locationText}</p>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-small business-toggle-btn"
          onClick={() => navigate(`/businesses/${business.id}`)}
        >
          View full profile →
        </button>
      </div>
    </article>
  )
}
