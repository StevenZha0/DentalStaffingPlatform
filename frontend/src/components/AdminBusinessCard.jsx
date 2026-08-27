// This file is generated with cursor.

import { useNavigate } from 'react-router-dom';

export default function AdminBusinessCard({ business }) {
  const navigate = useNavigate();

  return (
    <article
      className="admin-card admin-card-clickable"
      onClick={() => navigate(`/admin/businesses/${business.id}`)}
    >
      <div className="admin-card-row">
        <div className="admin-card-main">
          <h3 className="admin-card-title">{business.business_name}</h3>
          <span className="admin-card-subtitle">{business.email}</span>
        </div>
        <div className="admin-card-badges">
          <span className={`badge ${business.activated ? 'badge-success' : 'badge-muted'}`}>
            {business.activated ? 'Activated' : 'Not activated'}
          </span>
          <span className={`badge ${business.verified ? 'badge-info' : 'badge-warning'}`}>
            {business.verified ? 'Verified' : 'Unverified'}
          </span>
        </div>
      </div>
    </article>
  );
}
