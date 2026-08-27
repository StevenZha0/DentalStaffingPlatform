// This file is generated with cursor.

import { useNavigate } from 'react-router-dom';

export default function AdminUserCard({ user }) {
  const navigate = useNavigate();

  return (
    <article
      className="admin-card admin-card-clickable"
      onClick={() => navigate(`/admin/users/${user.id}`)}
    >
      <div className="admin-card-row">
        <div className="admin-card-main">
          <h3 className="admin-card-title">{user.first_name} {user.last_name}</h3>
          <span className="admin-card-subtitle">{user.email}</span>
        </div>
        <div className="admin-card-badges">
          <span className={`badge ${user.activated ? 'badge-success' : 'badge-muted'}`}>
            {user.activated ? 'Activated' : 'Not activated'}
          </span>
          {user.suspended && <span className="badge badge-danger">Suspended</span>}
        </div>
      </div>
    </article>
  );
}
