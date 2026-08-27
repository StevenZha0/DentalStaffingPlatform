// This file is generated with cursor.

import { useNavigate } from 'react-router-dom';

const statusBadge = (s) => {
  const map = { approved: 'badge-success', rejected: 'badge-danger', submitted: 'badge-info', revised: 'badge-info', created: 'badge-muted' };
  return map[s] || 'badge-muted';
};

export default function AdminQualificationCard({ qualification, reviewPath, showReviewButton = false }) {
  const navigate = useNavigate();
  const clickable = showReviewButton && reviewPath;

  return (
    <article
      className={`admin-card${clickable ? ' admin-card-clickable' : ''}`}
      onClick={clickable ? () => navigate(reviewPath) : undefined}
    >
      <div className="admin-card-row">
        <div className="admin-card-main">
          <h3 className="admin-card-title">
            {qualification.user.first_name} {qualification.user.last_name}
          </h3>
          <span className="admin-card-subtitle">
            {qualification.position_type.name}
          </span>
        </div>
        <div className="admin-card-badges">
          <span className={`badge ${statusBadge(qualification.status)}`}>
            {qualification.status}
          </span>
        </div>
      </div>
    </article>
  );
}
